# FNOL Intake Service: Current state

> Baseline for change session `fnol-reporting`. Source: Draftsman session `fnol-intake`.

## 1. Scale Profile (as-is)
```
D1 Load 1 | D2 Data 1 | D3 Avail 2 | D4 Consist 2 | D5 Compl 2 | D6 Team 1 | D7 Integr 2 | D8 Life 2
Total 13 → T2 Standard
```

## 2. Components (as-is)
| Component | Responsibility | Technology | Cost | Evidence |
|---|---|---|---|---|
| Intake API + modules | Loss reports, photos, claim numbers, status | ASP.NET Core 8 modular monolith | 2 | `fnol-intake/design.md` §4, ADR-0001 |
| Hosting | Run the API and the outbox relay, zone redundant | Azure Container Apps | 1 | §4, ADR-0002 |
| PolicyGateway (ACL) | Translate and call policy admin | .NET module + Polly | 1 | §4, ADR-0005 |
| Data | Claims, claim events, and outbox; photos | Azure SQL Database (General Purpose, zone redundant); Blob Storage | 1 | §4, ADR-0003 |
| Messaging | `ClaimSubmitted` fan-out | Service Bus topic + outbox relay | 2 | §4, ADR-0004 |
| Edge and identity | Throttling, auth, audit | API Management; Entra External ID / Entra ID | 1 | §4, ADR-0006 |

**Baseline spent:** 8 points

## 3. Systems of record
| Entity | Owned by |
|---|---|
| Policy | Policy admin system (on-premises, SOAP) |
| Claim (at intake), claim events, photos | FNOL Intake (this system) |
| Fraud score | Fraud scoring service |

## 4. Constraints and known debt
| ID | Item | Impact on the change |
|---|---|---|
| CS-1 | Azure SQL is the General Purpose tier and reachable only through a private endpoint (confirmed with the team) | No built-in read scale-out on this tier; any reporting tool needs a path into the virtual network |
| CS-2 | The FNOL team doesn't build UI; the apps are owned by another team (`fnol-intake` scope) | Reports can't be pages in an FNOL-owned front end |
| CS-3 | Open review findings in `fnol-intake`: re-verification of pending claims (FR-8) and acknowledgement tracking | Reporting can surface both, but doesn't fix them |
