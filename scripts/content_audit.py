"""Reproduce the 2027 coverage ledger against a built pair and preserved official evidence."""
import collections
import csv
import hashlib
import json
import sys
from pathlib import Path
from public_content import STORE, project
import refresh_text as ft
import version_model as versions

def load(path):
    return json.loads(path.read_bytes())

def audit(out):
    if not __debug__:raise ValueError('Use Python with assertions enabled')
    out.mkdir(parents=True,exist_ok=True)
    index=load(STORE/'billlist')
    receipt=load(STORE/'billlist.json')
    assert hashlib.sha256((STORE/'billlist').read_bytes()).hexdigest()==receipt['sha256']
    catalog=load(ft.ROOT/'data/catalog.json')
    before=load(STORE/'baseline-df09845.json')
    source=ft.load()['entries']
    dist=ft.ROOT/'dist/data'
    members={r['number']:r for r in index}
    assert len(index)==len(members)==len({r['trackingID'] for r in index})
    assert set(members)=={k[5:] for k in catalog['records'] if k.startswith('2027/')}
    results=[]
    for number,member in sorted(members.items()):
        key='2027/'+number
        ref=catalog['records'][key]
        raw=json.loads(versions.read(ref))
        assert raw['trackingID']==member['trackingID'] and ref['updatetime']==member['updatetime']
        assert number==raw['billNumber'] and raw['sessionID']=='2027GS'
        detail=load(dist/'measures/2027GS'/(number+'.json'))
        model=detail['versionTransparency']
        assert model['metadataSource']==ref
        assert detail['trackingID']==member['trackingID']
        content=project(raw,model)
        assert detail['publicContent']==content
        g=model['groups'][0]
        a=source[key+'/'+g['id']]
        ft.validate_entry(a)
        v=a['verified']
        assert v==g['text']['source'] and content['sha256']==v['sha256']
        assert ft.read(v)==(ft.ROOT/'dist'/v['path']).read_bytes()
        assert g['fileType']=='Introduced' and v['version']==number and content['state']=='verified'
        fiscal=content.get('fiscal') or {}
        highlights=content.get('highlights')
        assert highlights==raw['highlightedProvisions']
        changes=content['changes']
        timing=content['timing']
        dates=[s['text'] for s in timing if s['label'] in ('effdate','contingent','guidelines')]
        other=[s['text'] for s in timing if s['label'] not in ('effdate','contingent','guidelines')]
        explained=content.get('explanation')
        committee=content.get('recommendations',[])
        recommendations=raw['recommendingCommitteeList']
        assert len(committee)==len(recommendations)
        prior=before[number]
        reasons=[]
        if not explained:reasons.append('Independent version review pending. Official highlights available.')
        if not dates:reasons.append('No explicit start provision identified in this text.')
        if not changes:reasons.append('No numbered statutory, constitutional or rule change identified.')
        if not fiscal:reasons.append('No fiscal note linked in saved bill documents. Wider availability unknown.')
        if not committee:reasons.append('No committee recommendation in saved long title.')
        results.append(dict(measure=number,title=raw['shortTitle'],kind=detail['kind'],tracking_id=member['trackingID'],
            version=v['version'],file_type=g['fileType'],official_record=ref['url'],official_xml=v['url'],
            source_retrieved=v['retrievedAt'],rechecked=content.get('confirmedAt',''),sha256=v['sha256'],
            official_text_linked=True,acquired=True,verified=True,previously_verified=prior['text'],
            baseline_gap='Already verified' if prior['text'] else 'Unsupported repealer' if prior.get('structureRejected') else 'Deferred by batch budget',
            official_general_description=bool(raw['generalProvisions']),official_highlights=bool(raw['highlightedProvisions']),
            previously_displayed=prior['highlights'],extracted=bool(highlights),presentation='Under official highlights' if explained else 'Official highlights first',
            statutory_change=any(s.endswith(' code') for s in changes),other_rule_or_constitution=any(s.endswith((' rule',' const')) for s in changes),
            changes=' | '.join(k+': '+', '.join(vs) for k,vs in changes.items()),
            start_provision=bool(dates),proposed_timing=' | '.join(dates),additional_timing=' | '.join(other),
            appropriation_statement=content.get('appropriation',''),fiscal_link=fiscal.get('url',''),fiscal_verified=bool(fiscal.get('verified')),
            fiscal_retrieved=fiscal.get('retrievedAt',''),fiscal_sha256=fiscal.get('sha256',''),fiscal_summary=fiscal.get('estimate',''),
            committee=' | '.join(c['note'] for c in committee),committee_vote=' | '.join(c['vote'] for c in committee),
            recorded_actions=len(raw['actionHistoryList']),vote_references=sum(bool(a.get('voteID')) for a in raw['actionHistoryList']),
            independent=bool(explained),explanation=' '.join(explained['paragraphs']) if explained else '',
            citation=explained['sourceSection'] if explained else '',limitations=' '.join(reasons)))
    with (out/'coverage.csv').open('w',newline='',encoding='utf-8-sig') as f:
        writer=csv.DictWriter(f,fieldnames=results[0].keys())
        writer.writeheader()
        writer.writerows(results)
    counts={k:sum(bool(r[k]) for r in results) for k in results[0]}
    summary=dict(index=receipt,measures=len(results),kinds=collections.Counter(r['kind'] for r in results),
        counts=counts,actions=sum(r['recorded_actions'] for r in results),
        baseline=collections.Counter(r['baseline_gap'] for r in results),
        backlog=[r['measure'] for r in results if not r['independent']])
    (out/'coverage.json').write_text(json.dumps(summary,indent=2)+'\n',encoding='utf8')
    print(summary['measures'],summary['kinds'],counts,summary['actions'])

if __name__=='__main__':audit(Path(sys.argv[1]) if len(sys.argv)>1 else ft.ROOT/'test-results/content')
