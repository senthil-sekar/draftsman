# ADR-0001: Nightly reporting snapshot tables in the existing Azure SQL database

- **Status:** Accepted
- **Date:** 2026-12-01
- **Decision point:** DP-15
- **Deciders:** Claims operations lead, with Draftsman

## Context
FR-1..FR-5 need daily aggregates and two years of history. NFR-2 forbids slowing intake. The database is General Purpose with no read scale-out (CS-1), and D2 stays at 1, so a separate analytical store isn't unlocked.

## Options considered
| Option | Cost | Summary |
|---|---|---|
| Reporting views queried live | 0 | Reporting queries would run against the primary during business hours |
| Nightly snapshot tables in a `rpt` schema | 0 | One off-peak job builds the aggregates; reports read only those |
| Read replica | 1 + tier change | Not available on General Purpose without a tier change |
| Fabric warehouse with ELT | 3 | Unlock condition not met; over budget |

## Decision
We will add a **`rpt` schema** to the existing Azure SQL database, with **snapshot tables built nightly at 01:30 by a Container Apps job**. Reports read only from `rpt`.
Chosen by: accepted recommendation

## Consequences
- **Positive:** no new store or pipeline; reporting load is one off-peak job; NPI excluded by the `rpt` table definitions (NFR-3).
- **Negative:** data is up to a day old (accepted by NFR-1); the job is one more thing to monitor.
- **Follow-ups:** alert when the job fails (NFR-4); watch intake p95 for a week after launch.

## Budget override
None.
