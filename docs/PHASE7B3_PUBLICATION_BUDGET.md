# Phase 7B.3 — publication budget contract migration

## Authorization and preserved checkpoints

On December 8, 2026 the owner accepted Phase 7B.2 technical validation and authorized migration to required entry-route resource accounting. PR #57 continues from `19d519b25eac0a79238c78619f1d84d79ef0db6c`, retained by `codex/phase7b2-verified-19d519b`. PR #56 remains at `f18d8a4431bb1eaa8f559613de00141b6a271684`, is an ancestor of PR #57, and retains its original worktree/recovery branch. Phase 7B.2 accepted CI 48137014233 and the complete unpublished local replay passed at 19d519b; both full receipts and every earlier failed/interrupted receipt remain unchanged. Their hashes were reverified before work.

The implementation remains in the registered phase7b2 worktree; a new phase7b3-replay worktree preserves the completed earlier replay. Its 53-file December 7 overlay is copied only from the retained acquisition manifest and hash-verified. Root handoffs, research, worktrees, production, rollback and existing Phase7B candidate remain preserved. Every one of the 29,346 immutable package files passed verification again. This task changes tests and documentation, not runtime, datasets, workflows, dependencies or frozen production safeguards.

## Previous and revised contract

Previously catalog-transport and foundation summed app.js, styles.css, examples-ui.json and the complete legacy v2 catalog, even though the session runtime did not fetch that catalog. HTML was absent from that old formula. This rejected representative future catalogs solely because optional accumulated history exceeded an initial-download budget. quality-audit also reported the plain whole-catalog formula as initial payload, without enforcing a size assertion.

The approved initial contract measures the applicable cold entry route: HTML, runtime, styles, examples, bootstrap, selected complete session/request resources and every other fetched response, including applicable Review assets and route-specific details. Limits remain strictly **raw <2,300,000 bytes and gzip-equivalent <250,000 bytes**. Gzip-equivalent means the sum of independently gzipped complete response bodies using Node defaults; it is not a claim about hosted transfer compression, network headers, bandwidth or physical-device latency. Multi-operation cumulative downloads remain separately reported. No legacy catalog, field, historical record or required startup response is removed to meet a limit.

A shared test collector attaches before navigation, waits for network idle after route readiness, awaits every body, rejects failed HTTP requests/body reads, and checks that HTML, runtime, styles, examples, bootstrap and applicable Review resources were counted. It does not filter responses by size, extension or origin. Existing selected-session, checksum, lazy detail, complete search/export and source identity assertions remain in their original tests. Cold historical and Main/Review coverage remains mandatory.

## Exact assertion changes

- `tests/catalog-transport.mjs`: retain plain/v1/v2 exact reconstruction and all malformed-input/source/history checks. Replace the two old full-v2 startup assertions in request-growth cases with the same strict limits on HTML/shared resources/bootstrap/current-session/request resources. This static current-entry preflight supplements, and does not replace, actual browser accounting. Add actual and representative 500-current/one-history and 1016-current/four-history complete legacy measurements and exact reconstruction for all three formats.
- `tests/foundation.mjs`: replace the static four-file whole-catalog raw/gzip assertion with captured responses for the initial bills entry, before the subsequent archive-navigation operation. Retain archive navigation, exact selected-session request, no legacy/unpacked startup download, search responsiveness, source detail/history, on-demand readers, verification report, reflow and accessibility assertions. Cold archive budgets are separately mandatory in the route matrix; cumulative navigation is not mislabeled as one cold entry.
- `tests/quality-audit.mjs`: replace the obsolete plain-catalog initial metric with actual captured initial responses and enforce both limits. Preserve all existing functional/provenance/accessibility checks and diagnostic timings.
- `tests/session-route-budgets.mjs`: use the same strict collector/limit assertions and explicitly require shared/Review assets. Retain all 14 entry routes, both engines, Main/Review and actual/combined scenarios: 112 cases per dataset. No route is removed.
- `tests/publication-budget-negative.mjs`: add mandatory actual-browser negative enforcement and strict boundary checks. Existing 100 test commands remain; this makes 101.
- `tests/fixtures/payload-budget.mjs` and `legacy-budget.mjs`: shared test-only measurement/assertion helpers. No application loading contract or implementation is redesigned.

