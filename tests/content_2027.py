"""Offline regression and source checks. No acquisition in tests."""
from copy import deepcopy
from pathlib import Path
import json
import sys
import unittest
import unittest.mock as mock

sys.path.insert(0,str(Path(__file__).resolve().parents[1]/'scripts'))
import public_content as pc
import refresh_text as ft
import version_model as v

class Content(unittest.TestCase):
    def setUp(self):
        self.catalog=json.loads((ft.ROOT/'data/catalog.json').read_bytes())
        self.entries=ft.load()['entries']

    def pair(self,n):
        ref=self.catalog['records']['2027/'+n]
        b=json.loads(v.read(ref))
        group=v.document_groups(b)[0]
        a=self.entries['2027/'+n+'/'+group['id']]
        src=a['verified']
        return b,v.project(b,ref,{src['url']:src},self.entries)

    def test_pilot(self):
        b,model=self.pair('HB0031')
        r=pc.project(b,model)
        self.assertEqual(r['explanation']['comparison'],['32 days','60 days'])
        self.assertEqual(r['timing'][0]['text'],'This bill takes effect on May 5, 2027.')
        self.assertIn('81-2-302',r['changes']['amend code'])
        self.assertIn('11 voting for',r['recommendations'][0]['vote'])
        self.assertIn('May 5, 2027',model['groups'][0]['text']['sections'][-1]['text'])
        self.assertIn('HB0031.pdf',r['pdf'])
        self.assertEqual(r['highlights'],b['highlightedProvisions'])
        root=pc.ET.fromstring(pc.re.sub(r'<\\?xml[^>]+\\?>','',v.read(model['groups'][0]['text']['source']).decode('utf-8-sig')))
        section=root.find('bdy/bsec')
        self.assertIn('within 32 days after',pc.words(section,'before'))
        self.assertIn('within 60 days after',pc.words(section))

    def test_revision_suppresses(self):
        b,model=self.pair('HB0031')
        for change in ['PubSub','Amended','Enrolled','PubAmend','AmdPages']:
            variant=deepcopy(model)
            variant['groups'].append({'fileType':change})
            r=pc.project(b,variant)
            self.assertEqual(r['state'],'revision')
            self.assertNotIn('explanation',r)
        self.assertEqual(pc.project(dict(b,currentMinVersion='1'),model)['state'],'revision')
        self.assertEqual(pc.project(dict(b,currentSubVersion='1'),model)['state'],'revision')
        model['groups'][0]['text']=None
        fallback=pc.project(b,model)
        self.assertEqual(fallback['state'],'awaiting')
        self.assertTrue(fallback['highlights'])

    def test_editorial_failure_keeps_official_fields(self):
        b,model=self.pair('HB0031')
        with mock.patch.object(pc,'explanation',side_effect=ValueError('fixture')):
            r=pc.project(b,model)
        self.assertEqual(r['state'],'verified')
        self.assertTrue(r['timing'])
        self.assertNotIn('explanation',r)
        with mock.patch.object(pc,'records',return_value=[]):
            self.assertIsNone(pc.explanation(b,model['groups'][0],{},None))

    def test_repeal_references(self):
        b,model=self.pair('HB0123')
        g=model['groups'][0]
        self.assertTrue(any('Repeal 19-6-901' in s['text'] for s in g['text']['sections']))
        src=g['text']['source']
        raw=v.read(src)
        with mock.patch.object(v,'read',return_value=raw.replace(b'<repsec ',b'<repsecX ').replace(b'</repsec>',b'</repsecX>')):
            with self.assertRaises(AssertionError):v.extract(src,b,g)

    def test_finance_and_conditions(self):
        r=pc.project(*self.pair('HB0053'))
        self.assertIn('$450,000',r['appropriation'])
        self.assertIn('majority',pc.project(*self.pair('HJR005'))['timing'][0]['text'])
        self.assertIn('course',pc.project(*self.pair('HB0020'))['fiscal']['estimate'])
        self.assertEqual(len(pc.project(*self.pair('HB0147'))['timing']),2)

if __name__=='__main__':unittest.main()
