"""Transfer source-tested changes to a fresh checkout. Never a production approval."""
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys

from snapshot_evidence import capture


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def sha(body):
    return hashlib.sha256(body).hexdigest()


def head(root):
    return subprocess.check_output(['git', '-C', str(root), 'rev-parse', 'HEAD'], text=True).strip()


def file_path(root, name):
    require(isinstance(name, str) and re.fullmatch(r'data/[A-Za-z0-9_.\-/]+', name), 'Invalid data path')
    path = PurePosixPath(name)
    require(str(path) == name and '..' not in path.parts, 'Unsafe path')
    target = root / name
    require(target.resolve() == root.resolve() / name, 'Linked data path')
    return target


def coverage(root):
    # Step success and content freshness differ, notably for deferred text checks.
    data = root / 'data'
    catalog = json.loads((data/'catalog.json').read_bytes())
    calendar = json.loads((data/'calendar.json').read_bytes())
    text = json.loads((data/'text-2027.json').read_bytes())['lastRun']
    source = catalog['sources']['requests2027']
    verified = source['requestVerification']
    require(verified['officialTotal'] == verified['verifiedTotal'] + len(verified['withheld']),
            'Request coverage mismatch')
    return dict(catalogCheckedAt=catalog['checkedAt'], requestCheckedAt=source['retrievedAt'],
                measures=sum(key.startswith('2027/') for key in catalog['records']),
                requests={k: verified[k] for k in ('status','officialTotal','verifiedTotal','withheld')},
                calendarCheckedAt=calendar['checkedAt'], calendarEvents=len(calendar['events']),
                votesCheckedAt=json.loads((data/'archive.json').read_bytes())['checkedAt'],
                text={k: text[k] for k in ('attemptedAt','status','counts')})


def seal(root, output, run, event, outcomes, summary=None, attempt=None):
    require(not output.exists(), 'Refusing to replace existing handoff')
    manifest = capture(root, output)
    require(manifest['baseCommit'] == head(root), 'Changed checkout')
    for item in manifest['files']:
        require(not item['deleted'], 'Deletion requires manual review')
        file_path(root, item['path'])
    # Bind the tested delta to this run. Failed components must stay visible,
    # even when independent components can proceed to the Pages checks.
    manifest.update(schema=2, attempt=attempt, state='source-tested-only', run=run, event=event,
                    components=outcomes, coverage=summary, productionApproved=False)
    body = (json.dumps(manifest, sort_keys=True, indent=2)+'\n').encode()
    (output / 'manifest.json').write_bytes(body)
    return sha(body)


def restore(root, bundle, digest, run):
    body = (bundle / 'manifest.json').read_bytes()
    require(sha(body) == digest, 'Handoff digest mismatch')
    manifest = json.loads(body)
    require(manifest['schema'] == 2 and manifest['state'] == 'source-tested-only'
            and manifest['productionApproved'] is False, 'Wrong handoff type')
    require(manifest['baseCommit'] == head(root) and manifest['run'] == run, 'Wrong base or run')
    require(not subprocess.check_output(['git', '-C', str(root), 'status', '--porcelain',
                                         '--untracked-files=all', '--', 'data']), 'Dirty data checkout')
    seen = set()
    files = []
    for item in manifest['files']:
        name = item['path']
        require(item['deleted'] is False and name.casefold() not in seen, 'Duplicate or deleted file')
        seen.add(name.casefold())
        source = file_path(bundle, name)
        target = file_path(root, name)
        content = source.read_bytes()
        require(len(content) == item['bytes'] and sha(content) == item['sha256'], 'Damaged data: '+name)
        files.append((target, content))
    # Validate the entire set before any write. The consumer is a disposable runner.
    for target, content in files:
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_bytes(content)
        require(target.read_bytes() == content, 'Restore failed')
    if manifest['coverage'] is not None:
        require(coverage(root) == manifest['coverage'], 'Restored coverage mismatch')
    return manifest


def receipt(manifest, projection, digest, event, attempt):
    require(manifest['event'] == event and manifest['attempt'] == attempt and attempt,
            'Wrong event or source attempt')
    components = manifest['components']
    require(set(components) == {'CALENDAR','CATALOG','OBSERVATION','TEXT','ARCHIVE'}
            and set(components.values()) <= {'success','failure','skipped'}, 'Unknown acquisition results')
    summary = manifest['coverage']
    publication = summary['requests']
    current = [r['trackingID'] for r in projection['requests2027']]
    archive = {r['trackingID']: r for r in projection['requestArchive2027']}
    listed = {k for k,r in archive.items() if r['currentlyListed']}
    withheld = {r['trackingID'] for r in publication['withheld']}
    require(publication == projection['requestPublication']
            and len(archive) == len(projection['requestArchive2027'])
            and len(listed) == publication['verifiedTotal'] and not withheld.intersection(listed)
            and len(current) == len(set(current))
            and set(current) == {k for k in listed if not archive[k]['introducedBill']}, 'Verified request set mismatch')
    retained = {r['trackingID'] for r in publication['withheld'] if r.get('retained')}
    require(retained == {k for k, r in archive.items() if r['verificationState'] == 'stale-retained'}
            and retained == withheld.intersection(archive), 'Invalid quarantine history')
    measures = {r['billNumber']:r['trackingID'] for r in projection['measures'] if r['sessionID']=='2027GS'}
    conversions = {k:r['introducedBill'] for k,r in archive.items() if r['introducedBill']}
    require(len(measures) == summary['measures'] and
            conversions == {ident:bill for bill,ident in measures.items() if ident in archive}
            and not withheld.intersection(conversions),
            'Invalid introduced relationship')
    return {**{k:manifest[k] for k in ('baseCommit','run','attempt','event','coverage','components')},
            'digest':digest, 'conversions':len(conversions), 'productionApproved':False,
            'state':'replayed-data-only'}


if __name__ == '__main__':
    folder = Path('test-results/data-handoff')
    run = os.environ['GITHUB_RUN_ID']
    if sys.argv[1:] == ['seal']:
        outcomes = {name: os.environ[name+'_RESULT'] for name in
                    ('CALENDAR','CATALOG','OBSERVATION','TEXT','ARCHIVE')}
        digest = seal(Path.cwd(), folder, run, os.environ['GITHUB_EVENT_NAME'], outcomes, coverage(Path.cwd()), os.environ['GITHUB_RUN_ATTEMPT'])
        with open(os.environ['GITHUB_OUTPUT'], 'a') as output:
            print('digest='+digest, file=output)
        print('Source-tested data only. No deployment approval.', digest, outcomes)
    elif sys.argv[1:] in (['restore'], ['verify']):
        result = restore(Path.cwd(), folder, os.environ['EXPECTED_DIGEST'], run)
        require(result['coverage'] is not None, 'Missing coverage receipt')
        if sys.argv[1] == 'verify':
            from catalog_model import derive
            projection = derive(json.loads(Path('data/catalog.json').read_bytes()))
            report = receipt(result, projection, os.environ['EXPECTED_DIGEST'],
                             os.environ['GITHUB_EVENT_NAME'], os.environ['SOURCE_ATTEMPT'])
            Path('test-results/snapshot-receipt.json').write_text(json.dumps(report, indent=2), encoding='utf8')
            print('Replayed conversions:', report['conversions'])
        print('Verified source-tested files:', len(result['files']), result['coverage'])
    else:
        raise SystemExit('Expected seal, restore or verify')
