"""Review-only availability projection from validated saved sources; never acquires data."""
import hashlib, json, re, sys
from catalog_model import ROOT, read, clean
from version_model import extract, TEXT_TYPES

def substantive(value, title):
    value=clean(value or '').strip()
    return value if value and value.casefold()!=title.strip().casefold() and value.casefold() not in ('this bill:', 'this resolution:', 'none', 'n/a', 'not available', 'unavailable', 'tbd') and len(re.findall(r'[A-Za-z]+',value))>=4 else ''

def asset(path):
    body=(ROOT/'dist'/path).read_bytes()
    return dict(path=path,sha256=hashlib.sha256(body).hexdigest())

def build(target):
    manifest=json.loads((ROOT/'data/catalog.json').read_text(encoding='utf-8'))
    catalog=json.loads((ROOT/'dist/data/catalog-ui.json').read_text(encoding='utf-8'))
    examples=json.loads((ROOT/'data/bills.json').read_text(encoding='utf-8'))
    records={}
    for key, source in manifest['records'].items():
        raw=json.loads(read(source));year,bill=key.split('/')
        assert raw['sessionID']==year+'GS' and raw['billNumber']==bill
        detail=json.loads((ROOT/f'dist/data/measures/{year}GS/{bill}.json').read_text(encoding='utf-8'))
        assert detail['sessionID']==raw['sessionID'] and detail['billNumber']==bill
        description=substantive(raw.get('generalProvisions'),raw['shortTitle'])
        highlighted=substantive(raw.get('highlightedProvisions'),raw['shortTitle'])
        # The listing already carries the exact official general description. AI example summaries are excluded.
        ui=next(x for x in catalog['measures'] if x['sessionID']==raw['sessionID'] and x['billNumber']==bill)
        assert clean(raw.get('generalProvisions'))==ui['generalProvisions']
        entry=dict(kind='measure',summary=bool(description or highlighted),summarySource=source if description or highlighted else None,text=[])
        if not description and highlighted:
            if detail.get('highlightedProvisions')==raw['highlightedProvisions']:
                entry['summaryAccess']=asset(f'data/measures/{year}GS/{bill}.json')
            else:
                entry['summary']=False;entry['summarySource']=None
        for group in detail['versionTransparency']['groups']:
            if not group.get('text') or group['fileType'] not in TEXT_TYPES:continue
            src=group['text']['source'];validated=extract(src,raw,group)
            assert validated==group['text']
            saved=asset(src['path']);assert saved['sha256']==src['sha256']
            example=next((e for e in examples if e['sessionID']==raw['sessionID'] and e['billNumber']==bill),None)
            formatted=example and any(v['source']==src['path'] and v['url']==src['url'] and v.get('formatted') for v in example['versions'])
            access=asset('data/examples/'+bill+'.json') if formatted else saved
            entry['text'].append(dict(mode='reader' if formatted else 'xml',source=src,access=access,version=group['version'],fileType=group['fileType'],retained=group.get('acquisitionStatus') not in (None,'verified')))
        records['bill/'+key]=entry
    for r in catalog['requests2027']+catalog.get('sourceObservedRequests2027',[]):
        ident=r['trackingID'];linked=r.get('introducedBill');target_key=None
        if linked:
            match=next((b for b in catalog['measures'] if b['sessionID']=='2027GS' and b['billNumber']==linked and b['trackingID']==ident),None)
            if match:target_key='bill/2027/'+linked
        records['request/'+ident]=dict(kind='request',introducedKey=target_key,unresolvedAssociation=bool(linked and not target_key))
    result=dict(schemaVersion=1,catalog=asset('data/catalog-ui.json'),records=records)
    target.write_text(json.dumps(result,separators=(',',':'))+'\n',encoding='utf-8')
    counts={}
    for e in records.values():
        state='request' if e['kind']=='request' else 'reader' if any(t['mode']=='reader' for t in e['text']) else 'xml' if e['text'] else 'summary' if e['summary'] else 'unverified'
        counts[state]=counts.get(state,0)+1
    print('Review content availability:',counts)
if __name__=='__main__':build(ROOT/sys.argv[1])