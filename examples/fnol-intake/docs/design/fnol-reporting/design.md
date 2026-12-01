# FNOL Reporting: Design

Profile: T2 Standard · Budget used 10 / 10 · Mode: evolve from `fnol-intake` · Decisions: ADR-0001, ADR-0002 · Domain: insurance

## 1. Summary
**Current → target:** FNOL intake has no reporting → claims-ops managers get daily Power BI dashboards and CSV exports, built from nightly snapshot tables in the same Azure SQL database, with no change to the intake path.

A Container Apps job builds aggregates into a `rpt` schema at 01:30. Power BI refreshes from `rpt` at 02:00 through a standard on-premises data gateway in the FNOL virtual network, using the Power BI Pro licenses included in the company's Microsoft 365 E5. The reports never contain NPI.

## 2. Context diagram
```mermaid
flowchart LR
  mgr([Claims-ops manager]) --> pbi["Power BI reports"]
  pbi --> gw["Data gateway VM"]
  gw --> fnol["FNOL Intake Service"]
```

## 3. Container / component view
```mermaid
flowchart TB
  subgraph vnet["FNOL virtual network"]
    job["Snapshot job (New)<br/>FR-1..FR-5,NFR-2"]
    sql[("Azure SQL (Changed)<br/>rpt schema<br/>FR-5,NFR-3")]
    gw["Data gateway VM (New)<br/>NFR-3"]
    api["Intake API (Existing)"]
    job --> sql
    api --> sql
    gw --> sql
  end
  pbi["Power BI dataset and reports (New)<br/>FR-1..FR-4"] --> gw
```

## 4. Components
| Component | Status | Responsibility | Technology | Cost | Traces to |
|---|---|---|---|---|---|
| Intake API + modules | Existing | Loss reports, photos, claim numbers, status | ASP.NET Core 8 modular monolith | 2 | `current-state.md` |
| Hosting | Existing | Run the API, relay, and now the snapshot job | Azure Container Apps | 1 | `current-state.md` |
| PolicyGateway (ACL) | Existing | Policy admin calls | .NET module + Polly | 1 | `current-state.md` |
| Data | Changed | + `rpt` schema with snapshot tables | Azure SQL Database (General Purpose) | 1 | `current-state.md`; FR-5, NFR-2, NFR-3 (ADR-0001) |
| Snapshot job | New | Build daily aggregates and the export table at 01:30 | Container Apps job (.NET 8) | 0 | FR-1..FR-5, NFR-1, NFR-2 (ADR-0001) |
| Messaging | Existing | `ClaimSubmitted` fan-out | Service Bus + outbox relay | 2 | `current-state.md` |
| Edge and identity | Existing | Throttling, auth, audit | API Management; Entra | 1 | `current-state.md` |
| Power BI dataset and reports | New | Dashboards and CSV export for claims-ops | Power BI Pro (Microsoft 365 E5) | 1 | FR-1..FR-4, NFR-3 (ADR-0002) |
| Data gateway | New | Private path from Power BI to `rpt` | Standard on-premises data gateway on a small Windows VM | 1 (estimated) | NFR-3 (ADR-0002) |
| **Total** | | | | **10** | |

## 5. Key flows
### Flow 1: Nightly refresh (FR-1..FR-5, NFR-1)
```mermaid
sequenceDiagram
  participant J as Snapshot job
  participant D as Azure SQL
  participant P as Power BI
  participant G as Data gateway
  J->>D: 01:30 rebuild rpt tables for the last day, purge rows older than 2 years
  P->>G: 02:00 scheduled refresh
  G->>D: Read rpt tables only
  G-->>P: Import data
```

## 6. Data model
`rpt.DailyClaims` (date, channel, state, count) · `rpt.ReportingLag` (date, state, average and p90 days from loss to report) · `rpt.OpenClaimAging` (bucket, status: pending verification or unacknowledged) · `rpt.ClaimExport` (claim number, loss and report dates, channel, state, status). No names, contact details, or injury data in any `rpt` table (NFR-3). Two years kept (FR-5).

## 7. Non-functional mechanisms
| NFR | Mechanism | Where |
|---|---|---|
| NFR-1 | Daily build at 01:30 and refresh at 02:00 | Snapshot job, Power BI |
| NFR-2 | All reporting reads hit `rpt`, built once off-peak; intake p95 watched for a week after launch | Snapshot job, Data |
| NFR-3 | `rpt` tables exclude NPI by definition; the workspace is limited to the claims-ops security group; the gateway is the only path into the network | Data, Power BI, gateway |
| NFR-4 | Job failures and failed refreshes alert the FNOL on-call channel | Snapshot job, Power BI |

## 8. Baseline floor
Existing components keep the `fnol-intake` floor. New or raised by this change:

| Floor item | How it's met |
|---|---|
| *Capability (analytical store):* same classification and access controls as the source | No NPI in `rpt` or the Power BI dataset; access limited to the claims-ops group |
| *Capability (analytical store):* documented lineage | Claims tables → `rpt` tables (snapshot job) → Power BI dataset → reports; documented in the job's README |
| Secrets out of source; least privilege | The job uses a managed identity with read on source tables and write on `rpt`; the gateway uses a read-only SQL login stored in Key Vault |
| Patching and monitoring for the new VM | Azure Update Manager; VM health alerts (see review finding 1) |
| IaC | Bicep for the job, `rpt` migrations, and the VM |
| *Insurance:* third-party providers that receive claim data | Microsoft (Power BI) added to the provider inventory as receiving non-NPI claim aggregates |
| *Insurance:* retention | Two years in `rpt` and the dataset, within the 7-year claim retention policy |
| *Insurance:* audit | Power BI activity log forwarded to existing alerting |

## 9. Deployment
Same subscription, region, and environments as `fnol-intake`.

### Rollout
| Step | Change | Rollback |
|---|---|---|
| 1 | Migration adds the `rpt` schema and tables (additive only) | Drop the `rpt` schema |
| 2 | Deploy the snapshot job, schedule disabled; backfill two years in monthly batches off-peak; reconcile counts against the source | Truncate `rpt`; delete the job |
| 3 | Confirm assumption A-1, then deploy the gateway VM with Bicep and register the gateway | Delete the VM and the gateway registration |
| 4 | Publish the dataset and reports to a workspace limited to the claims-ops group; enable the job schedule | Unpublish the reports; disable the schedule |
| 5 | Watch intake p95 for a week (NFR-2) | Disable the schedule if p95 regresses |

## 10. Risks and open items
| ID | Risk / open item | Mitigation |
|---|---|---|
| R-1 | Assumption A-1 is wrong and the gateway needs capacity | Blocking check before step 3; if wrong, revisit ADR-0002 |
| R-2 | One gateway VM: a missed refresh if it is down | Accepted by NFR-4; alert on refresh failure |
| Q-1 | State acknowledgement deadlines for FR-3 | Compliance to supply; FR-3 is a Should |

## 11. Evolution path
- **Gateway cluster (second VM)** when missed refreshes happen more than once a month.
- **Read scale-out** (move to Business Critical) if the snapshot job measurably affects intake p95.
- **Fabric warehouse with ELT** when a second source system (the claims system) must be joined, or D2 reaches 2.
- **VNet data gateway** instead of the VM if the company licenses Fabric capacity for other reasons.