Repository-wide audit found no other mandatory session-publication assertion using the whole legacy catalog as initial payload. `scripts/measure-catalog-growth.mjs` remains an explicitly historical/offline whole-catalog comparison, not a publication gate. The separate `tests/production-data-browser.mjs` intentionally retains its frozen full-catalog budget and runtime expectations until separately authorized Cloudflare runtime migration. Production adapters, source/indexing audits and package checks are unchanged.

## Separate legacy compatibility and capacity safeguards

Complete plain, v1 and v2 files remain published and exactly reconstruct the original data. Actual serialized bytes and synthetic complete records are checked, including every history/identity/provenance field. Existing malformed/corrupt transport and session checksum/retry safeguards remain mandatory.

Optional legacy downloads have a separate finite per-resource envelope, rather than the session initial limit:

| Format | Raw ceiling, strict less-than | Gzip-equivalent ceiling, strict less-than |
| --- | ---: | ---: |
| Plain | 20,000,000 | 2,000,000 |
| v1 | 6,000,000 | 1,000,000 |
| v2 | 4,000,000 | 1,000,000 |

These are explicit legacy capacity limits, not raised initial limits. They are approximately twice the accepted representative four-history maxima, rounded upward: plain 8,482,612 raw /704,886 gzip; v1 2,681,034 /376,537; v2 1,768,095 /341,300. Every run reports exact size, SHA-256, utilization and a warning at 80% of either envelope. Equality/excess blocks with an explicit capacity-review message. The finite envelopes prevent silent unlimited resource growth; they must be reviewed rather than automatically increased. Legacy bytes exceeding 250,000 in aggregate no longer fail the session-entry test merely for existing.

Legacy clients still download/decode the complete accumulated catalog and can incur substantially more transfer, memory and parsing cost than the session runtime. Preserving wire compatibility does not promise the new entry-route performance for an old client. Full-session cumulative browsing can also exceed a cold-entry budget, and per-part dictionaries can increase cumulative bytes; retain those measurements. Production package/platform size safeguards remain independent and frozen.

## Positive and negative evidence

Retain actual accepted December 6 and unpublished December 7 data, empty sessions, 500/1016 current measures, approximately 1000 request identities, complete 1016-record historical sessions and four accumulated histories. Existing exact reconstruction, warm reuse, cold navigation, search and complete exports remain required. The worst Phase 7B.2 unpublished Review route had only 4323 gzip bytes of headroom; runtime/assets are unchanged by this migration. Final measured values and environments are recorded in the PR and final ignored receipt.

Negative tests append deterministic, nonfunctional CSS comments to resources the browser actually requires: Main stylesheet raw overrun with compressed size still below its limit; Main stylesheet compressed overrun with raw size below its limit; and Review-only typography compressed overrun. Both engines must fetch and measure the inflated resource, render the expected route without page errors, and fail the correct budget assertion. Boundary tests reject equality and excess for both initial limits and every finite legacy envelope, while accepting one byte below. These are test fixtures, not deployed assets. The initial focused negative attempt exposed a measurement-object property-access typo; its failed receipts are retained and the typo was corrected before any final complete run.

Focused checks precede the final commit. At the final review head require accepted-data exact-head GitHub CI plus an uninterrupted complete local unpublished replay: 13 source checks, build, Main/Review artifact/typography and all 101 test commands. No exploratory run is called a full pass; no partial runs are stitched together. Final outcomes live on PR #57 and in root test-results/phase7b3-dec08, avoiding a prose-only commit that would invalidate exact-head evidence.

## Review and eventual recovery procedure

Recommend one integration path: after explicit authorization and complete exact-head review, integrate PR #57 once, including its PR #56 ancestor work. Do not independently merge PR #56 afterward. Only with separate authorization should the superseded PR be closed; neither PR is merged, closed or deleted here. Check that remote Main has not advanced incompatibly and that the approved head remains unchanged before any later integration.

Then verify Main CI and observe a genuine scheduled acquisition. Record acquisition, source validation, snapshot retention, complete validation, accepted snapshot commit and GitHub publication separately. Do not manually promote the preserved December 7 snapshot or trigger acquisition to manufacture recovery. A successful offline replay is not genuine scheduled recovery. Cloudflare runtime migration, source/index eligibility, refreshed candidate preparation and deployment all require separate authorization.

Limited headroom, Calendar/native WebKit navigation intermittency, six conflicting distribution-status records, remaining data-dependent test assumptions, physical-device/assistive-technology acceptance and off-machine backup remain unresolved. None is waived or expanded here. Stop at the Phase 7B.3 review gate.
