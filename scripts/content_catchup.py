"""Explicit, bounded catch-up. Never invoked by a scheduled refresh or build."""
import argparse, json, os, time
from pathlib import Path
import refresh_text as text
from catalog_model import derive

def run(rounds):
    if not 1 <= rounds <= 15 or not __debug__:
        raise ValueError('Use 1–15 batches with Python checks enabled')
    catalog=json.loads((text.ROOT/'data/catalog.json').read_bytes())
    derive(catalog)
    folder=text.ROOT/'test-results/content-batches'
    folder.mkdir(exist_ok=True,parents=True)
    start=time.monotonic()
    for i in range(rounds):
        old=text.load()
        waiting=[key for key,_,_,_,url in text.candidates(catalog)
                 if url and not old['entries'].get(key,{}).get('verified')]
        if not waiting or time.monotonic()-start>600:
            break
        def paced(url,headers):
            time.sleep(1)
            return text.fetch(url,headers)
        state,report=text.acquire(catalog,old,fetcher=paced,limit=min(len(waiting),text.LIMIT))
        for entry in state['entries'].values():
            text.validate_entry(entry)
        (folder/(str(time.time_ns())+'.json')).write_text(json.dumps(report,indent=2),encoding='utf8')
        if old!=text.load():
            raise RuntimeError('Snapshot changed during acquisition')
        temp=text.TARGET.with_suffix('.catchup')
        temp.write_text(json.dumps(state,indent=2)+'\n',encoding='utf8')
        os.replace(temp,text.TARGET)
        print(i+1,report['counts'],flush=True)
        if not any(state['entries'][key].get('verified') for key in waiting):
            break
        if len(waiting)<=text.LIMIT:
            break

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--batches',type=int,default=1)
    run(parser.parse_args().batches)
