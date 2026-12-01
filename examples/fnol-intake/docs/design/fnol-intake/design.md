# FNOL Intake Service: Design

Profile: T2 Standard · Budget used 8 / 10 · Decisions: ADR-0001 … ADR-0006 · Domain: insurance

## 1. Summary
A .NET 8 modular monolith on Azure Container Apps accepts loss reports through API Management. It verifies coverage through an anti-corruption layer over the on-premises policy system, stores claims in Azure SQL and photos in Blob Storage, and publishes `ClaimSubmitted` through a transactional outbox to Service Bus for fraud scoring and notifications.

## 2. Context diagram
```mermaid
flowchart LR
  ph([Policyholder]) --> fnol["FNOL Intake Service"]
  ag([Agent]) --> fnol
  fnol --> pas[("Policy Admin - SOAP, on-prem")]
  fnol --> fraud["Fraud Scoring"]
  fnol --> notify["Notification Service"]
```

## 3. Container / component view
```mermaid
flowchart TB
  apim["API Management<br/>NFR-4"] --> api
  subgraph aca["Azure Container Apps"]
    api["Intake API<br/>FR-1,FR-3,FR-4,FR-7"]
    policy["PolicyGateway module<br/>FR-2"]
    handoff["Handoff module<br/>FR-5,FR-6"]
    relay["Outbox relay<br/>NFR-3"]
    api --> policy
    api --> handoff
  end
  policy --> pas[("Policy Admin")]
  api --> sql[("Azure SQL<br/>FR-4,NFR-3")]
  api --> blob[("Blob Storage<br/>FR-3,NFR-6")]
  relay --> sql
  relay --> sb["Service Bus topic<br/>FR-5,FR-6"]
  sb --> fraud["Fraud Scoring"]
  sb --> notify["Notification Service"]
```

## 4. Components
| Component | Responsibility | Technology | Cost | Traces to |
|---|---|---|---|---|
| Intake API + modules | Loss reports, photos, claim numbers, status | ASP.NET Core 8 modular monolith | 2 | FR-1, FR-3, FR-4, FR-7 |
| Hosting | Run the API and relay, zone redundant | Azure Container Apps | 1 | NFR-1 |
| PolicyGateway (ACL) | Translate and call policy admin | .NET module + Polly | 1 | FR-2, C-3 |
| Data | Claims and outbox; photos | Azure SQL; Blob Storage | 1 | FR-3, FR-4, NFR-3, NFR-6 |
| Messaging | `ClaimSubmitted` fan-out | Service Bus topic + outbox relay | 2 | FR-5, FR-6, NFR-3 |
| Edge and identity | Throttling, auth, audit | API Management; Entra External ID / Entra ID | 1 | NFR-4 |
| **Total** | | | **8** | |

## 5. Key flows
### Flow 1: Submit a loss report (FR-1, FR-2, FR-4, FR-5)
```mermaid
sequenceDiagram
  participant C as Client
  participant A as Intake API
  participant P as PolicyGateway
  participant D as Azure SQL
  participant R as Outbox relay
  participant S as Service Bus
  C->>A: POST /claims with Idempotency-Key
  A->>P: Verify coverage
  P-->>A: Covered
  A->>D: Insert claim and outbox row in one transaction
  A-->>C: 201 Created with claim number
  R->>D: Poll outbox
  R->>S: Publish ClaimSubmitted
  R->>D: Mark sent
```

### Flow 2: Upload photos (FR-3)
The API issues a short-lived, write-only SAS URL per photo. The client uploads directly to Blob Storage, and the API records the blob reference.

## 6. Data model
`Claim` (claim number, policy number, loss date, location, status, legal hold flag) · `ClaimEvent` (claim number, event, timestamp: submitted, verified, handed off) · `Party` (injury details classified as the most sensitive tier) · `Vehicle` · `Photo` (blob URI) · `OutboxMessage`. The Intake module owns all of them; PolicyGateway stores nothing. The policy admin system remains the system of record for policies.

