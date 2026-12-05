import copy,json,sys,unittest,os
from pathlib import Path
from unittest.mock import patch
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from production_data_evidence import audit
ROOT=Path(os.environ['UTAHBILLS_PRODUCTION_FIXTURE_ROOT']).resolve();READ=Path.read_bytes
class Evidence(unittest.TestCase):
 def altered(self,name,change):
  value=json.loads(READ(ROOT/name));change(value)
  def read(p):return json.dumps(value).encode() if p.resolve()==ROOT/name else READ(p)
  with patch.object(Path,'read_bytes',read):
   with self.assertRaises((ValueError,KeyError)):audit(ROOT)
 def test_real_accepted_identity_and_qualifications(self):
  r=audit(ROOT);self.assertEqual((r['measures'],r['requests'],r['conversions'],r['calendarEvents']),(35,286,29,105));self.assertEqual([b['billNumber'] for b in r['records'] if not b['lastAction']],['HB0011','HB0031']);self.assertEqual([b['billNumber'] for b in r['records'] if b['statusDiscrepancy']],['HB0011'])
 def test_duplicate_measure(self):self.altered('data/catalog-ui.json',lambda c:c['measures'].append(next(b for b in c['measures'] if b['sessionID']=='2027GS')))
 def test_wrong_person(self):self.altered('data/catalog-ui.json',lambda c:next(b for b in c['measures'] if b['sessionID']=='2027GS').update(primeSponsor='WRONG'))
 def test_wrong_tracking(self):self.altered('data/catalog-ui.json',lambda c:next(b for b in c['measures'] if b['sessionID']=='2027GS').update(trackingID='AAAAAAAAAA'))
 def test_fabricated_action(self):self.altered('data/catalog-ui.json',lambda c:next(b for b in c['measures'] if b['sessionID']=='2027GS' and b['billNumber']=='HB0011').update(lastAction='Passed'))
 def test_fabricated_date(self):self.altered('data/catalog-ui.json',lambda c:next(b for b in c['measures'] if b['sessionID']=='2027GS' and b['billNumber']=='HB0031').update(sourceLastActionDate='12/04/2026'))
 def test_duplicate_request(self):self.altered('data/catalog-ui.json',lambda c:c['requests2027'].__setitem__(1,c['requests2027'][0]))
 def test_checksum(self):self.altered('data/catalog.json',lambda c:c['records']['2027/HB0011'].update(sha256='0'*64))
 def test_bad_conversion(self):self.altered('data/catalog-ui.json',lambda c:next(r for r in c['requestArchive2027'] if r.get('introducedBill')).update(introducedBill='HB9999'))
if __name__=='__main__':unittest.main()
