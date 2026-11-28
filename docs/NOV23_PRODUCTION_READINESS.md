# November 23 controlled production data readiness

Decision: **blocked; no release candidate prepared**. This read-only source/release investigation preserves the November 9 production package. No source-validation rule, application code/data, workflow, Cloudflare setting, DNS, analytics, canonical URL or indexing configuration changed. No acquisition job or CI run was initiated. [Exact evidence and change inventories](evidence/NOV23_PRODUCTION_READINESS.json). Research captures remain under `test-results/production-readiness-nov23/`, outside application acquisition/publication.

## Completed workflows and source dates

NEWS-002 PR #40 CI/Pages 45293206906 and PR #41 CI/Pages 45309132327 attempt 2 completed successfully; the latest tested GitHub commit is `47fcc1642ea596b2750fc2d599b3ab1c6193175b`. No active run appeared in the final check. These push runs performed no acquisition. Their success does not establish scheduled-refresh recovery.

Latest genuinely successful scheduled acquisition **and** publication: [43749346005](https://github.com/utahbug/UtahBills/actions/runs/43749346005), November 15. Snapshot commit `0ef884847baea6b34aa76bf64b779fd0274e4594`: 289 verified requests, two qualified observations, zero introduced 2027 measures and 98 Calendar events. Requests checked November 15 at 18:54:32 UTC; introduced index at 18:54:31 UTC; Calendar at 18:54:30 UTC.

Current saved/published GitHub requests remain that November 15 snapshot. Current Calendar remains 98 events, checked November 16 at 22:10:05 UTC, preserved in `93cf5995e2a9571f57d2857ff4c84b5dd686f651`. The last failed genuine schedule [45293092593](https://github.com/utahbug/UtahBills/actions/runs/45293092593), November 23, reports **101 Calendar events across eight complete months**, not the 100 reported by earlier attempts. Its catalog and observation refresh failed; the independent Calendar snapshot push was rejected as non-fast-forward; deployment was skipped. The 101 count is an acquisition-log result, not an accepted/published package inventory. Do not promote source bytes from a failed attempt automatically.

## Production comparison and eligible historical changes

Frozen production uses November 8 sources: 282 status-verified requests, one qualified observation, zero introduced 2027 measures, 97 Calendar events, 104 historical 2026 legislators and 283 sitemap URLs (homepage plus eligible verified records).

The saved November 15/16 GitHub snapshot contains these historically verified differences; eligibility is tied to those original source dates, not a new current verification:

- Six additional verified requests: `BJKQQOPGKA` Energy Procurement Amendments; `JGUYJGJWXU` Respiratory Care Interstate Compact; `PKCSPKFIWU` Public Safety Sunset Amendments; `UVUQPHQSQN` Sterilization Victim Compensation Amendments; `WURQBYJPDJ` Colorado River Authority Membership Amendments; `XUGPQNLXYD` Increasing State Hospital Capacity.
- `YPQWEJNNQR` gained verified In Process status. `HMPJCFJHNG` changed to Bill Abandoned per Sponsor. Titles changed for `QBWKOEJCDG`, `RJTCOOKAWU`, `SSCVKDNGKT`; before/after strings are in the machine-readable inventory.
- Two new qualified observations: `KBFOJTQTGE` and `SJKUSJKOGY`. They cannot acquire verified status/index eligibility merely by copying newer news or a single source. No saved request identity was removed.
- Calendar adds `meeting-20792` (November 16 Senate Government Operations Confirmation Committee) and changes 21 existing event records, including agendas/minutes, participation links, media, status and time/location information. Exact per-field changes are inventoried; original/historical agenda evidence must remain intact.

This is a change inventory, not authorization to publish the older snapshot as current. The two current contradictions below prevent calling the complete current catalog newly verified. A deliberately older, clearly dated release scope would require an explicit owner decision and a new scoped audit; it is not prepared here.

## Current official title conflicts and partial publication

Read-only official captures at **November 23, 20:38 Mountain** (November 24 03:38 UTC) contain 306 request-feed identities and 306 status rows, zero introduced measures, no missing status rows, and 304 title-agreeing pairs. There are 23 additional raw request identities versus frozen production, 15 versus saved GitHub; none is automatically accepted by this diagnostic count.

| Exact tracking ID | Official request-feed title | Official status-list title |
| --- | --- | --- |
| YKJMYBKKRR | Immigration Amendments | Guest Worker and Sponsored Resident Amendments |
| SJKUSJKOGY | State Veterans Nursing Home Amendments | State Veterans Nursing Home Capacity Amendments |

Both status rows say In Process. Neither official source is presumed correct; no independently verified title-change linkage resolves the discrepancy. `YKJMYBKKRR` was previously status-verified; `SJKUSJKOGY` was previously a qualified source observation. The older `OGMUTSKTAJ` discrepancy is absent from this capture: both current titles agree on Property Management Amendments. These are real captured-source observations, not expected negative fixtures.

The unmodified `request_publication.reconcile` fails with `Request/status title mismatch for YKJMYBKKRR`. Existing bounded partial publication permits a small number of **new missing-status** records while all accepted titles still agree, preserving full raw feeds and exact prior evidence. It does not permit ignoring a title contradiction or removing a previously verified record to force success. Therefore 304 matching pairs are research evidence, not a releasable 304-record catalog. Do not edit raw feeds, synthesize a title, promote a status, relabel old dates or use an exclusion list to bypass the guard. A future conflict-quarantine design would need separately reviewed requirements, explicit retained qualifications, stale-history behavior and regression/source audits; none is implemented or authorized by this report.

## Election certification and roster readiness

The [November 23 canvass notice](https://www.utah.gov/pmn/sitemap/notice/1121063.html) now links a signed [Final Statewide Canvass Certification](https://www.utah.gov/pmn/files/1522219.pdf), posted at 15:51 Mountain. The signature page and relevant tables were rendered and visually inspected. The report supports certified multi-county election results, including **CJ Christina Hernandez, Senate District 5, Democratic**, and **Doug Fiefia, Senate District 18, Republican**. These are election-result/legislator-elect facts, not stable-ID joins establishing a complete seated session roster. Its single-county list explicitly defers final records to county clerks; retain that qualification and verify county certifications before importing those outcomes.

The exact `year=2027` Legislature roster response returns 108 member rows (78 House, 30 Senate), no 2027 selector option and no stable member links. Duplicate occupants occur in House 4 (Auxier/Woolstenhulme), Senate 11 (Benson/Buss), House 48 (Fiefia/Hunsaker) and House 8 (James/Kyle). The response cannot establish unique session membership. **November 28 correction:** our earlier claim that PDF page 10 labels Shana Anderson Republican was a reading error. The identical signed PDF labels Anderson Democratic; fresh rendering and independent extraction confirm it. No Anderson party conflict is established. See [the dated roster reconciliation](SESSION_002_NOV28.md) for current source discrepancies and the Belmont/Sotelo ballot-versus-roster distinction.

No complete import-ready 2027 roster or new membership record is approved. Preserve all 104 historical 2026 records; never transfer a predecessor's stable ID, district term or party to a successor. Certified election results can now inform a separate evidence packet; term dates, unique district membership, stable legislative IDs and any conflicting affiliations still need verification. No party totals are asserted.

## Compatibility, indexing and package safeguards

Saved production/GitHub catalog projections have the same top-level fields; Calendar remains schema version 1, and both saved directories retain 104 historical members. This preliminary shape comparison is not frozen-runtime compatibility certification. No candidate was built, so candidate browser/static-page/source audits remain unperformed.

A future data-only package must start from the checksum-locked November 9 production bytes and preserve application/interface assets, typography, analytics installation/configuration, metadata/canonical origin and indexing policy. Do not package today's Main or promote today's accepted-UI modules as a substitute. Exclude every NEWS-002 asset/collector/output, Review typography/experiments and unapproved descriptions. Only explicitly inventoried data/evidence, derived data pages, sitemap and release provenance may change after approval of the scope. The current static audit requires exact source-backed titles/statuses and an empty introduced index; the live index remains empty, but title contradictions must not be hidden.

For the older saved snapshot alone, 289 verified requests would imply 290 eligible sitemap URLs including the homepage; two qualified observations would remain noindex and excluded. This is an arithmetic planning figure, not a generated/audited candidate sitemap. Keep `https://legislation.utahbug.com/` canonical and the existing short-domain redirect unchanged.

Both complete 9,625-file local packages were reverified with `scripts/prepare-release.mjs --verify`:

- Production runtime `41e6c63e8d2d328178aa50df645557be7e99add1`; deployment `e89d8426-df1e-422a-9ae7-890570279788`; package SHA-256 `a496d85fd5635a3bfa868ca9c8023123e77bb5ad54a551de5980a95db5a28bf4`.
- Rollback runtime `8af6ca7d990d0b6dec156561aa89ce0140a36e15`; deployment `9cd53e01-15f6-43b1-8185-b48f9522348a`; package SHA-256 `285232f20c53011cc0255b50021300c091da28aec9db79641778c985cad5d504`.

Live production static-file verification returned HTTP 403 in this environment; a web read was also inaccessible. Therefore local package/rollback integrity is verified, but current live production bytes and deployment availability were not independently reverified in this pass. No protection was bypassed and no setting was changed.

## Next gate and stop condition

**Must fix before a current-data candidate:** resolve the two authoritative title contradictions through official evidence; obtain an accepted guarded snapshot with explicit component dates; reverify live production identity; then run the unchanged mandatory candidate/source/static-page/indexing and frozen-interface/browser safeguards. The scheduled stale-head push race also remains a separate operational follow-up; no force push or automatic promotion is justified.

**Owner decisions:** prefer waiting for source reconciliation and a genuine successful scheduled refresh; alternatively explicitly scope a clearly dated older snapshot or authorize design review of conflict quarantine (not a source-validation exemption). Roster incorporation remains separate and is not necessary for a request/Calendar-only release. Production deployment always requires separate explicit authorization after a concrete, fully verified candidate exists.

**Candidate identity: none.** Documentation/evidence only; stop at the source-integrity gate.
