# December 2 scheduled-update reliability repair

## Observed failure and source evidence

Genuine scheduled [run 46866270362](https://github.com/utahbug/UtahBills/actions/runs/46866270362), head 47fcc1642ea596b2750fc2d599b3ab1c6193175b, acquired 316 verified 2027 public requests, zero introduced measures and 104 Calendar events (eight complete months checked). All five acquisition components succeeded. Foundation's initial raw-payload assertion failed later; tested-snapshot preservation and Pages upload/deployment were skipped. This was a publication/test failure, not a failed official-source reconciliation.

The preserved source artifact has 316 unique request IDs, no withheld requests and no missing status IDs. The captured December 2 request/status sources agree on OGMUTSKTAJ (Property Management Amendments) and YKJMYBKKRR (Guest Worker and Sponsored Resident Amendments). KBFOJTQTGE and SJKUSJKOGY also now have matching statuses. This does not rewrite the prior conflicting evidence or promote these records. [Exact sources, hashes, retrieval dates and comparisons](evidence/DEC02_SCHEDULED_RELIABILITY/source-comparison.json).

Latest successful end-to-end genuine schedule remains November 15, run 43749346005. Saved GitHub data contains 289 verified requests plus two qualified observations, zero introduced 2027 measures, 98 saved Calendar events (November 16 source dates), and 1,016 historical 2026 measures. December 2 evidence is newer but was not published. No manual acquisition was initiated for this repair.

## Root cause and correction

The saved development baseline loaded 2,287,277 raw bytes against a strict 2,300,000-byte limit: only 12,723 bytes of headroom. The frozen production baseline was 2,252,808 bytes. Requests and their archived representations each occupied 480,299 bytes in the development catalog; repeated history/provenance strings and field names amplified legitimate growth. Bill identities were not duplicated. Existing large bill/vote/text details already load on demand and remain so.

An offline replay using the captured, checksum-verified December 2 official sources produces a 2,142,925-byte readable catalog and approximately 2,417,334 initial bytes with the original assets, exceeding the limit by 117,334. The failed workflow did not retain its complete built artifact or complete Calendar candidate, so this is a reproducible replay measurement, not a claim of exact original build byte count. Replay retains saved supplemental history and never modifies accepted data.

The new catalog-index.json is a lossless transport: repeated strings and object-key layouts are stored once and reconstructed before the existing catalog installation. Every field, source, request history, archive, title, sponsor and identity is preserved. Build-time and test-time deep equality verify the decoded catalog against readable catalog-ui.json, which remains packaged for audit and compatibility. Initial loading and missing-request reload use the compact file; no listing/detail semantics or data acquisition rules change. Plain catalog fixtures remain supported. Existing mocked routes follow the new endpoint; their assertions remain intact.

Raw and gzip limits remain strictly below 2,300,000 and 250,000 bytes. Current packed initial payload is 1,094,821 raw / 213,944 gzip-equivalent bytes. Synthetic growth through 1,000 requests passes both unchanged limits (1,563,669 / 245,835 bytes). [Exact measurements and December 2 replay](evidence/DEC02_SCHEDULED_RELIABILITY/payload.json). Growth fixtures are tests, not official data or unlimited capacity promises.

## Operational safeguards

- Before tests, preserve changed/new/deleted acquired data with base commit, byte counts and SHA-256 manifest in the existing refresh-attempt artifact, clearly marked UNPUBLISHED. This retains qualifying Calendar/catalog evidence when later checks fail; it never promotes it.
- After all tests, preserve only the existing eligible snapshot paths. A normal fast-forward push remains preferred. A bounded retry can rebase the data-only commit across intervening docs/*.md-only commits. Any code, data, configuration, divergence, dirty tracked state or persistent push failure blocks publication. No force push and no merging untested runtime changes.
- PRs now run the same mandatory provenance/build/browser/accessibility suite. Only Main may preserve snapshots or upload/deploy the combined Main/Review artifact. Existing schedule and independent component health reporting remain unchanged.
- Existing atomic acquisition, prior-record retention, exact status/title reconciliation, bounded qualification and historical source validation are untouched. Deterministic negative fixture messages are not live-source discrepancies; test outcomes are assessed separately.

## Verification and publication state

Implemented in [PR #48](https://github.com/utahbug/UtahBills/pull/48), merged as 109e4c524b397a7ef0580de0f3c53d3fa932018c after exact implementation commit f82d2728f6171dd6662f10c5ec39b972922d1fb3 passed the complete [PR CI 46979582351](https://github.com/utahbug/UtahBills/actions/runs/46979582351). Focused lossless/malformed transport, unchanged budgets through 1,000 requests, four isolated Git/evidence-retention tests, foundation accessibility/on-demand/search checks, iPhone clipboard matrix, historical-title tests and Chromium/WebKit full 1,000-request Copy/CSV/bookmark/navigation checks pass. All 11 mandatory local provenance programs passed (89 unittest cases plus standalone checks); the full GitHub build/provenance/browser/accessibility suite passed in 54m29s. PR deployment was correctly skipped. No assertion or performance threshold was relaxed.

Main/Review publication is gated by [Main workflow 46989066477](https://github.com/utahbug/UtahBills/actions/runs/46989066477). The current hosted verification and final publication receipt are maintained in [PR #48](https://github.com/utahbug/UtahBills/pull/48), distinguishing CI, merge, deployment and live checks. The remaining end-to-end recovery gate is a subsequent genuinely scheduled acquisition plus tested snapshot commit and Pages deployment. Push or PR CI success is not evidence that scheduled acquisition has recovered. Physical iPhone/VoiceOver acceptance remains separate from automated emulation.

## Production preservation

All files in both immutable production and immediate rollback packages were reverified locally after the repair. [Package content and manifest checksums](evidence/DEC02_SCHEDULED_RELIABILITY/production-preservation.json). No Cloudflare action. Approved Party/header runtime b08563e68fdfe93d5f1cd74b209c0abad0336b27, deployment 2bb3f495-485a-4f9f-93e7-bdcd9ef2d715 and package SHA-256 421ac503523e58e389225efbee974733dc5e86e3fdc18f7a0fd8af61ea59f590 remain unchanged. Immediate rollback e89d8426-df1e-422a-9ae7-890570279788 / runtime 41e6c63e8d2d328178aa50df645557be7e99add1 / SHA-256 a496d85fd5635a3bfa868ca9c8023123e77bb5ad54a551de5980a95db5a28bf4 remains preserved. No accepted data, production assets, DNS, indexing, analytics, typography, roster or news changes are included.
