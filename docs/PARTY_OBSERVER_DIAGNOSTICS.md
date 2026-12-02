# Party release: consolidated observer and interaction diagnostics

December 1, 2026. Diagnostic work only; no release approval, new candidate, CI or upload. Existing Party navigation/zoom corrections remain intact. No application assets or original release assertions were modified.

## Confirmed cause and baseline comparison

The approved November 9 production baseline and Party candidate both reproduce `ResizeObserver loop completed with undelivered notifications.` in WebKit 1280x900 at 2x CSS zoom, in Light and Dark. Identical paired scenarios ran with and without passive tracing. All eight control/comparison cases reported the same error at the zoom stage, establishing that it predates Party and is not introduced by tracing. The baseline has no Party feature.

The responsible callback is `measure()` in `production-ui/content.js`, registered on `.header-inner` at line39 (minified `l` in approved `assets/accepted-ui.js`). At zoom, the observed element measures width640/height77. The callback synchronously adds `review-hide-tagline`; production CSS `production-ui/styles.css:61` sets the tagline to display:none. The observed element immediately shrinks to height57 inside the callback. That size-changing write during observer delivery leaves notifications undelivered in the current cycle. Subsequent callbacks settle; this is not evidence of an endless visible oscillation.

Traces also cover the banner-height observer, shared header/navigation observer and queued phone-navigation observer. The shared `ui.js` header callback kept the observed header at height58 in these traces. Do not attribute the error to it merely because it uses ResizeObserver. Both packages have byte-identical app.js, styles.css, accepted-ui.js and accepted-ui.css. The accepted-ui.js hash is `86721f65b8ec7a5d9453393f919bf9cc3a7f5b77060e30b8f15f4b89b50b9b08`.

A disposable-browser causal experiment deferred only the tagline observer callback through one coalesced requestAnimationFrame. The identical baseline and candidate scenarios then reported no errors. This changed callback scheduling in those diagnostic pages only; no production/candidate bytes or errors were suppressed. It supports a proposed fix, not production readiness.

## Consolidated findings

| Diagnostic | Outcome |
| --- | --- |
| All original candidate assertions, 2 engines x4 viewports x2 themes | 16 cases completed; only WebKit desktop Light/Dark zero-page-error assertions failed |
| Normal, 200% text and 2x zoom geometry; 320x720 and WebKit390x844 regressions | No assertion failures |
| Existing WCAG/axe, 44px target, Escape/focus, search/sort/profile and historical separation assertions | No assertion failures |
| Exact100 affiliations/four Unavailable; off by default; preferences and Restore defaults | No assertion failures |
| Chromium and WebKit Copy/CSV unchanged, unavailable source response | No assertion failures |
| Additional actual Tab to Restore defaults, visible focused control, Escape focus restoration, outside tap/click | All48 engine/viewport/theme/mode combinations passed; desktop WebKit observer error still recorded |

The separate diagnostic runner executes every original assertion but collects failures rather than approving a release. It never writes a successful candidate verification receipt. The actual release test remains unchanged and still rejects these errors. Diagnostic completion is not approval; the full required CI suite was not run.

Initial additional probes used immediate direct focus or Tab before native popover opening/placement settled. These produced clipping/unreachable-focus observations. A second diagnostic using actual Tab after the opening transition completed passed all48 cases, including landscape enlarged text/zoom and narrow WebKit zoom. The initial raw observations are retained for transparency and are classified as setup-timing observations, not independently confirmed application defects. Physical iPhone/Safari/VoiceOver acceptance is not newly established by desktop emulation.

## Scope boundary and required authorization

The verified fix changes shared approved production behavior, outside the Party-only overlay. Stop here per the owner's instruction. Proposed separate scope: defer/coalesce only the production tagline ResizeObserver's measure callback into requestAnimationFrame, retaining resize/font initialization, tagline thresholds and all visual behavior. Do not suppress errors, alter the shared ui.js callback without separate evidence, or copy other Review code. Review already contains a deferred callback, but wholesale promotion is not authorized.

After authorization, implement the smallest source change, add baseline/Party regression coverage of this callback transition, verify no layout/typography change, and run the entire browser/accessibility and required exact-commit CI/Pages gates. A newly authorized change inventory must explicitly permit the updated accepted-ui asset; the current Party-only builder correctly disallows it. Only then build/approve a fresh immutable package and consider deployment. No waiver or blanket expansion of scope is requested.

## Preserved releases and reproducibility

Baseline SHA-256 `a496d85fd5635a3bfa868ca9c8023123e77bb5ad54a551de5980a95db5a28bf4`; runtime `41e6c63e8d2d328178aa50df645557be7e99add1`; deployment `e89d8426-df1e-422a-9ae7-890570279788`. Candidate remains unapproved: `6e32beefcd07b3f1f2b4341790b37bbf42047f41`, SHA-256 `01865de27f238fdba2cb10dc67feaefcb05897aa7f9aec5ba0021766fcc99929`. Rollback deployment `9cd53e01-15f6-43b1-8185-b48f9522348a`, SHA-256 `285232f20c53011cc0255b50021300c091da28aec9db79641778c985cad5d504`. All three packages were checksum-reverified; live metadata remains approved41e6c63 without Party. All100/four evidence, source data, indexing, canonical URLs and other excluded experiments are unchanged.

Run diagnostics sequentially using the single4173 local server: `node tests/party-release-diagnostics.mjs release-candidates/party-only-zoom-dec01`; `node tests/party-observer-comparison.mjs` (also `--dark`, and diagnostic-only `--defer-tagline`); `node tests/party-interaction-diagnostics.mjs`. No acquisition, workflow or deployment is initiated by them. [Structured receipt and raw traces](evidence/PARTY_OBSERVER_DIAGNOSTICS/receipt.json). Existing before/after zoom screenshots remain in the [release report](PARTY_PRODUCTION_RELEASE.md).
