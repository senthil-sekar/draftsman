# FNOL Reporting: Options

Profile: T2 Standard · Budget 10 · Baseline spent 8 · **Remaining 2** · Mode: evolve from `fnol-intake` · Stack: Azure, .NET 8

Only DP-15 is raised; the change touches no other decision point. Options citing a URL were checked by the `researcher` against trusted sources (Microsoft Learn only) and their costs are marked **estimated** where the catalog has no entry.

## DP-15 Analytics and reporting

### Option A: Reporting pages in the existing Intake app over SQL views (extend what exists)
- **Fit:** Weak. The cheapest data path, but dashboards need a UI and the FNOL team doesn't build UI (C-3).
- **Cost:** 0 · **Pros:** nothing new to run · **Cons:** UI work the team doesn't own; every new chart is a code change · **Team fit:** weak for UI · **License:** n/a (existing app) · **Source:** design-catalog · **Traces to:** FR-1..FR-5

### Option B: Nightly snapshot tables in the existing Azure SQL + Power BI Pro through a standard on-premises data gateway  ⭐ Recommended
- **Fit:** Strong. No UI work (C-3), no new contract (C-2), refresh off-peak (NFR-2), daily data meets NFR-1.
- **Cost:** 0 (snapshot tables in the existing database) + 1 (BI tool) + 1 (gateway VM, **estimated**, not in design-catalog) = **2**, exactly the remaining budget
- **Pros:** self-service dashboards and CSV export (FR-4) with licenses the company already pays for · **Cons:** a small Windows VM to patch and monitor; depends on assumption A-1 · **Team fit:** good; SQL views and a scheduled .NET job
- **License:** Power BI Pro, included in Microsoft 365 E5 (existing license)
- **Source:** design-catalog (pattern and cost); licensing: [Power BI licensing guide](https://learn.microsoft.com/en-us/fabric/enterprise/powerbi/service-admin-power-bi-licensing) (2026-12-01); gateway placement: [gateway deployment guidance](https://learn.microsoft.com/en-us/power-bi/connect-data/service-gateway-deployment-guidance) (2026-12-01)
- **Traces to:** FR-1..FR-5, NFR-1..NFR-4

### Option C: Power BI through a virtual network (VNet) data gateway
- **Fit:** Poor. Avoids the VM, but VNet data gateways need a Power BI Premium or Fabric capacity: a new license contract, ruled out by C-2.
- **Cost:** 1 (**estimated**) · **License:** requires Premium (A4+ or P SKU) or Fabric (F SKU) capacity · **Source:** [VNet data gateway requirements](https://learn.microsoft.com/en-us/data-integration/vnet/use-data-gateways-sources-power-bi) (2026-12-01)

### Option D: A read replica for reporting
- **Fit:** Not needed. Read scale-out isn't available on the General Purpose tier (CS-1); it would mean moving to Business Critical or adding a geo-replica. The nightly snapshot already keeps reporting off the intake path (NFR-2).
- **Cost:** 1 + a tier change · **License:** managed cloud service · **Source:** design-catalog; tier support: [read scale-out](https://learn.microsoft.com/en-us/azure/azure-sql/database/read-scale-out?view=azuresql) (2026-12-01)

### Option E: Fabric warehouse with ELT pipelines
- **Fit:** Poor. ⚠ Unlock condition not met: one source system and D2 = 1. Over budget (8 + 3 > 10) with no requirement forcing it.
- **Cost:** 3 · **License:** requires Fabric capacity (new contract, C-2) · **Source:** design-catalog

**Why the recommendation:** B is the cheapest option that needs no UI work (C-3) and no new contract (C-2), and it spends exactly the 2 remaining points. A is cheaper but fails C-3; C, D, and E each add cost or a contract no requirement justifies.

## Not needed
| Decision point | Why it doesn't apply |
|---|---|
| DP-1 … DP-14 | Unchanged; existing components in `current-state.md` |
| DP-16 AI and ML | No prediction or generation requirement |
