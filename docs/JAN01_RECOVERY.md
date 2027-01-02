# January 1 scheduled recovery

[PR 68](https://github.com/utahbug/UtahBills/pull/68) had passed run 334 before scheduled run 335 advanced Main to 099b24a12902414b715410c9aa66d068b1b29303. Merge cd95731 takes the accepted December 31 versions of all six conflicting files and retains the additional December 30 evidence. Commit 190bfbc contains exactly seven acquired files. The generated verification report is separate.

## Evidence

[Run 336](https://github.com/utahbug/UtahBills/actions/runs/53191114466) artifact 18421378507, 2,573,554 bytes, SHA-256 `930d28f12e2bbf9e6cfc11ad73feb5312fdae654d476f3b1403ed11d1218cea8`. Keep the original ZIP, acquisition reports, first attempt and logs in Recovery323/attempt336 outside the site. Checked base, lengths and SHA-256 against staged Git blobs. Offline replay does not advance acquisition dates.

Catalog checked January 1 at 19:55:48 UTC. 242 measures, 219 verified requests of 220, 113 conversions, 245 calendar events. Text coverage includes 176 verified and 66 deferred. The vote archive retrieved 5,672 of 5,672 sources. The separate verification report preserves five missing detail entries.

JRVDFXPOCA has “Fireworks Amendments” on the file list and “Fire and Fireworks Amendments” on the status listing. Both attempts disagreed. Preserve the December 31 verified history as stale, exclude it from current verification and retry at the next normal check. Neither feed establishes an agreed change.

## Independent validation

The prior unchanged-index test invoked the single attempt that must raise on conflicting titles. It also reused stored metadata unavailable from a new HTTP acquisition. The corrected test checks the exact feed calls, retry evidence, unchanged record cache, publication coverage, current requests and full archive using isolated reports. The production reconciliation policy is unchanged.

The read-only validate_data job checks provenance, votes, raw evidence and regression suites. Its 14-day delta requires the immutable base commit. A clean verify_snapshot job checks the digest, base, run, event, source attempt, paths and file bytes, then independently derives current and archived relationships. It emits a replay receipt with component outcomes, partial coverage and conversion count. Preserve the matching source-tested-data and snapshot-receipt artifacts together. A PR with no acquisition can validate its committed snapshot but cannot establish a fresh daily run. A failed or skipped acquisition must never count as a healthy refresh.

Pages regenerates its browser fixture, builds and runs all existing Main and Review gates before snapshot push and deployment. A browser failure leaves the replay receipt available. This change grants no production permissions. The original 336 artifact replayed successfully against 099b24a in a disposable checkout with all seven files and 113 conversions.

## Shortest path to unattended delivery

1. Validate the merged workflow through a genuine scheduled acquisition. Keep the existing schedule. Verify component health and actual timestamps independently of the overall Pages conclusion.
2. Build a dry-run consumer from a pinned approved Cloudflare application and locked production tooling. Authenticate the originating repository, protected Main workflow revision, run, attempt and artifact digest. Enforce a data allowlist, schema compatibility, monotonic freshness, accepted partial-coverage policy and rollback history. Reject stale, failed and ambiguous inputs. Persist the accepted data baseline separately so a Pages failure cannot lose the next acquisition's history.
3. Rebuild all dependent assets and cache identities. Preserve editorial exclusions and validate provenance, accessibility, mobile and returning-user updates, payload budgets, deployed identity and rollback. Exercise a Review failure, repeated delivery, stale evidence and rollback in isolation. Require owner approval before enabling the production writer. Give only that writer Utah Bills deployment access.
4. For timing reliability adapt the [National Bill Tracker dispatch workflow](https://github.com/utahbug/NationalBillTracker/blob/main/.github/workflows/nbt-dispatch.yml) and [monitor design](https://github.com/utahbug/NationalBillTracker/blob/main/phase4kr7/MONITORING-DESIGN.md). Use separate Utah Bills Workers, GitHub App installation, credentials and durable slot ledger. Restrict dispatch to a dedicated actor, Main and a bounded slot. Reserve once, reconcile timeouts before retrying and serialize updates. Use an independent read-only monitor for expected slots, queue delay, receipt, publication, served freshness and monitor heartbeat. Distinguish inaccessible evidence from missed work. If replacing cron, cut over once without overlapping schedules.

The reference dispatch target exists. December 30 through January 1 workflow_dispatch runs reached GitHub and failed downstream. The design document alone does not establish live watchdog health. No National Bill Tracker resources were changed.

## Local browser follow-up

During the combined run, WebKit returned empty initial font metrics on Recent while the previous range could still be visible. The Review test now waits for the selected thirty-day result count and requires nonempty metrics before comparing link states. Both calendar suites passed on Chromium and WebKit, including enlarged text, touch, focus, themes and accessibility. Request coverage, activity, supplemental observations and combined artifact checks passed. All 56 actual cold starts passed with a maximum of 242,170 compressed bytes. Synthetic growth warnings remain. No production application code changed.
