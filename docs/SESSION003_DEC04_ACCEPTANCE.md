# SESSION-003: first real numbered 2027 measures — December 4

## Failure and bounded corrections

Genuine scheduled [run 47423285033](https://github.com/utahbug/UtahBills/actions/runs/47423285033), based on Main 69bc18ad0a049c336b473c84fbe666dec2f2e2bf, successfully acquired/reconciled 35 numbered measures, 286 public requests, 29 exact converted-request relationships and 105 Calendar events. Bounded text acquisition returned a qualified partial result. The build succeeded, then tests/review-typography.mjs asserted that the real saved index was empty. Publication and tested-snapshot preservation did not run. This was an obsolete test assumption, not failed acquisition.

The typography test now explicitly supplies a zero-measure fixture before its existing 40-measure fixture. It also exercises actual populated Bills typography across the original Main/Review, viewport, theme, enlarged-text, zoom, focus and axe matrix. No existing assertion was removed. Audit found the other empty-state checks in phase4v, phase4w, phase6d, review-filter-recovery and brand-navigation already use isolated fixtures; batch2c is conditional on actual coverage. Phase4d retains deterministic 0/1/3/240 transitions. Existing filtering, sorting, navigation, Copy/CSV and accessibility assertions remain.

A second retained guard failed with the new data: the 1,000-request synthetic growth fixture reached 256,497 gzip-equivalent bytes, above the unchanged 250,000 limit. The actual snapshot itself fit. The correction is lossless transport v2: compact negative-integer string references and escaped negative numeric values. It preserves every field and reduces the same growth fixture below the limit. New clients use catalog-index-v2.json; catalog-index.json remains valid v1 for already-open clients. Both formats and plain fixture compatibility are tested, including malformed input, negative numbers and complete round trips. Limits remain 2,300,000 raw / 250,000 gzip bytes. No history or data fields were removed to pass them.

## Source acceptance

The candidate restores the 56 unpublished files from the scheduled acquisition artifact only after every relative path, size, SHA-256 and base commit are checked. No manual source-acquisition job was run. The restored candidate is subject to normal PR review, complete required CI and GitHub publication gates; no automatic Cloudflare promotion is authorized.

All 35 index entries match their detailed official records by session, bill number, tracking ID and title, and match the human listing's exact bill number/tracking ID/title. Current sponsor IDs/names and the single version's sponsor evidence are preserved. Every record has one version and one linked introduced XML document: 35 versions total, zero verified substitute comparisons. Source paths, official URLs, hashes, retrieval dates, version/document metadata, sponsor fields and actions are preserved in the [complete acceptance inventory](evidence/SESSION003_DEC04/acceptance.json).

The 29 request conversions match authoritative tracking IDs, not title or sponsor similarity. They are excluded from the 286 active request results. Six numbered measures have no prior saved request history: HB0018, HB0019, HB0030, HB0031, HB0032, HB0033; no synthetic request histories or identities are created for them. All previous request-history entries and every 2026 detailed-record source remain unchanged. The first saved request relationship is separate from claims about current legislative membership.

All 167 detailed actions are numbering/distribution or fiscal-processing records (35 LNUMBER, 35 LLFA, 35 LFA1, 35 LFA2, 13 LFA3, 14 LFA4). They contain no vote references. Numbering, public distribution and document type Introduced are not proof of subsequent floor introduction, passage or enactment.

## Qualifications preserved

- HB0011 / PCERQKXHDY: the captured human listing reports In Process while its detailed actions include Numbered Bill Publicly Distributed. Both source values remain available; no uniform-status claim or invented reconciliation is made.
- HB0011 and HB0031 have blank top-level lastAction/lastActionDate fields despite detailed action histories. Those blanks remain; detailed actions are retained rather than fabricated into source fields.
- Current bill sponsors differ from historical request sponsors for HB0023 (THURSNK to HALLK), SB0013 (VICKEEJ to PITCHS), SB0018 (VICKEEJ to TRANTA), SB0019 (previously blank, now GROVEK), SB0021 (previously blank, now HARPEWA). These are dated source attributions, not transferred person identities or inferred 2027 memberships.
- Ten XML documents passed existing validation. HB0013 and HB0019 were rejected for Unsupported section structure; their response bytes, hashes, URLs, attempt times and rejection reasons are retained. They are not represented as verified readable text. Twenty-three documents were deferred under the unchanged 12-document/time/size limits. Official metadata links do not prove successful retrieval. [Bounded text report](evidence/SESSION003_DEC04/text-refresh.json).
- Existing five unavailable/conflicting historical vote details remain qualified. No new 2027 vote evidence, multi-version comparisons or complete-text coverage is claimed.

## Numbered-measure inventory

| Measure | Tracking ID | Title | Current sponsor ID | Saved request association | Text outcome |
| --- | --- | --- | --- | --- | --- |
| HB0011 | PCERQKXHDY | Health Care Patient Reporting to the Division of Professional Licensing | GRICIS | Exact ID | verified |
| HB0012 | JGUYJGJWXU | Respiratory Care Interstate Compact | HALLK | Exact ID | verified |
| HB0013 | BJKQQOPGKA | Energy Procurement Amendments | JACKC | Exact ID | rejected |
| HB0014 | UEBPVENSLW | Alarm System and Security Licensing Advisory Board Amendments | MALOYC | Exact ID | verified |
| HB0015 | YXIAFXFRUM | Sexual Abuse of a Child Amendments | CUTLEP | Exact ID | verified |
| HB0016 | URGCKYATGX | Wastewater Treatment Security Amendments | JACKC | Exact ID | verified |
| HB0017 | UGHXXJWXLP | Off-highway Vehicle Modifications | CHRISKJ | Exact ID | verified |
| HB0018 | DADTBYYGKP | Rural Opportunity Amendments | LARSOJ | No prior saved request | verified |
| HB0019 | IDJVSFODUT | Criminal Penalty Adjustments | WILCORD | No prior saved request | rejected |
| HB0020 | WJBCAUWMWD | Motorcycle Amendments | BROOKW | Exact ID | verified |
| HB0021 | BBGNDHWWWU | Commercial Driver Licenses Amendments | PIERUC | Exact ID | verified |
| HB0022 | LMQXRESDLY | Land Conservation Board Amendments | SHIPPRP | Exact ID | verified |
| HB0023 | YQAFXESDQS | Professional Licensing Modifications | HALLK | Exact ID | deferred |
| HB0024 | RQTBAXTKDP | Resource Development Coordinating Committee Sunset Extension | ALBRECR | Exact ID | deferred |
| HB0025 | TFEMJWKJCF | Transfer of Water Interests | OWENSDO | Exact ID | deferred |
| HB0026 | UNITKLDLTU | Health Profession Licensing Modifications | WARDR | Exact ID | deferred |
| HB0027 | WURQBYJPDJ | Colorado River Authority Membership Amendments | CHEWSH | Exact ID | deferred |
| HB0028 | BSDHEWBYIL | Water Rights Restricted Account Amendments | ALBRECR | Exact ID | deferred |
| HB0029 | ABSFQKHOTI | Portable Solar Device Amendments | JACKC | Exact ID | deferred |
| HB0030 | JPFSSTNUUE | Flower Sales Amendments | OWENSDO | No prior saved request | deferred |
| HB0031 | AWVPHIRLEC | Marriage License Amendments | ABBOTN | No prior saved request | deferred |
| HB0032 | KGQVXBSACS | Animal Depredation Amendments | SHIPPRP | No prior saved request | deferred |
| HB0033 | ATPMGGUBWX | Water Related Advisory Councils Amendments | OWENSDO | No prior saved request | deferred |
| HB0034 | FVWEOMSVDW | Outdoor Recreation Sunset Extensions | MONSOL | Exact ID | deferred |
| SB0011 | SOBLKBPKJP | Nuclear Energy Consortium Sunset Repeal | OWENSD | Exact ID | deferred |
| SB0012 | PKCSPKFIWU | Public Safety Sunset Amendments | MUSSECR | Exact ID | deferred |
| SB0013 | LMEAFXTUQM | Workers' Compensation Advisory Council Amendments | PITCHS | Exact ID | deferred |
| SB0014 | OWJRIPTDEL | National Register Review Committee Sunset Amendments | KWANK | Exact ID | deferred |
| SB0015 | VVARFIFFUT | Sunset Extension for Service Programs | KWANK | Exact ID | deferred |
| SB0016 | AYWKMFJYRV | Criminal Provision Technical Corrections | MUSSECR | Exact ID | deferred |
| SB0017 | NHLSKTLQND | Domesticated Elk Advisory Council Sunset Extension | OWENSD | Exact ID | deferred |
| SB0018 | DFFDGMYPMU | Department of Financial Institutions Fee Amendments | TRANTA | Exact ID | deferred |
| SB0019 | QWUGWFWJPU | Health Professions Licensing Amendments | GROVEK | Exact ID | deferred |
| SB0020 | SXJUGXTHLQ | Sales Tax Amendments | HARPEWA | Exact ID | deferred |
| SB0021 | JHNSSUMOGA | Utah Retirement Systems Amendments | HARPEWA | Exact ID | deferred |

## Verification and publication record

Focused source provenance/history/conversion/version/text checks passed. Chromium and WebKit checks cover actual Main/Review numbered listings, complete Copy/CSV and all 29 converted request-to-bill routes. The corrected typography matrix passed with all original assertions, including actual numbered Bills, empty and populated fixtures. The final full build, transport compatibility/budgets, transition fixtures, mandatory CI and publication outcomes are recorded in the PR for codex/session003-real-bills; its description is the maintained exact-commit CI and hosted-verification receipt. A successful push/PR is not a genuine scheduled recovery run.

The next genuine scheduled workflow must independently acquire, validate, preserve and publish successfully before end-to-end scheduled recovery is reported. SESSION-003's first numbered-source review is distinct from later real substitutes, floor actions, votes and expanded-text acceptance. Physical iPhone/VoiceOver review remains separate from automated browser emulation.

## Change inventory and production boundary

Changes are limited to the captured qualified data snapshot and generated verification report; deterministic/real transition tests; compact lossless transport and its versioned endpoint/backward compatibility; matching mocked endpoint paths; and acceptance documentation. No source parser, acquisition rule, payload limit, typography stylesheet, roster, news interface, dark theme, indexing or analytics configuration changes.

Cloudflare Party/header runtime b08563e68fdfe93d5f1cd74b209c0abad0336b27 / deployment 2bb3f495-485a-4f9f-93e7-bdcd9ef2d715 / content checksum 421ac503523e58e389225efbee974733dc5e86e3fdc18f7a0fd8af61ea59f590 remains approved production. Immediate rollback e89d8426-df1e-422a-9ae7-890570279788 / runtime 41e6c63e8d2d328178aa50df645557be7e99add1 / checksum a496d85fd5635a3bfa868ca9c8023123e77bb5ad54a551de5980a95db5a28bf4 is preserved. No Cloudflare upload or production-data change is part of this task. A future data-only production candidate needs separate scope/approval, compatibility verification against the approved production runtime, and retained source/text qualifications.

## Final focused verification

The request-to-sponsor navigation test explicitly selects `#requests` instead of relying on the former empty-index default for `#bills`; every navigation, source-link, keyboard, mobile, enlarged-text and accessibility assertion is retained. Focused navigation and foundation tests passed. The complete typography matrix, actual-source conversion checks in Chromium/WebKit Main/Review, and deterministic 0/1/3/240-record transition suite passed.

Final measured initial payload: 964,543 raw bytes / 217,545 gzip bytes; unchanged limits are 2,300,000 / 250,000. The 1,000-request growth fixture measures 1,289,444 / 247,752. Both wire versions round-trip the complete catalog, including provenance and history. Full CI and hosted publication remain gates, recorded in the PR receipt; these focused results are not a substitute for those gates.

## Additional regression findings and production boundary

The complete diagnostic pass found request-specific navigation tests in navigation.mjs and review-navigation.mjs implicitly relying on Bills defaulting to Requests. They now explicitly select Requests while retaining their existing navigation, history, Copy/CSV, bookmark and accessibility assertions.

The static-page generator correctly rejects HB0011 and HB0031 because their required lastAction fields are blank. That production guard is unchanged. The accepted-interface, search-pages and phase7c tests now assert this refusal (including a deterministic blank-action fixture) before using an isolated test-only projection containing the 33 complete records. All 35 remain in the actual Main/Review catalog and real conversion tests. No production candidate is created from this projection: fixture package identities explicitly say NOT-FOR-PUBLICATION. A future Cloudflare data update needs source reconciliation or separately authorized qualified static-page handling; this work does not change indexing or the production generator.

Focused static-page checks and all ten accepted-interface Chromium/WebKit phone/tablet/desktop cases passed. Phase7c retained and passed checks for 21 actual former request titles. Two local Python startup failures passed with the configured interpreter. A Windows WebKit 1180×820 Light navigation failure was observed twice; instrumented and original unchanged focused runs subsequently passed. No navigation fix, retry or assertion relaxation was added. The complete required CI matrix remains decisive and must pass before merge.

The December 4 request reconciliation has zero withheld records. NVRQIYJDWK is Transportation Funding Amendments (formerly Commuter Rail Amendments); OGMUTSKTAJ is Property Management Amendments (formerly Landlord Amendments). Exact tracking identities and dated histories remain intact.

[PR #50](https://github.com/utahbug/UtahBills/pull/50) is the candidate review and verification receipt. The initial CI attempt was cancelled after the independent diagnostic pass identified additional test assumptions. No failed or cancelled run authorizes publication.
