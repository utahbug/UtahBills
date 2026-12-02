"""Frozen Party projection; name formatting is validation, never an identity join."""
import hashlib,json,sys
from pathlib import Path
import review_party

UNAVAILABLE=(
 dict(id='BURTOJS',name='Burton, Jefferson S.',house='H',district=64,session='2026GS'),
 dict(id='CLANCT',name='Clancy, Tyler',house='H',district=60,session='2026GS'),
 dict(id='GWYNNM',name='Gwynn, Matthew H.',house='H',district=6,session='2026GS'),
 dict(id='LEETA',name='Lee, Trevor',house='H',district=16,session='2026GS'),
)

def name_forms(canonical):
    # Explicit family/given boundary; never guess the surname from whitespace.
    assert isinstance(canonical,str) and canonical.count(',')==1, 'Ambiguous canonical name'
    family,given=(part.strip() for part in canonical.split(','))
    assert family and given, 'Incomplete canonical name'
    return {family+', '+given,given+' '+family}

def validate_identity(person,expected):
    assert all(person.get(k)==expected[k] for k in ('id','session','house','district')), 'Historical identity/seat mismatch'
    assert isinstance(person.get('name'),str) and person['name'].strip() in name_forms(expected['name']), 'Historical name mismatch'

def validate_projection(result,people):
    assert result['session']=='2026GS' and len(people)==104
    assert len({p['id'] for p in people})==104, 'Duplicate historical ID'
    assert len({(p['session'],p['house'],p['district']) for p in people})==104, 'Duplicate historical seat'
    assert all(p['session']=='2026GS' for p in people), 'Wrong historical session'
    by_id={p['id']:p for p in people}
    assert len(result['records'])==100 and len(result['unavailable'])==4, 'Changed affiliation coverage'
    for ident,record in result['records'].items():
        assert ident in by_id
        assert all(record[k]==by_id[ident][k] for k in ('name','session','house','district')), 'Verified affiliation association mismatch'
    expected_seats={(p['house'],p['district']):p for p in UNAVAILABLE}
    observed={}
    for row in result['unavailable']:
        seat=(row['house'],row['district'])
        assert seat in expected_seats and seat not in observed, 'Unexpected or duplicate unavailable seat'
        expected=expected_seats[seat]
        # These retained catalog IDs are NOT new direct-roster affiliation evidence.
        assert expected['id'] in by_id and expected['id'] not in result['records']
        validate_identity(by_id[expected['id']],expected)
        assert row['name'].strip() in name_forms(expected['name']), 'Unavailable roster name mismatch'
        assert row['reason']=='No unique direct member ID in historical roster'
        observed[seat]=expected['id']
    assert set(observed)==set(expected_seats)

def project_frozen(folder):
    base=Path(folder).resolve()/'site'
    def frozen_read(source):
        target=(base/source['path']).resolve()
        assert target.is_relative_to(base), 'Unsafe frozen evidence path'
        body=target.read_bytes();assert hashlib.sha256(body).hexdigest()==source['sha256'],'Frozen source checksum mismatch'
        return body
    previous=review_party.read
    try:
        review_party.read=frozen_read
        manifest=json.loads((base/'data/catalog.json').read_text(encoding='utf-8'))
        catalog=json.loads((base/'data/catalog-ui.json').read_text(encoding='utf-8'))
        result=review_party.project(manifest['sources']['roster2026'],catalog['legislators'])
        validate_projection(result,catalog['legislators'])
        return result
    finally:review_party.read=previous

if __name__=='__main__':
    result=project_frozen(sys.argv[1])
    Path(sys.argv[2]).write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
    print('Frozen production Party evidence: 100 verified; 4 unavailable; exact historical identities and seats validated.')