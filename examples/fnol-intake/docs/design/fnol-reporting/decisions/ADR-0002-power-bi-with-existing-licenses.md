# ADR-0002: Power BI Pro on existing E5 licenses, through a standard on-premises data gateway

- **Status:** Accepted
- **Date:** 2026-12-01
- **Decision point:** DP-15
- **Deciders:** Claims operations lead, with Draftsman

## Context
Managers need self-service dashboards and CSV export (FR-1..FR-4). The FNOL team doesn't build UI (C-3), and no new vendor contracts are allowed this year (C-2). Microsoft 365 E5 already includes Power BI Pro. The database is reachable only through a private endpoint (CS-1), so Power BI needs a gateway inside the virtual network.

## Options considered
| Option | Cost | Summary |
|---|---|---|
| Reporting pages in the Intake app | 0 | Fails C-3 |
| Power BI Pro + standard on-premises data gateway on a VM | 2 (1 estimated) | Existing licenses; a VM to run |
| Power BI + VNet data gateway | 1 (estimated) | Needs Premium or Fabric capacity: a new contract (C-2) |

## Decision
We will publish the reports with **Power BI Pro under the existing Microsoft 365 E5 licenses**, refreshing at 02:00 through a **standard on-premises data gateway on a small Windows VM** in the FNOL virtual network.
Chosen by: accepted recommendation

## Consequences
- **Positive:** self-service reports and export with no UI work and no new contract.
- **Negative:** a VM to patch and monitor; a single gateway means a missed refresh if the VM is down (accepted by NFR-4 if alerted).
- **Follow-ups:** confirm assumption A-1 (gateway licensing) with Microsoft before rollout step 3; assign the VM an owner.

## Budget override
None. This spends the last 2 points: budget 10 / 10.
