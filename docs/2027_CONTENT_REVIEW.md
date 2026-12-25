# Utah Bills • What would change?

Local review | 2027 General Session | December 25, 2026

## What residents can read

[H.B. 31 as introduced](https://le.utah.gov/Session/2027/bills/introduced/HB0031.pdf), page 2, lines 53–56, changes Utah Code §81-2-302(5). A couple would have 60 days to use a marriage license instead of 32. The period runs after the day of issuance. The unused license would still expire. The proposed effective date is May 5, 2027. The introduced text alone establishes no enactment.

The December 6 XML was already in the archive. The catalog projection omitted highlightedProvisions from the standard detail view. Readers got a general description, and the existing comparison required two version documents. It did not read the deletion and insertion within a single introduced document. The new projection keeps official highlights, retrieves operative timing and identifies changed sections. An independent account cites the section and presents the existing and proposed limits. The archived PDF, XML edit pair, version and date are regression evidence.

## Scope and findings

The saved [official session index](https://le.utah.gov/data/2027GS/billlist.json) at 23:37 UTC matched all 232 catalog numbers, tracking IDs and update stamps. This includes 220 bills, six joint resolutions, four concurrent resolutions and two simple resolutions. Unnumbered requests are outside this inventory.

| Evidence | Count | Interpretation |
|---|---:|---|
| Introduced XML | 232 | 92 previously verified. 124 awaited retrieval. Another 16 had rejected XML structures, including 15 deferred retries. No linked amended or substitute versions in this snapshot. |
| General descriptions and highlights | 232 | All present in source metadata. Standard detail pages previously exposed zero highlight sets. All are now readable. Long lists can expand. |
| Numbered changes | 225 | 219 identify Utah Code changes and six identify rule or constitutional changes. Seven have no detected numbered change. This does not rule out substantive effects. |
| Start provisions | 227 | 225 effective-date sections, one conditional constitutional provision and one guideline start. Five remain unidentified. Preserve conditions, 12 retroactivity provisions and a separate repeal date. |
| Appropriation clauses | 231 | 227 list no appropriation, three specify amounts and one identifies a transfer. HJR005 lacks this clause. Other costs or savings may still apply. |
| Official fiscal notes | 37 | All linked HTML notes matched by number, title and session. Two have digest-bound financial summaries. For 195, the saved record lacks a note link. Wider availability unknown. |
| Committee recommendations | 81 | Recommendations and tallies from long titles. Separate interim reports and minutes have not been systematically inventoried. |
| Legislative actions | 1,015 | All measures have recorded actions. Zero vote IDs in these action histories. This cannot establish absence of votes. |
| Independent explanations | 8 | AI-assisted drafts for owner and editorial review. The other 224 lead with official highlights. |

Open Review.html for the five paired screenshots and searchable inventory. The companion coverage.csv records sources, dates, hashes, baseline gaps, clauses, editorial status and limitations per measure. The source index and supporting evidence are stored under evidence/content-2027. Original XML is under data/text-2027-raw. The last acquisition batch describes attempts at that time. The subsequent local verification ledger records 30 successful rechecks after adding strict support for lists of repealed sections. A further 62 metadata changes were checked against freshly downloaded XML with identical digests.

## Editorial and update procedure

1. Verify the session, tracking ID, linked document identity, file and version, source URL, retrieval time and SHA-256. Check both deleted and inserted wording, exceptions, definitions and operative dates. Read the entire relevant section and the official highlights.
2. Identify the affected people or agencies, changed duty, prior rule, proposed rule and conditions. Separate technical edits. Quote no unsupported intentions or predictions. Distinguish appropriations from estimates. Use the fiscal note's own evidence and separately check each amount.
3. Save one version-specific entry in explanations.json with a source location, matching passage, digest and concise paragraphs. Add a comparison only for comparable terms. Independently review against the official text and test the rendered page. Current pilots cover HB0031, HB0024, HB0042, HB0053, HB0020, SB0011, HCR001 and HJR005.
4. A changed digest, identity mismatch or failed source check withholds the account. Alternate documents, amendments, minor changes and substitutes require new review. This first renderer accepts only a sole active introduced version. Future versions require extending the approval logic and testing the new identity. Verify unchanged XML after metadata changes. Preserve original receipts. Do not carry old analysis forward by number alone.
5. Use verified metadata when text is pending. Keep the official description and technical records accessible. The build uses local inputs. Optional enrichment errors are isolated from core source checks. No recurring service or scheduled workflow change.

## Reproduction

Run npm run build with project dependencies and Python assertions enabled. Run python scripts/content_audit.py with a destination directory to regenerate coverage.csv and coverage.json from this pinned snapshot. The audit deliberately fails on index drift. Run tests/text_acquisition.py, tests/version_data.py and tests/content_2027.py with Python. With node scripts/serve.mjs running locally, run node tests/public-overview.mjs and the detail-disclosures, phase4d, phase4l, phase4p, review-artifact and session-route-budgets browser checks. Snapshot-specific checks are separate from the scheduled workflow.

For a later authorized acquisition, scripts/content_catchup.py uses paced batches of up to 12, preserving time, byte and retry limits. Repeat as needed. scripts/content_recheck.py validates saved rejected responses offline. scripts/content_confirm.py checks changed metadata against the XML. scripts/content_fiscal.py archives linked fiscal HTML. These utilities do not run during the build.

## Remaining work

No introduced XML backlog in this inventory. Reconcile the 195 unlinked notes with independent official listings and research separate committee materials. The 37 alternate fiscal PDFs were not separately archived. Only the pilot has a locally archived bill PDF for cross-checking. Allow an initial 8–16 hours to map and sample additional official repositories before sizing that collection. The dates, legal consequences and costs of complex measures need individual review.

At 30–60 minutes to draft and 15–30 minutes to independently check each of 224 remaining accounts, plan 168–336 person-hours. Add 2–4 hours for a second pass on the eight pilots and roughly 9–18 hours for 35 remaining linked fiscal accounts if handled separately. These are planning estimates excluding later amendments, complex research and rolling updates.

For future NEWS-002, keep Daily News Watch items in a separate attributed collection with publisher, author, URL, date, source type, speaker and retrieval evidence. Match proposals using session, number, tracking ID and version where known. Hold ambiguous items for review. Place accepted reporting and sponsor statements in their own labeled section. Reporting must never establish official text, votes, effective dates or enactment. No news integration in this change.

## Local verification

The paired build passed with 10,518 matching Main files and Review isolation checks. All 30 focused Python tests passed. Chromium checked complete highlights on every record. Chromium and WebKit passed the representative browser checks above, including keyboard, touch emulation, light and dark, 320–1280 px, zoom and automated accessibility. Peak actual gzip size across 56 route checks was 243,150 bytes against 250,000. The synthetic combined fixture reached 287,662 and still warns. Keep the limit and address growth before adding startup assets. Automated checks do not certify full WCAG conformance. Full hosted CI, physical devices and editorial approval remain pending. No publication.
