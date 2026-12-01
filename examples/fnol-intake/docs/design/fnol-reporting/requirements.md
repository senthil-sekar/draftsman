# FNOL Reporting: Requirements

> Status: LOCKED — locked on 2026-12-01. Mode: evolve from `fnol-intake` (see `current-state.md`).

## 1. Problem statement
Claims operations managers have no view of FNOL volume or timeliness. Every week someone exports claims to a spreadsheet by hand. They want daily dashboards and exports without a new platform to run.

## 2. Scope
- **In scope:** daily dashboards over FNOL intake data; CSV export.
- **Out of scope:** adjuster workflow analytics (owned by the claims system), real-time monitoring, predictive analytics.

## 3. Functional requirements
| ID | Requirement | Priority |
|---|---|---|
| FR-1 | Claims reported per day, by channel (policyholder, agent) and by state | Must |
| FR-2 | Reporting lag: days from loss date to report, by state | Must |
| FR-3 | Pending-verification and unacknowledged claims by age bucket | Should |
| FR-4 | Export the rows behind any dashboard to CSV | Must |
| FR-5 | Two years of history | Must |

## 4. Non-functional requirements
| ID | Quality | Target | Source |
|---|---|---|---|
| NFR-1 | Freshness | Data up to 24 hours old | Round 1 |
| NFR-2 | No impact on intake | Submit p95 stays under 2 s (`fnol-intake` NFR-2) | Round 2 |
| NFR-3 | Access and privacy | Claims-ops managers only; no NPI (names, contact details, injury data) in reports | Round 3 |
| NFR-4 | Availability | Business hours; a missed nightly refresh is acceptable if someone is alerted | Round 2 |

## 5. Constraints
| ID | Constraint | Why |
|---|---|---|
| C-1 | Azure and .NET 8 | Baseline C-1, C-2 |
| C-2 | No new vendor contracts this fiscal year; use existing licenses | Procurement |
| C-3 | The FNOL team doesn't build UI | Baseline scope (CS-2) |

## 6. Existing context
- **Current system:** see `current-state.md`
- **Language / runtime preference:** .NET 8 (baseline)
- **Cloud / hosting preference:** Azure (baseline)
- **Tools the organization already licenses:** Microsoft 365 E5, which includes Power BI Pro for each licensed user ([Microsoft Learn](https://learn.microsoft.com/en-us/fabric/enterprise/powerbi/service-admin-power-bi-licensing), read 2026-12-01)
- **Domain:** insurance (from the baseline)

## 7. Scale Profile
Re-scored from the baseline; only D1, D2, and D5 could move.
```
D1 Load 1 → 1: 15 managers and one nightly refresh add no meaningful load
D2 Data 1 → 1: two years of claim rows plus daily aggregates stays well under 1 TB
D5 Compl 2 → 2: reports exclude NPI by construction (NFR-3)
Total 13 → T2 Standard (unchanged) · Budget 10 · Baseline spent 8 · Remaining 2
```

## 8. Assumptions
| ID | Assumption | Risk if wrong |
|---|---|---|
| A-1 | A standard on-premises data gateway works with the existing Power BI Pro licenses and needs no Premium or Fabric capacity. Microsoft's documentation, the only allowed source, doesn't state the gateway's licensing, so this is unconfirmed. | ADR-0002 must be revisited; confirm with Microsoft licensing before rollout step 3 |
| A-2 | All ~15 managers hold Microsoft 365 E5 licenses | Managers without E5 each need a Power BI Pro license |

## 9. Open questions
| ID | Question | Blocking? |
|---|---|---|
| Q-1 | Which state acknowledgement deadlines should FR-3 use? Compliance to supply the table. | No |
