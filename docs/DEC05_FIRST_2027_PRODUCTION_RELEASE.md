# December 5 first 2027 production release

The owner-authorized first-2027 package is deployed and live-verified at https://legislation.utahbug.com/. This supersedes the dated pending-approval entries in FIRST_2027_PRODUCTION_CANDIDATE.md. No rollback was required.

## Exact identities and approval

- Runtime: `faad3ab4eea3b453ac1506d11021a5dce34f343b`.
- Cloudflare production deployment: `950a18f8-b298-456c-bf91-f8f218433ed6`, existing `utahbills` project / `main` branch.
- Owner-authorized candidate SHA-256: `b7e05897aacb5459e5efdb1fe16360b93ca94bb8e9626945edbc8bc1959ded35`.
- Approved package: `release-candidates/approved-first-2027-faad3ab-dec05`; SHA-256 `833d9b4ee2975d78c67d3b396c9c85c2d3206a006e99f6f7e43619b6ede441f6`.

The established approval procedure creates a separate immutable copy. Only release.json changes to record the owner's authorization, candidate checksum and successful exact-commit CI. All 9,828 other files match the authorized candidate. The original candidate remains intact. [PR52](https://github.com/utahbug/UtahBills/pull/52) and [exact-commit CI/Pages 47483308208](https://github.com/utahbug/UtahBills/actions/runs/47483308208) passed before upload; both build and deploy were reverified.

## Published inventory and qualifications

35 numbered measures (HB0011–HB0034, SB0011–SB0021), 286 active verified requests, 29 exact-ID conversions and 105 Calendar events. Ten saved text documents are verified; two XML structures remain rejected and 23 documents remain deferred by the bounded acquisition pass. Source snapshot remains accepted PR50: catalog checked December 4 at 20:54:58 UTC, requests 20:54:43 UTC, Calendar 20:54:42 UTC. No new acquisition or automatic promotion occurred.

HB0011 retains the official listing's In Process status alongside the differing detailed-history evidence. Both HB0011 and HB0031 retain blank top-level action/date fields, displayed as Not published on static pages and explained in application notices. Verbatim history remains separate; no legislative action or date was invented. Numbering/distribution is not a claim of passage or enactment.

All 1,016 historical 2026 records and historical directory identities remain preserved. Party remains optional/off by default with 100 verified affiliations and four Unavailable values; preferences and Restore defaults pass. Existing typography, styles, canonical origin, analytics, crawler rules and DNS configuration were preserved. No black-theme, incoming-roster, committee-assignment, NEWS-002 or text-availability experiment was promoted.

## Verification and evidence

- Immutable candidate, approved copy, full source audit and immediate rollback checksums reverified before upload. Approved-copy indexing audit passed all 322 URLs. [Exact candidate change inventory](evidence/DEC05_FIRST_2027_RELEASE/change-inventory.json): 299 changed, 201 added, 9,329 unchanged, zero removed relative to prior production, plus approval metadata in release.json.
- Live Chromium/WebKit passed 35/286 counts, complete Copy/CSV exports, exact-ID search, all 29 conversion routes, source qualifications, narrow/enlarged-text layout and axe. Clipboard capture is mocked, not native-device acceptance.
- Live phone/desktop Party tests passed all 100/four values, off-by-default, persistence, Restore defaults, zoom/navigation clearance and zero page errors.
- Both engines verified all 105 Calendar event identities across saved months, Key Dates keyboard focus/Escape and axe. The completed-render check supersedes the initial heading-only Calendar smoke screenshot, which captured loading rather than completed content.
- Eighteen critical live asset/data hashes match the approved manifest. Fifteen bounded ordinary/Googlebot/Bingbot static-page probes pass canonical, indexing and security checks; old converted-request pages remain noindex. The deployment's pages.dev hostname remains noindex. No search-console submission or inclusion claim.
- Served HTML matches approved source exactly after removing one existing Cloudflare Pages Analytics injection. Its bytes match the preserved previous deployment's injection. Analytics was blocked only inside disposable test browsers; production tracking was not changed.

[Structured receipt](evidence/DEC05_FIRST_2027_RELEASE/release.json), [live data](evidence/DEC05_FIRST_2027_RELEASE/live-data.json), [live Party](evidence/DEC05_FIRST_2027_RELEASE/live-party.json), [live Calendar](evidence/DEC05_FIRST_2027_RELEASE/live-calendar.json), [asset/indexing evidence](evidence/DEC05_FIRST_2027_RELEASE/live-assets-indexing.json), [source audit](evidence/DEC05_FIRST_2027_RELEASE/source-audit.json). Reviewed screenshots: [HB0011 phone](evidence/DEC05_FIRST_2027_RELEASE/live-HB0011-phone.png), [Calendar phone](evidence/DEC05_FIRST_2027_RELEASE/live-calendar-phone.png), [Party phone](evidence/DEC05_FIRST_2027_RELEASE/live-party-phone.png).

Physical iPhone Safari, VoiceOver and native clipboard remain separate limitations. No browser errors or release blockers remain in the verified authorized scope. A publication success does not establish a subsequent genuine scheduled acquisition success.

## Immediate rollback

Prior Party production is now the immediate rollback: deployment `2bb3f495-485a-4f9f-93e7-bdcd9ef2d715`, runtime `b08563e68fdfe93d5f1cd74b209c0abad0336b27`, package `release-candidates/approved-party-header-b08563e-dec02`, SHA-256 `421ac503523e58e389225efbee974733dc5e86e3fdc18f7a0fd8af61ea59f590`. Package checksum passed and the deployment remains listed after publication. Older e89d8426 and its package are retained. Never rebuild rollback from moving Main.

The pinned Wrangler 4.155.0 Direct Upload reused the existing production project/branch; 465 content files uploaded, 9,363 cached content files reused, unchanged _headers processed separately. [Cloudflare Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) and [production rollback procedure](https://developers.cloudflare.com/pages/configuration/rollbacks/) were rechecked before deployment. No DNS, analytics, indexing configuration, new environment or project was created.
