# SESSION-002 — November 30 verification follow-up

**Research complete for this pass; incoming directory implementation remains blocked.** All 104 seats remain inventoried: 103 have independently checked election/continuing-term evidence and House 71 has a state-listed winner without direct certified county-result corroboration. This is not 103 approved incoming person-ID joins. The original November 28 source files and dataset are unchanged.

[Updated 104-seat dataset](evidence/SESSION_002_NOV30/roster-research.json) · [146 focused passing checks](evidence/SESSION_002_NOV30/VALIDATION.json) · [Original names/district inventory](evidence/SESSION_002_NOV28/DISTRICTS.md).

## House 71: additional corroboration, certification gap remains

The correct county pages are [Election Results](https://www.ironcountyut.gov/clerk/election-results) and [Elections](https://www.ironcountyut.gov/clerk/elections). Their linked [November 16 summary](https://www.ironcountyut.gov/files/clerk/elections/results/iron-results-summary-11-16.pdf), PDF page 1, reports Rex P Shipp (Republican) 8,935 and Thomas Loveheart 4,087, but explicitly says **UNOFFICIAL RESULTS**, generated November 16 at 4:10 PM. This is useful corroboration, not the final signed canvass requested.

The site's [General Election Certification](https://www.ironcountyut.gov/files/clerk/elections/general-election-certification.pdf) is dated **September 3, 2026**. Page 1 certifies ballot placement and ballot propositions; it does not certify November election outcomes. Both PDF pages were rendered and visually checked. The title must not be mistaken for a post-election certification.

The county-linked [Lieutenant Governor/state-hosted Iron results](https://electionresults.utah.gov/results/public/iron-county-ut/elections/General11032026) were rendered in Chromium. They show identical H71 totals and **UNOFFICIAL RESULTS**, last updated November 17 at 4:33:35 PM (displayed timezone unspecified). The Download Reports interaction yielded no signed report link in the inspected rendered page. Saved visible text is explicitly marked as a browser representation, not raw source bytes. The previously located November 17 commission canvass agenda proves scheduling, not a certified district result. No exact post-election county certification date is established by the retrieved documents. The statewide November 23 county-winner listing still supports Shipp's election outcome with its existing county-clerk qualification.

Next required evidence: the signed Iron County November canvass and attached H71 result, or an authoritative county certification explicitly identifying the published results. No unofficial result has been substituted or promoted. No clerk contact was sent.

## Membership, identity and dates

Fresh official responses on November 30 are byte-identical to November 28:

- Year=2027 roster SHA-256 `26d4399f85589fe055bdff8b90ed738143bea3d0c7edf4bd06820ca88e332397`: 105 rows, 76 House/29 Senate, no stable member links; H48 still lists both Fiefia and Hunsaker.
- Current member JSON SHA-256 `d5a24c8646670b487ede51667e8c324cec89c33da68b4169f26fc01d470517c7`: 103 current rows, H16 missing. Omission does not prove a vacancy or negate Bob J Stevenson's certified election.

**H48:** the certified incoming winner remains Jake Hunsaker. Doug Fiefia is the certified incoming S18 winner and is currently listed as H48, ID `FIEFID`, service beginning January 1, 2025. These are different dated memberships, not two incoming H48 occupants. No predecessor ID was assigned to Hunsaker, and no new ID was invented for Fiefia's chamber change.

**H16:** Davis's saved certified canvass page 14 supports Bob J Stevenson, 6,673 votes. The incoming name appears in the year=2027 response, but the current-member feed supplies no H16 identity record. A candidate filing or sponsor name cannot close that membership-ID gap.

**Midterm service observations:** the official member feed supplies `BISHORW` Rob Bishop/H6, `PACEG` Grant Pace/H60, and `LARSOJ` Jackie Larson/H64, each with **May 6, 2026** service start. The official [Pace biography](https://house.utleg.gov/rep/PACEG/) independently exposes that service-start date. These verify the feed's named current-service observations; they do not establish the separate governor appointment/signature date. The appointment instruments and full predecessor/end-date transitions were not obtained. Historical 2026 session occupants and records remain unchanged. The minimal current-source excerpt avoids copying contact details.

The 90 incoming elected terms, 14 continuing Senate terms, and historical comparison (55 same-seat names, 34 changed occupants, one chamber change) remain unchanged. No claim is made that all 34 are first-time legislators. The existing research packet remains the authoritative district-by-district inventory, with all incoming import IDs unavailable rather than guessed.

## Party, caucus and sponsor associations

Dated election affiliation evidence remains available for all 104 seats. **Patrick Belmont/H3 and Sergio Sotelo/H38 remain Unaffiliated in election evidence.** No caucus membership is inferred from the Legislature's conflicting Democrat labels. The corrected **Shana Anderson/Democratic** finding is preserved. Party, ballot affiliation, caucus and effective membership are distinct facts.

The saved November 15 request source was inspected by exact sponsor key, not name similarity. It contains one `PACEG` request and zero `BISHORW`, `LARSOJ` or `FIEFID` requests; this is a count in that saved raw source only, not a current public-request total. The precise tracking ID and source hash are in the supplement. No request association or published count was changed. A sponsor key can link an existing person record but cannot prove incoming membership; a successor must not inherit predecessor requests. No new request acquisition or title-conflict work occurred.

## Verification, GitHub delivery and gates

146 focused checks passed: complete unique district assignments, original per-seat names/affiliations/terms preserved, source hashes, retained duplicate observations, explicit unofficial/ballot-certification distinctions, dated service observations, exact saved sponsor references, unknown incoming IDs, and unchanged historical/application data. Original evidence and regression tests are untouched. Source HTML is stored byte-exact with scoped Git attributes.

No application code or data changed, so no 2027 Review directory was implemented. Existing Party defaults/preferences, search/sorting, request counts and sponsor links remain unchanged. Desktop/iPhone layout, keyboard, enlarged-text and accessibility suites are **not newly tested**; full application CI and combined Main/Review publication remain mandatory if implementation proceeds. The headless Chromium use here read only official election sources; it was not application regression testing.

Repository started clean at `6868e5ff` on `codex/session002-roster-evidence`. Main remained `47fcc1642ea596b2750fc2d599b3ab1c6193175b`. Latest inspected schedule `46559795152` failed; no acquisition, rerun or publication was initiated. Unrelated open PR #36 is preserved. The research branch is to be pushed without force; a separate bounded documentation PR excludes the pre-existing NEWS-002 receipt and production-readiness changes inherited by the research branch. PR status is reported with the delivery receipt; no merge is authorized by this report.

**Publication recommendation:** resolve H71 certification and incoming person/term links first, then prepare Review and pass required CI plus owner/device acceptance. Before January 1, show elected incoming terms as legislators-elect while separately identifying continuing/current service. January 1, 2027 is the new term start, not an automatic publication trigger. Recheck vacancies, appointments and effective membership then. Production still requires separate owner authorization; no approval to weaken evidence requirements is requested.

November 9 production runtime `41e6c63e8d2d328178aa50df645557be7e99add1`, deployment `e89d8426-df1e-422a-9ae7-890570279788`, and rollback runtime `8af6ca7d990d0b6dec156561aa89ce0140a36e15` / deployment `9cd53e01-15f6-43b1-8185-b48f9522348a` remain unchanged. Exact package checksums remain in the preserved November 28 report. No Cloudflare, DNS, analytics, production data or interface changes were made; these are preserved identities, not a fresh live-production validation.

Delivery receipt: original research branch pushed at `c04054f`; isolated documentation [draft PR #42](https://github.com/utahbug/UtahBills/pull/42) opened against Main. No merge, Review publication or CI dispatch. Existing workflow has no PR trigger. The two research packets are preserved in the PR; unrelated NEWS-002/production-readiness changes are excluded.

Evidence packaging correction: Git had normalized locally verified JSON line endings. Scoped `*.json -text` attributes now preserve the original local bytes covered by the saved checksum receipts. Legislative values and downloaded source bytes are unchanged; this is a Git archive correction, not a roster change.
