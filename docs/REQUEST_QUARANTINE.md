# Isolated request title conflicts

## Incident and replay

[Scheduled run 329](https://github.com/utahbug/UtahBills/actions/runs/52602317134) retained the previous catalog and published an independently validated calendar update. The health job correctly reported a failed acquisition. The December 29 filelist from 20:01:20 UTC and the retry at 20:02:42 UTC both identified KPTNVBCAHH as County Formation Amendments. Both all-subject listings, taken roughly a second later, identified it as Special District Withdrawal Amendments. The tracking ID was unnumbered. No definitive rename can be inferred. Both attempts had identical filelist, status and bill index hashes respectively, beginning 2c943ca3f420, 1a5908ce0792 and 360fae219f5f.

The private Recovery323/attempt329 directory retains the downloaded artifact. Recovery323/replay329 contains local test outputs. The offline replay used both preserved request/status pairs and the unchanged index, with accepted Main records for numbered measures including age-based cache rechecks. It is a request reconciliation test only. Never promote the replay directory or its test timestamps.

## Acceptance rules

1. Retry the complete catalog once on a title disagreement. Keep both sets of descriptors, source bytes and retrieval times. Preserve strict comparison after whitespace normalization.
2. Only quarantine unnumbered requests after retry. Combine title conflicts and first-time missing statuses under the existing maximum of three and one percent, whichever is smaller. A previously verified baseline is required. Reject unexplained identities, missing previously verified statuses, malformed or wrong-session sources, contradictory numbered relationships, disappearing records without a conversion, failed integrity checks and excessive discrepancies.
3. Recompute the verified subset from source bytes on replay. A conflict contributes to source and pending counts only. The current list excludes the conflict. A prior verified record remains accessible as history with its own status and retrieval dates. A never-verified conflict has no invented archive record. No conflicting title, sponsor or status becomes a verified change event.
4. Permit supplemental observations to mirror a quarantine only for the exact validated source descriptors. Separate missing and conflicting IDs. Do not let a supplemental observation approve a conversion or resolve a title.
5. Every normal acquisition reevaluates the entire feed. Agreement restores the record automatically after all checks pass. Preserve the old revision and add actual changes once. A matching official conversion remains subject to all numbered-record checks.

## Verification and deployment boundaries

The replay classified 215 verified, one first status pending and one conflict among 217 requests. There were 236 numbered measures and 113 conversions. The last retained request and status checks for KPTNVBCAHH were December 29 at 00:56:51 UTC. The post-retry filelist timestamp is 20:02:42 UTC. The UI shows 216 current rows including the first-status observation.

Local tests cover request publication, catalog data and updates, supplemental observations and snapshot race protection. The browser replay used a newly bundled application and the projected request data over existing static fixtures. Tested both browser engines at 320, 820 and 1280 pixels. Cold starts covered the request list, both pending cases and an existing historical legislator route on Main and Review. Full hosted checks and genuine scheduled acceptance remain separate.

## Before enabling daily Cloudflare publication

- Integrate through required CI. Observe real scheduled success, partial coverage, recovery and retained timestamps. Track health independently from deployment success.
- Pin approved production software independently of development. Rebuild only from a validated snapshot with exact commit, schema, source checksums, counts and signed-off exclusions. Keep Review experiments and unapproved editorial and fiscal content out. Rehearse with no production writes.
- Confirm strict production payload budgets with headroom, mobile accessibility, cache updates, bookmark persistence and full historical vote access. Validate freshness and stale-state labeling against actual production assets.
- Require separate owner authorization, least-privilege deployment credentials, serialized publishing, stale-input rejection, no-op detection, an immutable previous deployment, live smoke checks, rollback and alerts. A failed or unsafe acquisition must leave the last good production data and timestamps in place.
