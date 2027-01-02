import pathlib,sys,json,copy,unittest,tempfile
from datetime import datetime
from unittest.mock import patch
sys.path.insert(0,str(pathlib.Path(__file__).resolve().parents[1]/'scripts'))
import catalog_model as model,refresh_catalog as refresh
ROOT=model.ROOT
class CatalogTests(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.manifest=json.loads((ROOT/'data/catalog.json').read_text(encoding='utf-8'));cls.data=model.derive(cls.manifest)
 def test_full_index_and_unique_base_measures(self):
  for year,c in self.data['coverage'].items():
   expected={r['number'] for r in json.loads(model.read(self.manifest['sources']['index'+year]))}
   got=[b['billNumber'] for b in self.data['measures'] if b['sessionID']==year+'GS']
   self.assertEqual(set(got),expected);self.assertEqual(len(got),len(set(got)));self.assertEqual(c['complete'],bool(expected))
  self.assertEqual(sum(b['sessionID']=='2026GS' for b in self.data['measures']),1016)
  self.assertEqual(sum(b['kind']=='Bill' and b['sessionID']=='2026GS' for b in self.data['measures']),931)
 def test_action_dates_match_source_without_inventing_timezone(self):
  for b in self.data['measures']:
   self.assertEqual(b['lastActionDate'],datetime.strptime(b['sourceLastActionDate'],'%m/%d/%Y').date().isoformat() if b['sourceLastActionDate'] else '')
  self.assertEqual(next(b for b in self.data['measures'] if b['billNumber']=='HB0001')['lastActionDate'],'2026-01-31')
 def test_partial_coverage_is_explicit(self):
  partial=copy.deepcopy(self.manifest);partial['records'].pop(next(iter(partial['records'])))
  result=model.derive(partial);self.assertFalse(result['coverage']['2026']['complete']);self.assertEqual(len(result['coverage']['2026']['missing']),1)
 def test_identity_counts_and_maps(self):
  self.assertEqual(self.data['unmatchedSponsors'],[])
  people={p['id']:p for p in self.data['legislators']};self.assertEqual(len(people),104)
  self.assertEqual((people['GRICIS']['house'],people['GRICIS']['district']),('H',50))
  for p in people.values():
   self.assertTrue(p['mapUrl'].endswith(f"49{p['district']:03}.pdf"));self.assertIn('/lower/' if p['house']=='H' else '/upper/',p['mapUrl'])
   if not p['currentContact']:self.assertEqual(p['email'],'');self.assertEqual(p['phone'],'')
  # Independent totals directly from raw official records, not renderer output.
  expected={p:0 for p in people}
  for key,source in self.manifest['records'].items():
   b=json.loads(model.read(source))
   if b['sessionID']=='2026GS' and b['billNumber'].startswith(('HB','SB')):expected[b['primeSponsor']]+=1
  actual={p:sum(b['sessionID']=='2026GS' and b['kind']=='Bill' and b['primeSponsor']==p for b in self.data['measures']) for p in people}
  self.assertEqual(expected,actual)
  b=next(b for b in self.data['measures'] if b['billNumber']=='HB0034');self.assertIn('IVORYK',b['cosponsors'])
 def test_requests_are_not_introduced_and_no_final_2027_roster(self):
  raw={r['trackingID'] for r in json.loads(model.read(self.manifest['sources']['requests2027']))};introduced={b['trackingID'] for b in self.data['measures'] if b['sessionID']=='2027GS'}
  withheld={r['trackingID'] for r in self.data['requestPublication']['withheld']}
  self.assertEqual({r['trackingID'] for r in self.data['requests2027']},raw-introduced-withheld)
  retained={x['trackingID'] for x in self.data['requestPublication']['withheld'] if x.get('retained')}
  self.assertEqual(withheld & {r['trackingID'] for r in self.data['requestArchive2027']},retained)
  self.assertEqual({r['trackingID'] for r in self.data['requestArchive2027'] if r['verificationState']=='stale-retained' and not r['currentlyListed']},retained)
  self.assertEqual(self.data['requestPublication']['officialTotal'],len(raw))
  self.assertEqual(self.data['requestPublication']['verifiedTotal'],len(raw-withheld))
  self.assertTrue(all(p['session']=='2026GS' for p in self.data['legislators']))
  self.assertTrue(all('billNumber' not in r for r in self.data['requests2027']))
 def test_failure_preserves_published_manifest(self):
  with tempfile.TemporaryDirectory() as d:
   target=pathlib.Path(d)/'catalog.json';before=(ROOT/'data/catalog.json').read_bytes();target.write_bytes(before)
   with patch.object(refresh,'TARGET',target),patch('urllib.request.urlopen',side_effect=OSError('Failed retrieval')):
    with self.assertRaises(OSError):refresh.refresh()
   self.assertEqual(target.read_bytes(),before)
 def test_disappearing_requests_preserve_manifest(self):
  byurl={s['url']:s for s in self.manifest['sources'].values()}
  # Expired per-bill cache entries still resolve to preserved, checksum-checked fixtures.
  byurl.update({s['url']:s for s in self.manifest['records'].values()})
  original=refresh.read
  with tempfile.TemporaryDirectory() as d:
   target=pathlib.Path(d)/'catalog.json';before=json.dumps(self.manifest);target.write_text(before,encoding='utf-8')
   changed={**self.manifest['sources']['requests2027'],'testEmpty':True}
   byurl[changed['url']]=changed
   with patch.object(refresh,'TARGET',target),patch.object(refresh,'CACHE',pathlib.Path(d)/'cache.json'),patch.object(refresh,'get',side_effect=lambda u:byurl[u]),patch.object(refresh,'read',side_effect=lambda x:b'[]' if x.get('testEmpty') else original(x)):
    with self.assertRaisesRegex(AssertionError,'Public requests disappeared'):refresh.refresh()
   self.assertEqual(target.read_text(encoding='utf-8'),before)
 def test_unchanged_records_reused(self):
  # No per-bill requests permitted during an unchanged-index refresh.
  from request_publication import conflicts
  feeds=[self.manifest['sources'][key] for key in ('index2027','requests2027','requestStatuses2027')]
  # HTTP returns fresh descriptors, never prior verification receipts.
  byurl={src['url']:{k:src[k] for k in ('url','path','sha256','retrievedAt')} for src in feeds}
  publication=self.data['requestPublication']
  disputed=conflicts(publication)
  with tempfile.TemporaryDirectory() as d:
   target=pathlib.Path(d)/'catalog.json';fresh=copy.deepcopy(self.manifest)
   for item in json.loads(model.read(fresh['sources']['index2027'])):
    entry=fresh['records']['2027/'+item['number']];entry['retrievedAt']=refresh.now();entry['lastActionTime']=item.get('lastActionTime')
   target.write_text(json.dumps(fresh),encoding='utf-8')
   report=target.with_name('catalog-refresh.json')
   with patch.object(refresh,'REPORT',report),patch.object(refresh,'TARGET',target),patch.object(refresh,'CACHE',target.with_name('cache.json')),patch.object(refresh,'get',side_effect=lambda u:byurl[u].copy()) as getter:
    refresh.run()
   self.assertEqual([c.args[0] for c in getter.call_args_list],list(byurl)*(2 if disputed else 1))
   receipt=json.loads(report.read_bytes())
   if disputed:
    self.assertIn(receipt['firstTitleConflict'],{'Request/status title mismatch for '+ident for ident in disputed})
    first=json.loads((report.parent/'catalog-attempt-raw/first-title-conflict.json').read_bytes())
    self.assertEqual(list(first['sources'].values()),[byurl[feeds[i]['url']] for i in (1,2,0)])
   else:self.assertNotIn('firstTitleConflict',receipt)
   candidate=json.loads(target.read_bytes())
   self.assertEqual(candidate['records'],fresh['records'])
   data=model.derive(candidate)
   self.assertEqual(data['requestPublication'],publication)
   self.assertEqual(data['requests2027'],self.data['requests2027'])
   self.assertEqual(data['requestArchive2027'],self.data['requestArchive2027'])
   self.assertEqual(receipt['requestStatusesVerified'],publication['verifiedTotal'])
   self.assertEqual(receipt['linkedRequests'],sum(bool(r['introducedBill']) for r in self.data['requestArchive2027']))
 def test_official_request_status_coverage_and_example(self):
  from request_status import validate_statuses,parse_statuses
  source=self.manifest['sources']['requestStatuses2027'];rows=validate_statuses(model.read(source),self.data['requests2027'])
  for item in self.data['requestPublication']['withheld']:
   raw=next(x for x in json.loads(model.read(self.manifest['sources']['requests2027'])) if x['trackingID']==item['trackingID'])
   error='title mismatch' if item.get('kind')=='title-conflict' else 'missing request'
   with self.assertRaisesRegex(AssertionError,error):
    validate_statuses(model.read(source),[raw])
  for request in self.data['requests2027']:
   self.assertEqual(request['officialStatus'],rows[request['trackingID']]['officialStatus']);self.assertEqual(request['statusCheckedAt'],source['retrievedAt'])
  # Preserved initial official fixture: 253 identities, including six abandoned requests.
  initial=parse_statuses(model.read(self.manifest['requestStatusHistory'][0]))
  self.assertEqual(initial['DXYQRODBBU']['officialStatus'],'Bill Abandoned per Sponsor')
  self.assertEqual(sum(r['officialStatus']=='Bill Abandoned per Sponsor' for r in initial.values()),6)
 def test_verified_request_targets_and_contact_ids(self):
  from request_status import parse_statuses,STATUS_URL
  body=model.read(self.manifest['sources']['requestStatuses2027']);rows=parse_statuses(body)
  for r in self.data['requests2027']:
   anchor=rows[r['trackingID']]['anchor']
   self.assertEqual(r['officialRequestUrl'],STATUS_URL+'#'+anchor if anchor else None)
  # No guessed fragment when the official HTML omits the anchor.
  row=rows['PMJAPMXJQE'];self.assertEqual(row['anchor'],'trkPMJAPMXJQE')
  self.assertIsNone(parse_statuses(body.replace(b'id="trkPMJAPMXJQE"',b''))['PMJAPMXJQE']['anchor'])
  official={p['id']:p for p in json.loads(model.read(self.manifest['sources']['contacts']))['legislators']}
  for p in self.data['contactPeople']:
   self.assertEqual(p['name'],official[p['id']]['fullName']);self.assertEqual(p['district'],official[p['id']]['district'])
if __name__=='__main__':unittest.main()
