"""Offline 2027 detail enrichment. Never infer meaning from a bill title or a date field."""
import json
import re
import xml.etree.ElementTree as ET
from functools import lru_cache
from content_fiscal import STORE, INDEX, note_url, verified
from catalog_model import read
from xml_text import text
import hashlib

@lru_cache(maxsize=2)
def records(path):
    return json.loads(path.read_bytes())

def words(node,side='after'):
    return ' '.join(text(node,side).split())

def timing_text(section):
    # Keep embedded statutory date annotations separate from operative wording.
    from copy import deepcopy
    node=deepcopy(section)
    for part in node.findall('.//parens/paren'):
        part.text=' ('+(part.text or '')
        part.tail=') '+(part.tail or '')
    for el in node.findall('.//subsection'):
        el.text=' '+(el.text or '')
    return re.sub(r'(?<=[:a-z])(?=\(\w+\))',' ',words(node))

def fiscal(b,metadata):
    url=note_url(b)
    if not url:return None
    result={'url':url,'verified':False}
    for row in reversed(records(INDEX).get('2027/'+b['billNumber'],[])):
        if row['url']!=url or row['metadataSHA']!=metadata['sha256']:continue
        digest=row['sha256']
        if not re.fullmatch('[a-f0-9]{64}',digest):raise ValueError('Invalid fiscal digest')
        body=(STORE/(digest+'.html.txt')).read_bytes()
        if hashlib.sha256(body).hexdigest()!=digest or not verified(body,b) or not row['verified']:
            raise ValueError('Fiscal note verification failed')
        result.update(row)
        estimate=records(STORE/'estimates.json').get(b['billNumber'])
        if estimate and digest==estimate['sha256']:
            result['estimate']=estimate['summary']
        break
    return result

def explanation(b,g,source,root):
    rows=[r for r in records(STORE/'explanations.json') if r['session']==b['sessionID'] and r['bill']==b['billNumber']]
    if len(rows)!=1:return None
    r=rows[0]
    if (r['group'],r['version'],r['trackingID'],r['sha256'],r['url'])!=(
        g['id'],g['version'],b['trackingID'],source['sha256'],source['url']):return None
    if r['check'] not in words(root.find('bdy'),r['side']):return None
    if not r['paragraphs'] or not all(isinstance(p,str) and p.strip() for p in r['paragraphs']):return None
    return {k:r.get(k) for k in ('sourceSection','paragraphs','comparison','version','sha256','technical')}

def project(b,versions):
    n=b['billNumber']
    meta=versions['metadataSource']
    result=dict(id=n,session=b['sessionID'],trackingID=b['trackingID'],state='awaiting',
                highlights=b.get('highlightedProvisions') or '',committee=b.get('recommendingCommitteeList') or [])
    groups=versions['groups']
    # No ordering inference. Any alternate, amendment, minor revision or enrolled
    # document retires the pilot account until separately reviewed.
    if (len(groups)!=1 or groups[0]['fileType']!='Introduced' or groups[0]['version']!=n
        or len(b['billVersionList'])!=1 or not b['billVersionList'][0]['activeVersion']
        or str(b['currentSubVersion'])!='0' or str(b['currentMinVersion'])!='0'
        or str(groups[0]['minorVersion'])!='0' or b['billVersionList'][0].get('hasEnrolled')
        or any(d['fileType'] not in ('Introduced','PubFN') for d in b['billVersionList'][0]['billDocs'])):
        result['state']='revision'
        return result
    g=groups[0]
    try:result['fiscal']=fiscal(b,meta)
    except Exception as err:print(n,'Fiscal evidence withheld:',err)
    if not g.get('text'):return result
    source=g['text']['source']
    if source['metadataSource']['sha256']!=meta['sha256']:
        key='2027/'+n+'/'+g['id']
        receipts=records(STORE/'rechecks.json').get(key,[])
        proof=receipts[-1] if receipts else {}
        if (proof.get('metadata'),proof.get('url'),proof.get('sha256'))!=(meta['sha256'],source['url'],source['sha256']):
            result['state']='revision'
            return result
        result['confirmedAt']=proof['retrievedAt']
    if g.get('acquisitionStatus') in ('failed','rejected'):
        result['state']='awaiting'
        return result
    raw=read(source).decode('utf-8-sig')
    if '<!DOCTYPE' in raw.upper() or '<!ENTITY' in raw.upper():raise ValueError('Unsupported declarations')
    root=ET.fromstring(re.sub(r'<\?xml[^>]+\?>','',raw))
    if (root.tag!='leg' or root.get('sess')!=b['sessionID'] or root.get('billnum')!=n
        or root.get('fileno')!=b['fileNumber'] or root.get('subVer')!='0' or root.get('minVer')!='0'):
        raise ValueError('Document identity mismatch')
    result.update(state='verified',version=n,sha256=source['sha256'],url=source['url'],retrievedAt=source['retrievedAt'])
    sections=root.findall('bdy/bsec')
    timing=[dict(label=s.get('untype'),text=timing_text(s),line=s.get('lineno')) for s in sections
            if s.get('untype') in ('effdate','retro','contingent','repdate')]
    if n=='HCR001' and 'guidelines shall take effect on May 5, 2027.' in words(root.find('bdy')):
        timing.append(dict(label='guidelines',text='Guidelines would take effect May 5, 2027.',line='22'))
    if n=='HB0031':
        try:
            pdf=records(STORE/'HB0031.pdf.json')
            if (pdf['url']==source['url'].removesuffix('.xml')+'.pdf' and
                pdf['sha256']==hashlib.sha256((STORE/'HB0031.pdf').read_bytes()).hexdigest()
                and source['sha256']==pdf['xmlSHA']):
                result['pdf']=pdf['url']
        except Exception as err:print(n,'PDF cross-check withheld:',err)
    result['timing']=timing
    changes={}
    for s in sections:
        if s.get('type')=='repealer':
            for r in s.findall('sectionText/repsec'):
                changes.setdefault('repeal '+r.get('src'),[]).append(r.get('num'))
        elif s.get('src') in ('code','const','rule') and s.get('num'):
            changes.setdefault(s.get('type')+' '+s.get('src'),[]).append(s.get('num'))
    result['changes']=changes
    money=root.find('lt/moni')
    if root.find('lt/moniNone') is not None:result['appropriation']='No appropriation listed in this version.'
    elif money is not None:
        result['appropriation']=words(money).partition(':')[2].strip()
    result['recommendations']=[dict(note=' '.join((r.text or '').split()),vote=' · '.join(words(v) for v in r.findall('legvote/*')),line=r.get('lineno')) for r in root.findall('lt/cn/comrec')]
    try:result['explanation']=explanation(b,g,source,root)
    except Exception as err:print(n,'Explanation withheld:',err)
    return result
