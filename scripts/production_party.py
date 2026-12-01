"""Project only the approved Party evidence from a verified production package; no network."""
import hashlib,json,sys
from pathlib import Path
import review_party
base=Path(sys.argv[1]).resolve()/'site'
def frozen_read(source):
    target=(base/source['path']).resolve()
    assert target.is_relative_to(base), 'Unsafe frozen evidence path'
    body=target.read_bytes();assert hashlib.sha256(body).hexdigest()==source['sha256'],'Frozen source checksum mismatch'
    return body
review_party.read=frozen_read
manifest=json.loads((base/'data/catalog.json').read_text(encoding='utf-8'))
catalog=json.loads((base/'data/catalog-ui.json').read_text(encoding='utf-8'))
result=review_party.project(manifest['sources']['roster2026'],catalog['legislators'])
assert len(result['records'])==100 and len(result['unavailable'])==4
assert {p['name'] for p in result['unavailable']}=={'Jefferson S. Burton','Tyler Clancy','Matthew H. Gwynn','Trevor Lee'}
Path(sys.argv[2]).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Frozen production Party evidence: 100 verified; 4 unavailable; 2026 only.')