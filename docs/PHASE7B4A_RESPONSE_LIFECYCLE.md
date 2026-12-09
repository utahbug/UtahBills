# Phase 7B.4A — scheduled response-collection lifecycle correction

December 8, 2026. This is a test-only correction for genuine scheduled run [48188156370](https://github.com/utahbug/UtahBills/actions/runs/48188156370), based on accepted Main `714f91ac3e8d289cd11edebc177a9609520e057a`. PR #57 integration and merge-triggered Main/Review publication succeeded in Phase 7B.4. The subsequent genuine schedule failed and published no acquired snapshot.

## Failed run and preservation

Acquisition, independent request observations, source validation and build succeeded. The functional suite failed at `tests/session-bookmarks.mjs:13:144` with `response.body: Target page, context or browser has been closed`. Accepted-snapshot preservation/commit and GitHub publication were skipped. No acquisition was manually triggered and no unpublished data was promoted.

The complete run log, job metadata, original artifact ZIP (artifact 16231325027), extracted refresh reports and unpublished snapshot are retained under `C:/Users/kenro/Documents/UtahBills/test-results/phase7b4a-dec08/`. Every one of the 79 snapshot files was checked against its manifest size/SHA-256 and overlaid only in a new isolated replay checkout. Existing Phase 7B.4 local documentation was copied to a hashed checkpoint; its original checkout remains unchanged. All 46 linked Phase 7B.3/7B.4 receipt files were rehashed. Full verification of all 29346 immutable production/rollback/Phase 7B candidate files passed with unchanged package identities.

## Actual source qualification

The acquired snapshot independently reconstructs **91 numbered measures (85 bills, 6 resolutions), 241 active requests, 75 conversions, 105 Calendar events and 29 verified 2027 text documents**. All 91 official metadata hashes/session/number identities match the saved official index. All 241 request statuses reconciled, with zero withheld. The 316-record request archive retains all 315 accepted-snapshot identities, and active/converted identity sets are disjoint.

Bounded text acquisition remains partial: 29 verified, 3 rejected and 59 deferred in the current ledger. A successful acquisition step does not establish universal text availability. Current last-action fields versus exact `Numbered Bill Publicly Distributed` history entries conflict for 20 records, including all six previously recorded conflicts. Preserve these source qualifications; numbering does not establish production/index eligibility. The complete per-record evidence is in `snapshot-qualification.json`. No source qualification, frozen production safeguard or eligibility rule changed.

## Demonstrated defect and correction

The old collectors append asynchronous `response.body()` promises to mutable arrays, take `Promise.all(array)` snapshots while response listeners remain attached, and close pages/browsers in `finally`. A snapshot does not own promises appended afterward. A body rejection can also occur before any await attaches a rejection handler, masking an original test failure during browser teardown. The CI stack establishes the body-read failure site; it does not identify the exact late response URL or prove that no earlier assertion was masked.

`tests/fixtures/response-collector.mjs` gives these body reads an explicit lifecycle:

- Attach a rejection handler immediately. Retain errors as results and rethrow them at checkpoints; never substitute empty bodies or filter failures out.
- After network idle, drain until all responses registered during the drain have settled.
- At final collection, detach the listener and drain captured body reads before page/browser closure. Finalization is idempotent for callers that explicitly close a completed page.
- On assertion failure, settle every registered collector before closing the browser. Preserve original assertion, idle/body-read and close failures together instead of masking one with another.

The existing `snapshot` versus final cumulative measurements remain distinct. Raw/gzip accounting and all initial/legacy limits are unchanged. Expected HTTP 503 fixtures in Activity remain expected application-failure tests; body-read failures are never silently ignored.

## Comparable collector audit

Five asynchronous body-collector sites across three files had the same ownership pattern and now share the lifecycle helper:

| File | Sites | Existing assertions retained exactly |
| --- | ---: | ---: |
| tests/session-bookmarks.mjs | Saved-session growth metrics | 12 |
| tests/session-loading-browser.mjs | Cumulative session flow and cold-current flow | 22 |
| tests/activity-session-loading.mjs | Activity flow and Calendar startup | 9 |

The separate startup-budget collector already handles rejections immediately and detaches before awaiting collected bodies; its HTTP/request-error checks remain unchanged. The response listeners in phase7c and review-typography are synchronous status checks with no body promises. A repository-wide response/body search found no other comparable body collectors.

## Regression and validation contract

The new deterministic `tests/response-collector.mjs` covers responses arriving during a pending snapshot, delayed reads after an initial snapshot, rejection before a checkpoint without an unhandled rejection, preservation of simultaneous original/idle/body failures, listener detachment and repeated finalization after page closure. All 101 original mandatory commands remain in their original order; this regression adds one command (102 total). Dependencies and workflows are unchanged.

Focused accepted and unpublished checks precede final complete validation: collector regression, session bookmarks, session loading, Activity/Calendar loading and negative payload enforcement, including both Chromium and WebKit where applicable. The first unpublished focused attempt passed the bookmark assertions but could not write its report because the fresh standalone replay lacked `test-results/`; that setup diagnostic is retained, the ignored directory was created and focused checks resumed under a new receipt label. No application correction or assertion relaxation was made for that setup issue.

At the final review head require exact-head accepted-data PR CI and a complete uninterrupted unpublished replay: all source checks, build, combined Main/Review artifact and typography checks, and the entire 102-command suite. Final outcomes and exact identities belong on the PR and in the ignored final receipt, avoiding a prose-only commit that invalidates head evidence. A passing replay is not genuine scheduled recovery.

## Review gate and unresolved qualifications

Do not merge this correction, acquire data to manufacture recovery evidence, manually promote the December 8 (or December 7) snapshot, prepare a new production candidate or deploy Cloudflare. Main/Review remain on accepted data until a separately authorized integration and successful publication. Production, rollback and candidate packages are unchanged.

Retain Calendar/native WebKit navigation intermittency, limited payload headroom, finite legacy capacity monitoring, source distribution conflicts, other data-dependent assumptions, physical-device/assistive-technology acceptance and off-machine backup requirements. This fix does not establish their resolution. Stop at the unmerged PR review gate.
