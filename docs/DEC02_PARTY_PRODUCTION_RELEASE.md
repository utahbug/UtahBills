# December 2 verified Party/header production release

Party (2026) is now live at https://legislation.utahbug.com/. It is unchecked by default, retains existing preferences and Restore defaults, and shows exactly 100 verified historical affiliations/four Unavailable values. No incoming 2027 affiliation inference is included.

Runtime: `b08563e68fdfe93d5f1cd74b209c0abad0336b27`. Cloudflare deployment: `2bb3f495-485a-4f9f-93e7-bdcd9ef2d715`, existing utahbills/main. Approved package: `release-candidates/approved-party-header-b08563e-dec02`. Content SHA-256: `421ac503523e58e389225efbee974733dc5e86e3fdc18f7a0fd8af61ea59f590`.

[PR #46](https://github.com/utahbug/UtahBills/pull/46) merged. [Mandatory CI/Pages 46916978788](https://github.com/utahbug/UtahBills/actions/runs/46916978788) passed both build and deploy at this exact commit. GitHub Main/Review publication was verified: both retain noindex; app/styles/catalog/Calendar hashes are unchanged from pre-publication; the published Review bundle matches the merged source build. Scheduled acquisition was not invoked; its failures remain outside this release. Reconciliation warnings in CI came from negative test fixtures such as ISOLATEDNEW, not a production data refresh.

## Correction and isolation

The existing production tagline ResizeObserver changed the size of its observed .header-inner during delivery. Only that callback now defers/coalesces measure through requestAnimationFrame. Initialization, resize/font handling, tagline thresholds, styles and typography are unchanged. Reversing this single source correction regenerates the exact old accepted-ui.js hash before the builder permits the corrected asset. The source pin was updated under the December 2 authorization; other accepted source pins remain intact.

Previously verified Party menu fixes reserve visible navigation and normalize WebKit zoom coordinates. All original assertions remain intact. No error suppression was introduced.

The approved package changes only accepted-ui.js, index.html loader and release.json; adds three Party assets; preserves 9,622 other baseline files byte-for-byte. Cloudflare uploaded six new content files, reused 9,621 cached content files, and separately processed unchanged _headers. Data, canonical URLs, static records, sitemap, crawler/verification rules, analytics and DNS remain unchanged. No other Review features were copied.

## Verification and limitations

- Focused real-browser corrected-baseline/Party header tests passed in Chromium/WebKit Light/Dark, including 2x zoom, restored tagline appearance and zero page errors; these are included in mandatory CI.
- Final immutable candidate passed all 16 strict Party viewport/theme cases, including 320x720 and 390x844 WebKit zoom, 200% text, 44px targets, keyboard/Escape, WCAG/axe, exact 100/4 source joins, default/persistence/Restore defaults, search/sort/profile navigation, historical separation, unavailable-source handling and unchanged Copy/CSV.
- All 48 supplementary Tab/visible-focus/outside-tap cases passed with zero page errors. The existing accepted-production suite passed ten phone/tablet/desktop browser cases with both themes, original title weights, Settings/toolbar behavior, Calendar/Key Dates, bookmarks, Copy/CSV, static/app navigation and axe.
- Live Chromium/WebKit phone/desktop checks passed with exact deployed asset/data hashes, all 100/four values, defaults/persistence/Restore defaults, zoom/navigation clearance and zero page errors. [Live phone screenshot](evidence/DEC02_PARTY_RELEASE/live-webkit-phone-party.png). Analytics requests were blocked only in disposable testing contexts; production tracking was not modified.
- All 283 packaged indexed URLs passed the existing package audit. A bounded live homepage/first/last indexed-URL sample passed ordinary/Googlebot/Bingbot probes; the qualified request remained noindex. This does not claim search-engine inclusion. The old all-environments live audit assumes GitHub data equals frozen Cloudflare data; this release instead verified each environment against its own expected hashes, preserving the intentionally different snapshots without changing that older tool.
- Owner iPhone acceptance and scoped production authorization were already recorded. These desktop-emulated tests do not newly establish physical Safari/VoiceOver or native clipboard acceptance.

## Data and rollback

Production remains the November 8 snapshot: 282 verified requests plus qualified YPQWEJNNQR, zero introduced 2027 measures, 97 Calendar events and 283 indexed URLs. Source qualifications and2026 historical identities are preserved.

Immediate rollback is the former production deployment `e89d8426-df1e-422a-9ae7-890570279788`, runtime `41e6c63e8d2d328178aa50df645557be7e99add1`, package SHA-256 `a496d85fd5635a3bfa868ca9c8023123e77bb5ad54a551de5980a95db5a28bf4`. Older rollback `9cd53e01-15f6-43b1-8185-b48f9522348a`, runtime `8af6ca7d990d0b6dec156561aa89ce0140a36e15`, SHA-256 `285232f20c53011cc0255b50021300c091da28aec9db79641778c985cad5d504`, is also retained. Both packages were checksum-reverified immediately before upload and both deployment identities remain listed afterward.

[Structured release receipt](evidence/DEC02_PARTY_RELEASE/release.json). The same evidence directory preserves exact CI, candidate, interaction, GitHub publication, live browser and indexing receipts. Earlier failed candidates remain marked not deployable; they were never uploaded. No release blockers remain for this authorized scope. Broader LEG-003 work, source acquisition issues, other Review features and physical/editorial acceptance items retain their separate status.
