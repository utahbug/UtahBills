"""Bounded publication policy; raw feeds are never edited or treated as subsets."""
from request_status import parse_statuses, validate_statuses, normalized
MAX_WITHHELD = 3

def conflicts(verification):
    return {item['trackingID'] for item in verification.get('withheld', []) if item.get('kind') == 'title-conflict'}

def reconcile(body, requests, previously_verified=(), introduced=(), *, after_retry=False):
    rows = parse_statuses(body)
    identities = {r['trackingID'] for r in requests}
    assert len(identities) == len(requests), 'Duplicate request identity'
    missing = identities - rows.keys()
    assert not missing.intersection(previously_verified), 'Previously verified request status disappeared: ' + ', '.join(sorted(missing.intersection(previously_verified)))
    assert not missing.intersection(introduced), 'Introduced relationship lacks request status'
    disputed = set()
    if after_retry:
        for request in requests:
            ident = request['trackingID']
            row = rows.get(ident)
            if row and normalized(row['shortTitle']) != normalized(request['shortTitle']):
                assert ident not in introduced and row['officialNumber'] == 'Not Numbered', 'Introduced relationship has conflicting title'
                disputed.add(ident)
    withheld = missing | disputed
    if withheld:
        assert previously_verified, 'Partial publication requires a verified baseline'
        assert len(withheld) <= MAX_WITHHELD and len(withheld) * 100 <= len(requests), 'Request discrepancies exceed bounded partial-publication limit'
        assert not (rows.keys() - identities - set(introduced)), 'Unexplained extra status identities during partial reconciliation'
    accepted = [r for r in requests if r['trackingID'] not in withheld]
    validate_statuses(body, accepted)  # All titles/statuses still require exact authoritative agreement.
    return dict(status='partial' if withheld else 'success', officialTotal=len(requests), verifiedTotal=len(accepted),
                acceptedIDs=sorted(r['trackingID'] for r in accepted),
                withheld=[dict(trackingID=i, kind='title-conflict', retained=i in previously_verified,
                               reason='Request and status titles disagree after full retry')
                          if i in disputed else dict(trackingID=i, reason='New request awaiting first matching official status')
                          for i in sorted(withheld)])

def source_identity(source):
    verification = source.get('requestVerification', {})
    # Preserve each distinct retry receipt even when the second feed bytes repeat.
    retry = verification.get('verifiedAt') if verification.get('firstAttempt') else None
    return source['sha256'], verification.get('statusSource', {}).get('sha256'), tuple(verification.get('acceptedIDs', [])), retry

def published_requests(source):
    from refresh_catalog import requests, read
    raw = requests(source)
    verification = source.get('requestVerification')
    if not verification:
        return raw  # Historical fully verified snapshots retain their original evidence and dates.
    # Reproduce the subset from complete preserved bytes; never trust a stored exclusion list alone.
    first = verification.get('firstAttempt')
    if first:
        from request_status import RequestTitleConflict, STATUS_URL
        for key, url in [('requests','https://le.utah.gov/data/2027GS/filelist.json'),('statuses',STATUS_URL),('index','https://le.utah.gov/data/2027GS/billlist.json')]:
            assert first[key]['url']==url, 'Wrong first acquisition source'
            read(first[key])
        try:
            reconcile(read(first['statuses']), requests(first['requests']), verification['previouslyVerifiedIDs'], verification['introducedIDs'])
        except RequestTitleConflict:
            pass
        else:
            raise AssertionError('Missing original title conflict evidence')
    result = reconcile(read(verification['statusSource']), raw, verification['previouslyVerifiedIDs'], verification['introducedIDs'], after_retry=bool(first))
    for key in ('status', 'officialTotal', 'verifiedTotal', 'acceptedIDs', 'withheld'):
        assert verification[key] == result[key], 'Request publication evidence mismatch: ' + key
    accepted = set(result['acceptedIDs'])
    return [r for r in raw if r['trackingID'] in accepted]
