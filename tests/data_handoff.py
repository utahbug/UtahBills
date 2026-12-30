"""Offline adversarial checks for the pre-UI artifact, using disposable repositories."""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'scripts'))
from data_handoff import restore, seal


class Transfer(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        root = Path(temp.name).resolve()
        self.repo, self.bundle = root/'checkout', root/'artifact'
        self.repo.mkdir()
        self.git('init', '-q')
        self.git('config', 'core.autocrlf', 'false')
        (self.repo/'data').mkdir()
        (self.repo/'data/catalog.json').write_bytes(b'original')
        self.git('add', 'data')
        self.git('-c', 'user.email=test@example.invalid', '-c', 'user.name=fixture', 'commit', '-qm', 'base')

    def git(self, *args):
        subprocess.check_call(['git', '-C', str(self.repo), *args])

    def prepare(self):
        (self.repo/'data/catalog.json').write_bytes(b'new')
        (self.repo/'data/extra.bin').write_bytes(bytes(range(256)))
        digest = seal(self.repo, self.bundle, '333', 'schedule', {'TEXT':'failure'})
        self.git('restore', 'data/catalog.json')
        (self.repo/'data/extra.bin').unlink()
        return digest

    def test_exact_transfer_and_component_health(self):
        receipt = restore(self.repo, self.bundle, self.prepare(), '333')
        self.assertEqual(receipt['components']['TEXT'], 'failure')
        self.assertIs(receipt['productionApproved'], False)
        self.assertEqual((self.repo/'data/extra.bin').read_bytes(), bytes(range(256)))
        self.assertEqual((self.repo/'data/catalog.json').read_bytes(), b'new')

    def test_empty_pull_request_delta(self):
        digest = seal(self.repo, self.bundle, '11', 'pull_request', {})
        self.assertEqual(restore(self.repo, self.bundle, digest, '11')['files'], [])

    def test_wrong_run_manifest_and_payload(self):
        digest = self.prepare()
        for checksum, run in [(digest,'334'),('0'*64,'333')]:
            with self.assertRaises(ValueError):
                restore(self.repo, self.bundle, checksum, run)
        (self.bundle/'data/extra.bin').write_bytes(b'wrong')
        with self.assertRaisesRegex(ValueError, 'Damaged'):
            restore(self.repo, self.bundle, digest, '333')
        self.assertEqual((self.repo/'data/catalog.json').read_bytes(), b'original')

    def test_wrong_base_traversal_duplicate_deletion(self):
        self.prepare()
        path = self.bundle/'manifest.json'
        original = path.read_bytes()
        for case in ['base','duplicate','deleted','data/../app.js','data/../../escape','app.js']:
            value = json.loads(original)
            if case == 'base':
                value['baseCommit'] = '0'*40
            elif case == 'duplicate':
                value['files'].append(value['files'][0])
            elif case == 'deleted':
                value['files'][0]['deleted'] = True
            else:
                value['files'][0]['path'] = case
            body = json.dumps(value).encode()
            path.write_bytes(body)
            with self.assertRaises(ValueError):
                restore(self.repo, self.bundle, hashlib.sha256(body).hexdigest(), '333')
            self.assertEqual((self.repo/'data/catalog.json').read_bytes(), b'original')

    def test_existing_changes_not_overwritten(self):
        digest = self.prepare()
        (self.repo/'data/catalog.json').write_bytes(b'local')
        with self.assertRaisesRegex(ValueError, 'Dirty'):
            restore(self.repo, self.bundle, digest, '333')
        self.assertEqual((self.repo/'data/catalog.json').read_bytes(), b'local')


if __name__ == '__main__':
    unittest.main()
