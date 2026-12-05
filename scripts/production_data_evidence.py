"""Strict source audit for the explicitly accepted first numbered-measure snapshot."""
import json, hashlib, re, sys
from pathlib import Path
from datetime import datetime
from request_status import parse_statuses, normalized

BLANK_ACTIONS = {"HB0011": "PCERQKXHDY", "HB0031": "AWVPHIRLEC"}
def require(value, message):
    if not value: raise ValueError(message)
def audit(root):
    root=Path(root).resolve()
    def load(name): return json.loads((root/name).read_bytes())
    def source(ref, url):
        require(ref['url']==url, 'Unexpected source URL')
        datetime.fromisoformat(ref['retrievedAt'])
        name=ref['path'];path=(root/name).resolve()
        require(name.startswith('data/catalog-raw/') and path.is_relative_to(root), 'Unsafe source path')
        body=path.read_bytes();require(hashlib.sha256(body).hexdigest()==ref['sha256'],'Source checksum mismatch')
        return body
    manifest=load('data/catalog.json');ui=load('data/catalog-ui.json');refs=manifest['sources']
    index=json.loads(source(refs['index2027'],'https://le.utah.gov/data/2027GS/billlist.json'))
    listing=parse_statuses(source(refs['requestStatuses2027'],'https://le.utah.gov/bills/billSearch.jsp?sess=2027GS&disp=all&sub=all'))
    requests=json.loads(source(refs['requests2027'],'https://le.utah.gov/data/2027GS/filelist.json'))
    byid={r['trackingID']:r for r in requests};require(len(byid)==len(requests)==286,'Unexpected accepted request inventory')
    active=ui['requests2027'];require(len(active)==286 and len({r['trackingID'] for r in active})==286,'Duplicate/missing active requests')
    for r in active:
        raw=byid.get(r['trackingID']);status=listing.get(r['trackingID'])
        require(raw and status and not r.get('introducedBill') and r.get('currentlyListed') is not False,'Unverified active request')
        require(re.fullmatch('[A-Z]{10}',r['trackingID']) and normalized(raw['shortTitle'])==normalized(r['shortTitle'])==normalized(status['shortTitle']) and raw['sponsor']==r['sponsor'],'Request identity/title/sponsor mismatch')
        require(r['verificationState']=='status-verified' and status['officialNumber']=='Not Numbered' and status['officialStatus']==r['officialStatus'] and r['statusSource']==refs['requestStatuses2027'],'Request status mismatch')
    numbered=[r for r in ui['measures'] if r['sessionID']=='2027GS']
    measures={r['billNumber']:r for r in numbered}
    require(len(numbered)==len(measures),'Duplicate numbered records')
    require(len(index)==len(measures)==35 and len({r['number'] for r in index})==35,'Unexpected accepted numbered inventory')
    evidence=[];seen=set()
    for entry in index:
        number=entry['number'];require(re.fullmatch(r'[HS](?:[BR]\d{4}|[JC]R\d{3})',number),'Invalid bill number')
        ref=manifest['records']['2027/'+number];raw=json.loads(source(ref,'https://le.utah.gov/data/2027GS/'+number+'.json'));record=measures[number];ident=raw['trackingID'];status=listing.get(ident)
        require(re.fullmatch('[A-Z]{10}',ident) and ident not in seen,'Invalid/duplicate tracking ID');seen.add(ident)
        require(raw['sessionID']==record['sessionID']=='2027GS' and raw['billNumber']==number and entry['trackingID']==record['trackingID']==ident,'Bill identity mismatch')
        require(status and status['officialNumber']==number and normalized(status['shortTitle'])==normalized(raw['shortTitle'])==normalized(record['shortTitle']),'Bill listing/title mismatch')
        for key in ['primeSponsor','primeSponsorName','floorSponsor','floorSponsorName','lastAction']:
            require(record[key]==raw[key],'Bill field mismatch: '+key)
        require(record['sourceLastActionDate']==raw['lastActionDate'] and record['sourceUrl']==ref['url'] and record['retrievedAt']==ref['retrievedAt'],'Bill source/date mismatch')
        actions=raw['actionHistoryList'];require(actions,'Missing detailed history')
        for action in actions:
            require(action['description'] and action['actionCode'],'Incomplete detailed action');datetime.fromisoformat(action['actionDate'])
        if not raw['lastAction'] or not raw['lastActionDate']:
            require(BLANK_ACTIONS.get(number)==ident and raw['lastAction']==raw['lastActionDate']=='','Unreviewed missing action field')
        discrepancy=status['officialStatus']=='In Process' and any(a['actionCode']=='LLFA' for a in actions)
        require(not discrepancy or (number=='HB0011' and ident=='PCERQKXHDY'),'Unreviewed status discrepancy')
        require(status['officialStatus'] in ['In Process','Numbered Bill Publicly Distributed'],'Unreviewed numbered status')
        evidence.append(dict(billNumber=number,trackingID=ident,title=raw['shortTitle'],sponsorID=raw['primeSponsor'],sponsorName=raw['primeSponsorName'],lastAction=raw['lastAction'],lastActionDate=raw['lastActionDate'],actions=actions,listingStatus=status['officialStatus'],statusDiscrepancy=discrepancy,source=ref,listingSource=refs['requestStatuses2027']))
    converted=[r for r in ui['requestArchive2027'] if r.get('introducedBill')]
    require(len(converted)==29 and len({r['trackingID'] for r in converted})==29,'Unexpected conversion inventory')
    for r in converted:
        require(measures[r['introducedBill']]['trackingID']==r['trackingID'] and r['trackingID'] not in byid,'Unverified/double-counted conversion')
    require(len(load('data/calendar-ui.json')['events'])==105,'Unexpected accepted Calendar inventory')
    return dict(schemaVersion=1,scope='PR50 first 2027 snapshot; no source refresh or inferred latest actions',requests=286,measures=35,conversions=29,calendarEvents=105,records=evidence)
if __name__=='__main__':
    result=audit(sys.argv[1]);Path(sys.argv[2]).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
