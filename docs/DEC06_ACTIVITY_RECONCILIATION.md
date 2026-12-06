# December 6 scheduled Activity assertion reconciliation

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
