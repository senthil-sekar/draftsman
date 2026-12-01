# FNOL Intake Service: Options

Profile: T2 Standard · Budget 10 points · Spikes: none · Stack: .NET 8 on Azure (C-1, C-2), so only the Azure and .NET options from `stacks.md` are shown

All options below come from `design-catalog` (`Source: design-catalog`). Patterns (DP-1, DP-8) carry no license; products do.

## DP-1 Architecture style

### Option A: Layered monolith
- **Fit:** Adequate. Cheapest, but three integrations and distinct areas (intake, policy, hand-off) benefit from module boundaries.
- **Cost:** 1 · **Pros:** simplest · **Cons:** boundaries erode · **Team fit:** strong · **License:** n/a (pattern) · **Source:** design-catalog · **Traces to:** FR-1..FR-7

### Option B: Modular monolith  ⭐ Recommended
- **Fit:** Strong. One team (D6=1) with clear sub-domains.
- **Cost:** 2 · **Pros:** one deployable; clean seams to split later · **Cons:** needs enforced module rules · **Team fit:** strong · **License:** n/a (pattern) · **Source:** design-catalog · **Traces to:** FR-1..FR-7

### Option C: Microservices
- **Fit:** Poor. ⚠ Unlock condition not met (needs D6 ≥ 2).
- **Cost:** 6 · **Pros:** independent scaling · **Cons:** distributed ops for one team · **License:** n/a (pattern) · **Source:** design-catalog · **Traces to:** none that require it

**Why the recommendation:** Option B gives the boundaries FR-2/FR-5 integrations need at 2 points; C spends 60% of the budget on a problem this team doesn't have.

## DP-2 Compute / hosting
- **A: App Service** (1) — simple; fewer options for background workers. License: managed cloud service.
- **B: Azure Container Apps (1)** ⭐ — runs the API and the outbox relay as separate scalable containers; zone redundancy for NFR-1. License: managed cloud service (consumption billing).
- **C: AKS** (4) — ⚠ unlock condition not met (no platform team). License: managed cloud service.

## DP-3 Primary data store
- **A: Azure SQL Database + Blob Storage (1)** ⭐ — ACID for NFR-3; outbox in the same transaction; Blob for FR-3 photos. License: managed cloud service.
- **B: Cosmos DB + Blob** (3) — flexible schema, but cross-document transactions are limited and the team knows SQL. License: managed cloud service.

## DP-6 Async messaging
- **A: Storage Queues** (2) — cheap, but no sessions, weaker dead-lettering. License: managed cloud service.
- **B: Service Bus + outbox (2)** ⭐ — dead-lettering, duplicate detection for NFR-3, topics for fraud and notifications (FR-5, FR-6). License: managed cloud service. The outbox relay is plain .NET code; MassTransit was not chosen, so v9's commercial license doesn't apply.
- **C: Event Hubs** (4) — ⚠ unlock condition not met (D1 < 2, 2 consumers). License: managed cloud service.

## DP-8 Legacy integration
- **A: Anti-corruption layer module (1)** ⭐ — isolates the SOAP model (C-3). License: n/a (pattern).
- **B: Call SOAP directly from intake** (0) — leaks the legacy model into the domain. License: n/a (pattern).

## DP-4/DP-5 API and identity
- **A: REST behind API Management; Entra External ID for customers, Entra ID for agents, managed identities (1)** ⭐ — two external clients, throttling, audit at the edge. License: managed cloud services; Entra ID is already licensed through Microsoft 365 E5 (existing license, preferred).
- **B: REST without a gateway** (0) — fine for one client; weaker for the mobile app's key management.

## Not needed
| Decision point | Why it doesn't apply |
|---|---|
| DP-7 Caching | No read-heavy path; NFR-2 met without it |
| DP-9 Workflow engine | Hand-off is a single async step, not a long-running process |
| DP-10 Search | No search requirement |
| DP-11 Frontend | UI owned by another team (scope) |
| DP-15 Analytics and reporting | No reporting requirement in v1 (added later by the `fnol-reporting` evolve session) |
| DP-16 AI and ML | Fraud scoring is an existing external service; FNOL only hands off to it |
