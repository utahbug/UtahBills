# Phase 7B.1 — scheduled acquisition and bounded payload correction

## Review gate and scope

This PR corrects the observed payload failure through lossless dictionary ordering only. The decoder, wire-format version, application, visual presentation, endpoints, acquisition workflow and data are unchanged. Existing raw 2,300,000-byte and gzip-equivalent 250,000-byte limits and every existing assertion remain intact. New compatibility, full-session browser and delayed-catalog copy checks extend the normal suite. The existing copy test helper also gains an explicit readiness wait; no existing assertion changes.

**This is an interim correction, not full-session payload acceptance.** A realistic synthetic 1,016-measure current session plus the retained historical catalog still exceeds the compressed limit. Substantive deferred-loading architecture is proposed below and requires owner review before implementation. No Cloudflare deployment, candidate approval, failed-snapshot promotion or workflow dispatch occurred.

## Genuine December 7 acquisition: independently verified

[Scheduled run 47968196627](https://github.com/utahbug/UtahBills/actions/runs/47968196627), build job 147147224923, started December 7 at 19:07:10 Mountain (December 8 02:07:10 UTC), against **310e616b68a025712d6fbcd7c7f6bd4eca12db55**. It began after the preceding Phase 7B publication verification; earlier latest-run statements remain dated observations.

All five acquisition components succeeded, followed by unpublished evidence retention, artifact upload, source validation and build. Text acquisition is a successful bounded component with partial coverage, not complete retrieval. Functional checks failed; accepted snapshot preservation, Pages artifact upload and deployment were skipped. refresh_health was skipped because no acquisition component failed. [Step receipt](evidence/PHASE7B1/run.json).

| Real acquired coverage | December 6 accepted | December 7 unpublished |
| --- | ---: | ---: |
| Numbered measures | 46 | 66 |
| Active requests | 275 | 258 |
| Exact conversions | 40 | 58 |
| Calendar events | 105 | 105 |
| Verified / rejected / deferred text | 20 / 2 / 24 | 29 / 3 / 34 |
| Historical 2026 measures | 1,016 | 1,016 |

New measures: HB0038–HB0048 and SB0029–SB0037. There are 20 new measures but 18 new conversions; those are different inventories, not an inferred one-to-one change. All 66 exact bill/tracking identities, all 58 conversion links and absence from active requests were checked. The active-request change is exactly 18 conversions plus one new request (XLCTEECDCP); all 315 previous archived identities remain in the 316-entry archive. [Request transition](evidence/PHASE7B1/request-transition.json). All stored text revisions and responses passed checksum, XML extraction and pinned metadata/session/version/document relationship checks. Historical catalog records remain deeply equal. HB0011/HB0031 retain missing top-level action/date fields; existing source qualifications are not inferred away. [Full identities, conversions, text inventory and checks](evidence/PHASE7B1/snapshot-analysis.json).

Artifact refresh-attempt-47968196627 (ID 16126711565) contains 53 changed/new snapshot files plus component reports and attempted-source diagnostics. GitHub records compressed size 2,894,146 bytes and artifact digest 96f1dad1f925bb9ececceeec041cddb079c1ba512327dc26d474f3a72a94521c, expiring March 8, 2027. That digest identifies GitHub's artifact archive; the extracted local files are independently hashed rather than claiming a downloaded ZIP checksum verification.

Preserved locally under the actual repository's test-results/phase7b1-dec07/refresh-attempt/, with full build log and run metadata alongside it. Every byte count/checksum in the [unpublished delta manifest](evidence/PHASE7B1/unpublished-manifest.json) was verified before overlay onto a new detached test-results/phase7b1-replay checkout at the recorded base. Accepted source data remains untouched. The overlay is diagnostic only and never a candidate for direct publication. Off-machine backup remains unresolved.

Six new measures have matching listing/detail status **Bill Numbered but not Distributed**: HB0038, HB0040, HB0042, HB0048, SB0031 and SB0034. The older frozen production-candidate audit correctly rejects this unreviewed status; that guard was not relaxed. A later Cloudflare candidate requires separate source/indexing eligibility review and must not call these records publicly distributed. [Exact status/action/source evidence](evidence/PHASE7B1/new-listing-statuses.json).

## Exact failure diagnosis

The log reports tests/catalog-transport.mjs:9:626, `253939 / 250000`. Offline reconstruction reproduces that exact value. **This is the synthetic 1,000-request growth case, not the real 66-measure initial payload.** Before the assertion, Chromium and WebKit passed real numbered-measure, converted-route and complete Copy/CSV checks.

The existing growth loop replaces both active requests and requestArchive2027 with its synthetic array, even for its first request-count case. Therefore its first row is not the untouched actual catalog. The diagnostics below explicitly report both. No fixture record is legislative acquisition evidence.

The December 2 transport stored repeated strings and object-key layouts once; the subsequent v2 format shortened string references to negative integers. First-seen dictionary order still gave frequent values long numeric references and scattered similar source strings. This correction ranks value strings by usage, then deterministic code-unit lexical order, remapping existing references and schema keys. Negative numeric escape tokens remain untouched. v1 encoder bytes and the v1/v2 decoder remain unchanged. No field is removed and no fetch is deferred.

## Before/after measurements and capacity boundary

Bytes below are the established sum of separately gzipped app.js, styles.css, examples-ui.json and encoded catalog, using Node 22.12.0. This is a reproducible gzip-equivalent guard, not measured HTTP compression or total browser traffic.

| Scenario | Before | After | Unchanged limit |
| --- | ---: | ---: | --- |
| Actual December 6 catalog | 218,869 | 211,656 | Pass |
| Actual December 7 catalog | 223,847 | 216,941 | Pass |
| December 6 synthetic 1,000 requests | 249,779 | 241,305 | Pass |
| December 7 synthetic 1,000 requests | 253,939 | 245,809 | Pass after correction |
| December 7 + synthetic 200 current measures | 233,300 | 226,650 | Pass |
| December 7 + synthetic 500 current measures | 252,308 | 245,588 | Pass after correction |
| December 7 + synthetic 1,016 current measures | 285,159 | 277,820 | **Still fails; architecture review required** |

Actual December 7 raw guarded payload falls from 992,024 to 939,718 bytes; catalog alone from 716,260 to 663,954. Synthetic 1,000-request raw falls from 1,345,814 to 1,200,913. No raw limit changes.

Full-session synthetic measures preserve diverse historical listing/title/source/version-count fields, with explicitly synthetic current identities. They retain the 1,016 historical measures and 258 actual active requests. They are a stress scenario, not a prediction. Both original and corrected transports decode every real and synthetic field identically. [December 6 measurements](evidence/PHASE7B1/payload-dec06.json) · [December 7 measurements](evidence/PHASE7B1/payload-dec07.json).

Reproduce using `node scripts/measure-catalog-growth.mjs DIST REPORT ORIGINAL_ENCODER_MODULE`, with an isolated original encoder from commit 310e616b and the pinned snapshot build. The diagnostic deliberately reports over-budget scenarios rather than hiding them; it does not replace or weaken the existing mandatory budget test.

## Component analysis and loading boundaries

The fixed guarded assets are app.js 58,233 gzip bytes, styles.css 16,979 and example summaries 951 (76,163 total). December 7 original catalog is 147,684 gzip bytes. Measure listings dominate: removing that field in a diagnostic reduces compressed catalog by about 115,695 bytes; request archive and active requests contribute about 6,799 and 4,859 marginal bytes. These are marginal measurements, not additive accounting: shared dictionaries and gzip interact. The active/archive plain representations total about 1.01 MB and preserve different lifecycle evidence.

- **Initial catalog:** complete current/historical listing and request data, including provenance, request histories, sponsors, filtering/search/sort fields. This correction keeps the same complete in-memory catalog.
- **Full readable catalog:** catalog-ui.json is 2,164,949 raw / 179,707 gzip bytes. New clients do not fetch it as an additional export dependency. Legacy v1 remains complete and compatible.
- **Deferred data:** detailed legislative actions/versions, text readers, votes and large source bodies already live in on-demand files. Calendar projection is 73,652 raw / 9,206 gzip; Activity index 102,541 / 6,660 with paged event files; text acquisition manifest 237,764 / 21,360; full archive evidence 8,279,739 / 889,718. These are not all initial dependencies. A Calendar/Activity/detail deep link adds its own route data.
- **Complete exports:** existing catalog Copy/CSV read the full selected in-memory collection, not just 25 visible rows. No new fetch or delayed catalog retrieval is introduced. Activity exports retain their existing paging behavior.
- **Total deployment:** the original reconstructed December 7 paired Main/Review artifact has 19,228 files / 498,728,371 bytes, including source evidence and both environments. This is not initial-page transfer size. HTML, fonts, images and route-dependent requests are outside the historical four-component guard and must not be described as zero cost.

Fresh local Chromium/WebKit cold-route captures agree: bills/archive 942,998 raw / 218,468 gzip-equivalent bytes including HTML; Calendar 1,016,650 / 227,674; Activity 1,142,907 / 236,572. No separate font resource was requested in these captures. These are response bodies and offline gzip equivalents, excluding protocol overhead, not a claim of production HTTP compression. [Full initial/route request inventory](evidence/PHASE7B1/browser-network-components.json).

The accepted-data build comparison proves only data/catalog-index-v2.json changed; every other Main asset, including application, styles and legacy v1 catalog, is byte-identical. [Build equivalence](evidence/PHASE7B1/build-equivalence.json).

## Validation and remaining findings

Existing accepted-data and replay builds and unchanged transport/malformed-input/budget tests pass. New generic tests cover deterministic output, Unicode/prototype fields, escaped negative numbers, input immutability and unchanged legacy encoding. Accepted-data Chromium/WebKit checks pass for 1,000 requests, complete Copy/CSV, exact search, bookmarks, conversion routes, on-demand readers/votes, mobile layout and axe.

New browser coverage models 1,016 current bills across both chambers (508 each), 999 active requests and 1,016 historical measures. Both engines verify complete Copy/CSV and exact search using one catalog fetch across navigation; no hidden full-catalog export download. This functional pass is explicitly not a full-session payload-budget pass.

An initial synthetic fixture with an unpadded SB1016 exposed existing number-search normalization that removes an internal zero. The failure is retained locally; the realistic chamber-balanced fixture passes, and the application was not changed to hide the finding. This requires separate reviewed scope before claiming arbitrary four-digit-number search acceptance. Existing Calendar zoom intermittency also remains unresolved.

The first complete unpublished-replay run passed through Activity and then stopped at tests/usability.mjs:12: its copy helper inspected menu existence before the asynchronous catalog arrived, then tried to click the hidden child of an unopened menu. A controlled 250 ms catalog delay reproduces this with both original and corrected encoders in Chromium and WebKit; the application copy fallback succeeds after explicit readiness. The helper now waits for the visible copy control before menu inspection. This directly addresses transport/export test readiness, without changing application behavior or any assertion. A new gated v1/v2 regression checks all request links. The original failure and controlled negative results remain preserved. [Diagnosis](evidence/PHASE7B1/copy-readiness-diagnostic.json).

The complete mandatory suite is being revalidated after that bounded test-helper correction against the unpublished replay, and the PR runs normal full provenance/build/browser/accessibility CI on accepted data. Exact outcomes and commit identities are maintained in the PR validation receipt; a PR pass does not establish scheduled recovery or Cloudflare acceptance. No assertion was relaxed. Physical-device/assistive-technology acceptance remains separate.

## Architecture alternatives requiring owner review

1. **Keep this compatible interim correction:** repairs the reproduced guard failure with no loader or UI change. Limited headroom; not a full-session solution.
2. **Recommended next architecture:** session-scoped listing catalogs with a small bootstrap and explicit asynchronous catalog readiness. Load the current session first; retrieve the historical session for archive/cross-session work, and retain detailed histories/source bodies in their existing on-demand records. Keep complete searchable/filterable/exportable projections and a shared cached readiness promise. Review directory counts, bookmarked records, cross-session links, error/retry handling and offline/version compatibility before implementation. Measure total cold/warm navigation and complete-export costs, not just the first request, with unchanged 250,000-byte initial budget.
3. **Further whole-catalog encoding/deduplication:** may delay the boundary but cannot promise bounded startup as unique title/history/source data grows. A new wire version would require old-client compatibility and additional decoder safeguards. No such change is included.

No budget increase is recommended. The owner requested a stop before substantive architecture expansion; this PR stops at that boundary.

## Preservation and recovery procedure

The Phase 7B review commit 3aaf720 and its immutable candidate remain preserved locally. Candidate content hash remains **70b6aa605be561f858cf1cd8d180bf35db30c93bfe53c02352bed486465b9c56**. Current approved production and Party/header recovery packages also passed complete checksum verification without changes. [Preservation receipt](evidence/PHASE7B1/preservation.json). Existing handoffs and worktrees are retained; two new isolated diagnostic/correction worktrees are added. No approved package is rebuilt from moving Main.

After owner review and separately authorized merge, verify exact-merge CI and paired Main/Review publication. Then observe a subsequent **genuine schedule**, recording acquisition, source validation, full tests, tested snapshot commit and publication separately. Do not dispatch a refresh or replay the failed snapshot into Main to manufacture recovery evidence. If the next real data exceeds the guard or exposes another assertion, preserve the evidence and keep publication blocked.

Only after an accepted genuine snapshot and review of the full-session capacity plan should a separately authorized Cloudflare assignment prepare a new immutable candidate from approved production. Preserve the completed Phase 7B candidate and both recovery packages; pin new source identities, repeat candidate-specific acceptance, and obtain exact-hash deployment authorization. PR approval does not approve production publication.
