"""Bounded checks of introduced XML when metadata changed. Originals remain immutable."""
import json
import hashlib
import time
from content_fiscal import STORE
import refresh_text as ft

PROOF=STORE/'rechecks.json'

def run():
    if not __debug__:raise RuntimeError('Enable assertions')
    catalog=json.loads((ft.ROOT/'data/catalog.json').read_bytes())
    entries=ft.load()['entries']
    checks=json.loads(PROOF.read_bytes()) if PROOF.exists() else {}
    touched=0
    for key,b,g,meta,url in ft.candidates(catalog):
        prior=entries.get(key,{}).get('verified')
        if not prior or g['fileType']!='Introduced' or prior['metadataSource']['sha256']==meta['sha256']:continue
        if any(c['metadata']==meta['sha256'] and c['url']==url and c['sha256']==prior['sha256'] for c in checks.get(key,[])):continue
        if touched>=72:break
        ft.allowed(url,b,g)
        time.sleep(3 if touched%12==0 else 1)
        touched+=1
        try:
            body,_=ft.fetch(url,{})
            digest=hashlib.sha256(body).hexdigest()
            row=dict(url=url,sha256=digest,metadata=meta['sha256'],retrievedAt=ft.now())
            if digest!=prior['sha256']:
                (STORE/(digest+'.xml')).write_bytes(body)
            checks.setdefault(key,[]).append(row)
            temp=PROOF.with_suffix('.tmp')
            temp.write_text(json.dumps(checks,indent=2,sort_keys=True)+'\n',encoding='utf8')
            temp.replace(PROOF)
            print(key,digest==prior['sha256'],flush=True)
        except Exception as err:
            print(key,err,flush=True)
            if getattr(err,'code',None) in (429,403,503):break

if __name__=='__main__':run()