## 7. Non-functional mechanisms
| NFR | Mechanism | Where |
|---|---|---|
| NFR-1 | Zone-redundant Container Apps and SQL; health probes | Hosting, Data |
| NFR-2 | The synchronous path makes one policy call with an 800 ms timeout; photos bypass the API | API, PolicyGateway |
| NFR-3 | Idempotency keys; outbox written in the same transaction; Service Bus duplicate detection | API, Data, Messaging |
| NFR-4 | TDE and Blob encryption; PII field classification; APIM and SQL audit logs; Entra auth | Edge, Data |
| NFR-5 | SQL point-in-time restore (RPO ≤ 5 min); Blob soft delete; IaC redeploy (RTO 1 h) | Data, Deployment |
| NFR-6 | Blob lifecycle policy and SQL retention job, 7 years | Data |

## 8. Baseline floor
| Floor item | How it's met |
|---|---|
| Secrets out of source | Key Vault + managed identities |
| TLS | APIM and Container Apps ingress, HTTPS only |
| CI/CD with tests; IaC | GitHub Actions; Bicep |
| Structured logs, tracing, metrics | OpenTelemetry → Application Insights |
| Health endpoint; alerting on SLO | `/health`; availability and p95 alerts |
| Backups; tested restore | SQL PITR; quarterly restore drill |
| Zone redundancy; timeouts, retries, circuit breakers | Container Apps and SQL zone redundant; Polly in PolicyGateway |
| Idempotency; outbox | See NFR-3 |
| Encryption at rest; PII classification; least privilege | See NFR-4; managed identities with scoped roles |
| Audit logging; retention; access reviews | See NFR-4 and NFR-6; quarterly Entra access reviews |
| Versioned contracts; timeouts on outbound calls | `/v1` routes; 800 ms policy timeout |
| ACL for legacy; dead-letter handling; contract tests | PolicyGateway; dead-letter alerts; Pact tests with fraud scoring |
| Dev and prod environments, gated prod deploys | GitHub environments with approval |
| *Insurance:* audit trail of NPI access | See NFR-4: APIM and SQL audit logs |
| *Insurance:* security event detection fast enough for regulator notification | Defender for Cloud (already licensed) and Application Insights alerts route to on-call; the incident runbook includes the 72-hour regulator-notification step |
| *Insurance:* third-party providers that receive NPI | Fraud scoring and notification services added to the security program's provider inventory, with the fields each receives |
| *Insurance:* retention and legal hold | 7-year lifecycle (NFR-6); the `Claim` legal hold flag suspends deletion |
| *Insurance:* timestamped claim lifecycle events | `ClaimEvent` history (submitted, verified, handed off) |
| *Insurance:* referral path to fraud review | FR-5: every claim goes to fraud scoring |
| *Insurance:* medical and injury details as the most sensitive tier | `Party` injury fields classified highest; excluded from notifications and logs |
| *Insurance:* effective-dated policy data | Coverage is checked against the policy as of the loss date, from the policy admin system of record (FR-2) |
| *Insurance, not applicable* | No claim payments (OFAC, authority limits), no consumer reports or rating, no AI in this service: fraud scoring is an external service with its own floor |

## 9. Deployment
Single region (East US 2) with availability zones. Environments: dev and prod. Bicep modules per resource group; GitHub Actions builds, tests, and deploys, with a manual approval gate for prod.

## 10. Risks and open items
| ID | Risk / open item | Mitigation |
|---|---|---|
| R-1 | Catastrophe events spike load (A-1) | Container Apps autoscale; load test at 10x before storm season |
| R-2 | A policy admin outage blocks submissions | Accept the report as "pending verification" when the circuit is open |
| Q-1 | Fraud scoring may need photos | Add the blob reference to `ClaimSubmitted` if confirmed |

## 11. Evolution path
- **Split `Handoff` into its own service** when a second team owns fraud integration (D6 → 2).
- **Add a cache for policy lookups** when policy calls exceed 50% of submit latency.
- **Add a second region (active-passive)** if the availability target rises to 99.95% (D3 → 3).
