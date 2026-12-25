"""Recheck saved XML locally after a parser improvement. Never infer a new retrieval."""
import hashlib
import json
import os
import refresh_text as ft

def recheck():
    if not __debug__:
        raise RuntimeError('Python assertions must be enabled')
    state=ft.load()
    report=[]
    catalog=json.loads((ft.ROOT/'data/catalog.json').read_bytes())
    for key,b,g,ref,url in ft.candidates(catalog):
        item=state['entries'].get(key,{})
        source=item.get('lastResponse')
        if not source or item.get('verified') or item.get('lastError')!='Unsupported section structure':
            continue
        if g['fileType']!='Introduced' or source['url']!=url or source['metadataSource']!=ref:
            continue
        ft.allowed(url,b,g)
        try:
            ft.v.extract(source,b,g)
        except (ValueError,AssertionError):
            continue
        item['revisions'].append(source)
        item['localVerification']=dict(verifiedAt=ft.now(),previousError=item.get('lastError'),sha256=source['sha256'])
        item.update(verified=source,availability='verified',status='verified',lastChecked=source['retrievedAt'],
                    verifiedMetadata=hashlib.sha256(json.dumps(g['documents'],sort_keys=True).encode()).hexdigest())
        item.pop('reason',None)
        ft.validate_entry(item)
        report.append(key)
    if report:
        state['localRecheck']=dict(at=ft.now(),documents=report)
        tmp=ft.TARGET.with_suffix('.recheck')
        tmp.write_text(json.dumps(state,indent=2)+'\n',encoding='utf8')
        os.replace(tmp,ft.TARGET)
    print(len(report),'prior responses verified locally')

if __name__=='__main__':recheck()
