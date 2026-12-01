import copy,json,sys,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
from production_party import name_forms,validate_identity,validate_projection,UNAVAILABLE
from review_party import project
class Guard(unittest.TestCase):
 def test_both_explicit_name_formats(self):
  for expected in UNAVAILABLE:
   for name in name_forms(expected['name']):
    validate_identity(dict(expected,name=name),expected)
 def test_compound_surnames_and_punctuation(self):
  for canonical,display in [('De La Cruz, Ana Maria','Ana Maria De La Cruz'),("O’Neill-Smith, Jean Luc","Jean Luc O’Neill-Smith"),('Van der Meer, Jo Anne','Jo Anne Van der Meer')]:
   expected=dict(id='EXACT',session='2026GS',house='H',district=1,name=canonical)
   self.assertEqual(name_forms(canonical),{canonical,display})
   validate_identity(dict(expected,name=display),expected)
   with self.assertRaises(AssertionError):validate_identity(dict(expected,name=display.split()[-1]+' '+display),expected)
 def test_ambiguous_or_incomplete_names(self):
  for name in ['John Smith','Smith, John, Jr.',', John','Smith,']:
   with self.assertRaises(AssertionError):name_forms(name)
  expected=dict(id='PERSONA',session='2026GS',house='H',district=1,name='Smith, John')
  with self.assertRaises(AssertionError):validate_identity(dict(expected,id='PERSONB'),expected)
 def test_wrong_id_session_chamber_district_and_similar_names(self):
  expected=UNAVAILABLE[0]
  for field,value in [('id','SUCCESSOR'),('session','2027GS'),('house','S'),('district',60),('name','Jeff Burton'),('name','Jefferson S Burton'),('name','Burton, Jefferson T.')]:
   with self.assertRaises(AssertionError):validate_identity(dict(expected,**{field:value}),expected)
 def test_real_projection_and_negative_associations(self):
  # Current saved historical source is immutable; this test does not use future memberships.
  source=json.loads(Path('data/catalog.json').read_text(encoding='utf-8'))['sources']['roster2026']
  people=json.loads(Path('dist/data/catalog-ui.json').read_text(encoding='utf-8'))['legislators']
  result=project(source,people);validate_projection(result,people)
  self.assertEqual(len(result['records']),100);self.assertEqual(len(result['unavailable']),4)
  for first_name_first in [False,True]:
   r=copy.deepcopy(result);p=copy.deepcopy(people)
   if first_name_first:
    for expected in UNAVAILABLE:
     form=next(n for n in name_forms(expected['name']) if ',' not in n)
     next(x for x in p if x['id']==expected['id'])['name']=form
     next(x for x in r['unavailable'] if x['district']==expected['district'])['name']=form
   validate_projection(r,p)
  for mutate in [lambda p:p.__setitem__(1,copy.deepcopy(p[0])),lambda p:next(x for x in p if x['id']=='BURTOJS').update(id='SUCCESSOR'),lambda p:next(x for x in p if x['id']=='BURTOJS').update(session='2027GS'),lambda p:next(x for x in p if x['id']=='BURTOJS').update(district=60)]:
   changed=copy.deepcopy(people);mutate(changed)
   with self.assertRaises(AssertionError):validate_projection(result,changed)
  changed=copy.deepcopy(result);changed['unavailable'][0]['district']=16
  with self.assertRaises(AssertionError):validate_projection(changed,people)
  changed=copy.deepcopy(result);ident=next(iter(changed['records']));changed['records'][ident]['district']=999
  with self.assertRaises(AssertionError):validate_projection(changed,people)
if __name__=='__main__':unittest.main()