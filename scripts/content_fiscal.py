"""Optional Utah fiscal-note archive. No network use in the site build."""
import argparse
import hashlib
import html
import json
import re
import time
from pathlib import Path
import refresh_text as ft

STORE=ft.ROOT/'evidence'/'content-2027'
INDEX=STORE/'fiscal.json'

def note_url(bill):
    n=bill['billNumber']
    if bill['sessionID']!='2027GS' or not re.fullmatch(r'[HS](?:B|R|JR|CR)\d{3,4}',n):
        return
    url=f'https://pf.utleg.gov/public-web/sessions/2027GS/fiscal-notes/{n}.fn.html'
    if any(d['fileType']=='PubFN' and d['url']==url and d['billNumber']==n
           for version in bill['billVersionList'] for d in version['billDocs']):
        return url

def plain(body):
    s=re.sub(r'(?is)<(style|script)\b.*?</\1>',' ',body.decode('utf-8-sig'))
    return ' '.join(html.unescape(re.sub('<[^>]+>',' ',s)).split())

def verified(body,bill):
    s=plain(body)
    title=bill['shortTitle'].strip()
    header=f"Fiscal Note {bill['billNumberShort']} 2027 General Session {title} by "
    return header.casefold() in s[:600].casefold()

def retrieve(batches):
    if not __debug__ or not 1<=batches<=8:
        raise ValueError('Run one to eight ten-document batches with checks enabled')
    STORE.mkdir(parents=True,exist_ok=True)
    sources=json.loads(INDEX.read_bytes()) if INDEX.exists() else {}
    catalog=json.loads((ft.ROOT/'data/catalog.json').read_bytes())
    queue=[]
    for key,ref in catalog['records'].items():
        if not key.startswith('2027/'):continue
        b=json.loads(ft.read(ref))
        url=note_url(b)
        if url and not any(r['metadataSHA']==ref['sha256'] and r['url']==url and r['verified']
                           for r in sources.get(key,[])):
            queue.append((key,b,url,ref))
    for i,(key,b,url,ref) in enumerate(queue[:batches*10]):
        time.sleep(1 if i%10 else 3)
        try:
            body,_=ft.fetch(url,{})
            stamp=ft.now()
            digest=hashlib.sha256(body).hexdigest()
            # Preserve the original bytes outside the served tree.
            (STORE/(digest+'.html.txt')).write_bytes(body)
            item=dict(url=url,sha256=digest,retrievedAt=stamp,metadataSHA=ref['sha256'],verified=verified(body,b))
            sources.setdefault(key,[]).append(item)
            tmp=INDEX.with_suffix('.tmp')
            tmp.write_text(json.dumps(sources,indent=2,sort_keys=True)+'\n',encoding='utf8')
            tmp.replace(INDEX)
            print(key,item['verified'],flush=True)
        except Exception as exc:
            print(key,str(exc),flush=True)
            if getattr(exc,'code',None) in (403,429,503):break

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--batches',type=int,default=1)
    retrieve(parser.parse_args().batches)
