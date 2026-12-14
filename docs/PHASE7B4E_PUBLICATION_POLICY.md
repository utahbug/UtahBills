# Phase 7B.4E — publication performance policy

Recorded December 13, 2026 Mountain Time. Owner authorized this bounded correction after investigation; merge, snapshot promotion, candidate preparation and Cloudflare deployment remain unauthorized. Main baseline is `a41af9462d93b4c752f44f6e7c40447aa7ce0ffd` (PR #58 integrated). Prior dated handoff entries remain historical evidence.

## Acceptance contract

Previously, actual and synthetic startup payloads both blocked publication at the same limits. Actual required startup still must be strictly below **250,000 compressed-equivalent bytes and 2,300,000 raw bytes**. Every required HTML, runtime, style, bootstrap, selected session and Review resource remains counted. Synthetic fixtures and numerical targets are unchanged: equality/excess now emits an Actions warning with route/scenario, measured bytes, limits, signed headroom and `reviewRequired: true`. This is a capacity-review escalation, not a functional waiver. No automatic limit increase is permitted. Retain the warnings and measurements with each validation; prioritize bounded lossless work before actual headroom is exhausted.

Every functional, accessibility, completeness, source, reconstruction, corruption, failed-request and response-body assertion remains blocking, including synthetic cases. Legacy plain/v1/v2 limits, 80% monitoring warnings, equality/excess rejection, hashes and compatibility are unchanged. Legacy clients retain the full catalog and its larger transfer/parsing costs. Frozen Cloudflare checks are untouched.

## Exact change inventory

- `tests/fixtures/payload-budget.mjs`: add explicit synthetic capacity reporting; leave actual enforcement and response collection intact.
- `tests/catalog-transport.mjs`: synthetic request-growth startup checks warn; add an explicit actual-entry preflight. All legacy format checks remain blocking.
- `tests/catalog-sessions.mjs`: only synthetic current, historical and saved-label startup sizes warn; actual sizes and exact reconstruction/recovery remain blocking.
- `tests/session-bookmarks.mjs`: only synthetic combined saved-label size warns; all bookmark/navigation/lifecycle assertions remain.
- `tests/activity-session-loading.mjs`: synthetic Activity/Calendar sizes warn; actual sizes, failed-load protection and complete exports remain blocking.
- `tests/session-route-budgets.mjs`: dispatch actual versus synthetic payload policy after actual browser-resource accounting; record structured capacity evidence. Every route/readiness/resource/error assertion remains.
- `tests/publication-budget-negative.mjs`: retain actual/legacy boundary and real-browser inflated-resource rejection; add synthetic boundary/warning/invalid-measurement coverage. Mandatory command count remains **102**.

Additional necessary validation correction: `tests/catalog_data.py` adds preserved per-bill records to the disappearing-request test's mocked URL map. Accepted CI 49185238159 and Linux replay 49185321657 failed before build when the seven-day cache-expiry path requested HB0011/HB0035, absent from that mock. The same failure reproduced locally on unpublished data. The two-line fixture change retains checksum validation, disappearance rejection and byte-for-byte manifest preservation; it changes no acquisition logic, source qualification or assertion. Both failed runs and their complete artifacts/logs are preserved. This is the only scope expansion beyond the seven policy-test files.

No application, data, workflow, dependency, architecture or production-configuration changes are included. The optional isolated Linux harness is kept on its own validation branch and must never be merged.

## Preserved genuine schedule and source qualifications

Latest checked genuine schedule [49067078915](https://github.com/utahbug/UtahBills/actions/runs/49067078915) acquired and preserved data, passed source validation/build, then failed the old synthetic startup assertion: Chromium, Review, `bills/2027`, **257,542 / 250,000** bytes. Snapshot commit and publication were skipped. Offline validation is not scheduled recovery.

Artifact `16656174096`, SHA-256 `da0c0858512e1e20ad2c622888c13f2d8f18e90a55cd875a3e80dcd217af915c`, and complete raw run logs are retained. All **162 snapshot files** match manifest byte counts and hashes. Manifest SHA-256: `210187b3f4d39782977eec2bfa906748f07dfd034ecc9eedeebb0f491616da0d`. Isolated replay only; accepted datasets are unchanged.

Verified unpublished counts: **170 numbered measures / 226 active requests / 92 conversions / 106 Calendar events / 29 available verified text documents**. Request reconciliation is 226/226 with none withheld. There are **57 distribution-status conflicts**, including all previous 29 and the earlier 20. Preserve both listing and action-history evidence; do not change source qualifications or production eligibility. Roster/committee uncertainties and incomplete text/vote coverage remain.

The apparent 29-to-19 text decline is a status-versus-availability distinction: all previous 29 active verified documents retain the same version and content hash. Nineteen have per-run status `verified`; ten have `deferred`, reason `Per-run acquisition budget reached`, with retained verified availability and no last error. The per-run report is 19 verified / 148 deferred / 3 rejected / zero failed or not-retrieved. Do not describe the ten deferred rechecks as freshly revalidated. No retrieval redesign is needed for this finding.

## Focused measurements and validation gates

Six focused suites passed against the preserved latest data. Chromium and WebKit, 14 routes, both surfaces, actual and combined growth: **112 cases**. The combined fixture retains 1,016 current measures, 1,000 requests and four accumulated historical sessions.

| Dataset/surface | Maximum compressed-equivalent | Headroom to 250,000 | Maximum raw | Headroom to 2,300,000 |
| --- | ---: | ---: | ---: | ---: |
| Actual Main | 224,790 | 25,210 | 1,106,369 | 1,193,631 |
| Actual Review | 239,212 | 10,788 | 1,159,237 | 1,140,763 |
| Synthetic Main | 245,302 | 4,698 | 1,107,806 | 1,192,194 |
| Synthetic Review | 259,724 | -9,724 | 1,160,674 | 1,139,326 |

Actual worst route: historical legislator `legislator/ABBOTN/2026`. Synthetic compressed worst: `bill/2027/HB0011`. Sixteen synthetic Review cases warn; no actual case exceeds either target. Signed headroom is distance to the limit; equality still fails actual acceptance. Local build/platform compression differs slightly from the scheduled first-failure measurement; neither is substituted for the other.

Negative tests exercised strict equality/excess for actual and legacy limits and six real-browser oversized required-resource cases. Synthetic warning boundaries and invalid measurements are covered. The initial new signed-zero expectation failure and subsequent missing diagnostic-output-directory failure are preserved; the completed focused receipt is separate. Final acceptance requires exact-head accepted-data CI and one complete uninterrupted Linux unpublished replay, including source checks, build, artifact, typography and all 102 mandatory commands. Results belong in the PR checks and retained final receipt; focused fragments never establish full acceptance.

Evidence: `C:/Users/kenro/Documents/UtahBills/test-results/phase7b4e-dec13/` (original artifacts/logs, integrity ledger, source/conflict ledger, text comparison, focused logs and per-resource measurements). Prior worktrees, handoffs, failures, validation receipts and immutable production/rollback/candidate packages are preserved. Local-only prior documentation additions remain in the Main worktree.

## Shortest bounded path toward Phase 7C

After complete validation and owner review, authorize one normal merge of this correction and verify Main/Review publication. Then use a genuinely accepted, validated snapshot for a separately authorized Cloudflare candidate/runtime migration and independent package/source/indexing/rollback review. Never manually promote this unpublished replay or treat merge CI as genuine scheduled recovery. Deployment requires its own authorization.

Small lossless opportunities remain CSS minification (current build uses whitespace-only CSS minification) and repeated session/request serialization metadata, but savings are unmeasured and no optimization is needed for this policy change. Do not pursue a loader redesign. Current Review headroom is limited; capacity monitoring remains mandatory.

TEST-001/RELEASE-002 scheduled recovery remains pending; TEST-002 capacity, unresolved Windows/WebKit navigation and separate Calendar intermittency, legacy monitoring, data-dependent assumptions, physical-device acceptance and off-machine backup remain open. Existing news/editorial restrictions, independent ChatGPT Daily News Watch and all other backlog assignments remain unchanged. Last verified hosted counts remain Main/Review 46/275/40/105/20 and Cloudflare 35/286/29/105/10; this assignment does not republish either.
