# December 6 scheduled Activity assertion reconciliation

## December 7 Phase 7A — verified scheduled recovery

This update supersedes the earlier “no subsequent genuine schedule” statements below. Those statements accurately record their earlier observation window and are retained as historical evidence, not current conditions. The December 5 failed delta was not manually promoted.

[Run 47698654728](https://github.com/utahbug/UtahBills/actions/runs/47698654728) is event=schedule, created December 6 at 20:36:09 UTC (13:36:09 Mountain), starting on fd15c188dce9fafe9d275238d64343949342c581. December 7 Phase 7A API verification found no newer genuine scheduled run.

| Stage | Verified outcome |
| --- | --- |
| Acquisition | Calendar, 2027 catalog/requests, independent observations, bounded 2027 text and official vote-record refresh steps all succeeded. Partial text coverage remains qualified: 20 verified / 2 rejected / 24 deferred. |
| Validation | Source analysis, Calendar provenance/failure safeguards, catalog provenance/associations, build and full functional/accessibility stage succeeded. |
| Attempt evidence | Unpublished-snapshot evidence and refresh-attempt reports were retained successfully. |
| Accepted snapshot preservation | Preserve tested snapshots succeeded; accepted commit 5d6d4451626a8f85e95b9c36b0b22790b7f08b16 has parent fd15c188 and github-actions[bot] provenance, December 6 21:33:30 UTC. |
| GitHub publication | Paired Pages artifact upload and deploy job succeeded. Main and Review serve matching checked dataset bytes: 46 numbered measures / 275 active requests / 40 conversions / 105 Calendar events / 20 verified 2027 texts. |
| Component failure reporting | No failed refresh component; refresh_health job appropriately skipped. |
| Cloudflare | Unchanged faad3ab4 approved release: 35 / 286 / 29 / 105 / 10. GitHub success is not production authorization. |

The unchanged retry and this genuine schedule do not prove the Calendar zoom intermittency fixed. Retain the failed merge log, focused diagnostics and all original assertions. This phase performs documentation checks and normal PR validation only; no manual acquisition, workflow rerun, application/test change or deployment is authorized.

### Preservation and review boundary

Before fast-forward, ignored test-results/phase7a-recovery-dec07/ captured the three existing documentation modifications and both successor handoffs, byte hashes, binary diff, original HEAD/status and all three registered worktrees. Main then fast-forwarded fd15c188 -> 5d6d4451; all five file hashes still matched. Existing unstaged receipts below are included in the documentation branch, while both complete handoffs remain unchanged/local. Release packages, diagnostics and research are preserved. This local checkpoint does not establish off-machine backup or audit the internals of other worktrees.

See [permanent handoff](PROJECT_HANDOFF.md) and [central backlog](TASK_BACKLOG.md) for current release identities and remaining gates. The documentation PR must remain unmerged until further authorization. Candidate preparation is a separate anticipated assignment and has not started.

## Historical diagnosis and publication receipts


PR #53 passed required CI 47539504251 and was merged normally as b07e17a50b73279859a8cedc198f4f308cf74933. Its documentation-only Main/Review publication workflow is 47674524080; verify the final result separately from acquisition.

## Demonstrated cause

Genuine December 5 scheduled run [47566150357](https://github.com/utahbug/UtahBills/actions/runs/47566150357) successfully acquired 46 numbered measures, 275 fully reconciled requests, 40 exact conversions and 105 Calendar events. Text acquisition retained 20 verified documents, two rejected XML structures and 24 bounded deferrals. The command succeeds with qualified partial text coverage; that is not complete text availability. No current request/status conflict or withheld request was reported.

The workflow failed tests/phase4g.mjs:18 (22 versus 25). It freezes the browser clock at January 3, 2027. The helper correctly chooses Last 30 days when the latest saved event is December 5. That window is December 5 through January 3 inclusive. The checksum-verified retained snapshot has 483 events: 22 dated December 5 and 461 earlier events. The application correctly displays all 22 matches; the test incorrectly expected min(25, all 483 saved events).

Read-only replay in Chromium and WebKit reproduced the old assertion failure and verified all 22 exact visible identities across repeated settled reads. Prior activity correctly contains 461 events and a first page of 25. This is a test oracle defect exposed by legitimate saved-history growth across a date-window boundary, not a timing, category-filtering or application defect. No application or source data changes are necessary.

## Narrow correction and coverage

Phase4G now derives its expected saved rows from the explicitly selected dated window at its existing fixed clock, and compares every visible link against the exact expected first-page identities. Its prior assertions remain, including real headings/source links, Copy/CSV, 130-event deterministic pagination/category cases, empty/undated handling, keyboard, seven widths, enlarged text, CSS zoom and axe.

An additional mandatory deterministic Chromium/WebKit regression covers 54 isolated events with exactly 22 current-window matches, the inclusive December 5 lower boundary, December 4 prior records, future/undated exclusions, Today/Yesterday, category filtering, 25+5 prior pagination, complete filtered exports and axe. Fixtures use valid isolated ten-letter request routes and are never written to source data. Existing safe export identity validation remains enforced.

[Browser replay](evidence/DEC06_ACTIVITY_RECONCILIATION/browser-diagnosis.json), [retained-snapshot identity and selected event IDs](evidence/DEC06_ACTIVITY_RECONCILIATION/snapshot-provenance.json), [catalog outcome](evidence/DEC06_ACTIVITY_RECONCILIATION/catalog-refresh.json), [qualified text outcome](evidence/DEC06_ACTIVITY_RECONCILIATION/text-refresh.json).

## Publication and integrity

The failed scheduled run skipped Preserve tested snapshots, Pages configuration/upload and deployment. Accepted data remained unchanged. Its unaccepted acquired delta and source-attempt reports were retained as the 90-day workflow artifact above. This investigation verified the delta hashes and read unchanged baseline source files through an isolated overlay; it did not acquire new sources or promote that snapshot.

Required CI and normal GitHub merge/publication remain gates for the correction; record exact outcomes in its PR receipt. A subsequent successful push or manual run cannot establish genuine scheduled recovery. At diagnosis, no post-repair genuine scheduled result exists. Check the next event=schedule run and its individual acquisition, tested-snapshot preservation and deploy outcomes before claiming recovery.

Cloudflare remains runtime faad3ab4eea3b453ac1506d11021a5dce34f343b / deployment 950a18f8-b298-456c-bf91-f8f218433ed6 / approved SHA-256 833d9b4ee2975d78c67d3b396c9c85c2d3206a006e99f6f7e43619b6ede441f6. Immediate rollback remains Party deployment 2bb3f495-485a-4f9f-93e7-bdcd9ef2d715 / SHA-256 421ac503523e58e389225efbee974733dc5e86e3fdc18f7a0fd8af61ea59f590. No Cloudflare deployment, DNS, analytics, roster, committee, theme, text-indicator or news changes.

## Final publication receipt (local follow-up)

PR #53 is merged as b07e17a50b73279859a8cedc198f4f308cf74933; required PR CI 47539504251 and Main/Review build/deployment 47674524080 passed. Hosted content was verified.

PR #54 is merged as fd15c188dce9fafe9d275238d64343949342c581 after full PR CI 47675177847 passed. Exact-merge workflow 47680816505 attempt 2 passed the complete mandatory suite and deployment. Both engines executed the preserved Phase4G assertions and new 22-of-54 deterministic boundary/export/axe regression. Actual Main and Review files match the published manifest and local build, catalog transports decode identically, and noindex remains present. Accepted counts remain 35 measures / 286 active requests / 29 conversions / 105 Calendar events. The December 5 acquired snapshot was not promoted by this test-only change.

Attempt 1 of the merge workflow failed a separate Calendar zoom geometry assertion in tests/review-links-calendar.mjs. Four complete local focused runs and 480 diagnostic transitions passed; sequential geometry reads showed layout movement, but the precise failure cause remains unproven. One unchanged full-suite retry passed. Retain this as an unresolved intermittent test finding; no layout change, assertion relaxation or error suppression was made.

As of the final December 6 check, no subsequent genuine scheduled run exists. The latest remains failed scheduled run 47566150357. End-to-end scheduled recovery is therefore NOT confirmed. Do not equate this push publication with scheduled acquisition or promote its retained snapshot manually.

Cloudflare remains faad3ab4 / 950a18f8-b298-456c-bf91-f8f218433ed6. Production and rollback packages were checksum-reverified and were not changed. This final post-publication receipt is also saved locally for the next normal documentation update; the original diagnosis/backlog/handoff updates are already merged in PR #54.

[GitHub final receipt](https://github.com/utahbug/UtahBills/pull/54#issuecomment-7463145072).
