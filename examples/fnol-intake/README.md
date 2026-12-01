# Example: FNOL intake and reporting (auto insurance)

Two Draftsman sessions in one project, as they'd sit in a real repository under `docs/design/`. They were refreshed for Draftsman 0.4 on 2026-12-01.

## 1. `fnol-intake`: a new system

A **First Notice of Loss** intake service: policyholders and agents report an auto accident, upload photos, and get a claim number.

> /draftsman:start Build a service where customers and agents report car accidents (first notice of loss), upload photos, and get a claim number. It has to check the policy in our policy admin system and send the claim to fraud scoring.

What to notice:

- **Scored T2 Standard (13), budget 10.** Microservices were offered but flagged: their unlock condition needs D6 ≥ 2, and this is one team.
- **Only the Azure and .NET options are shown**, because the stack was stated (C-1, C-2). Every option carries its **License** and **Source**; Entra ID is preferred partly because the company already licenses it through Microsoft 365 E5.
- **The insurance domain pack loaded**, so the floor includes regulator-notification support, a provider inventory, legal hold, claim lifecycle events, and injury-data classification. Items that don't apply (payments, consumer reports, AI) say why.
- **The review caught a domain gap:** claims are timestamped on submission, but nothing tracks the state **acknowledgement deadline** if the confirmation message fails.
- **Budget used: 8 / 10**, no overrides; no High findings.

Files: [`requirements.md`](docs/design/fnol-intake/requirements.md) · [`options.md`](docs/design/fnol-intake/options.md) · [`decisions/`](docs/design/fnol-intake/decisions/) · [`design.md`](docs/design/fnol-intake/design.md) · [`review.md`](docs/design/fnol-intake/review.md) · [`draftsman.json`](docs/design/fnol-intake/draftsman.json)

## 2. `fnol-reporting`: changing it with `/draftsman:evolve`

Claims-ops managers want reporting on the system above.

> /draftsman:evolve Our claims ops managers need daily dashboards on FNOL volume and timeliness, with CSV export. No new vendor contracts this year.

What to notice:

- **It started from the baseline, not a blank page.** `current-state.md` records the six existing components and their 8 points; only D1, D2, and D5 were re-scored, and none moved.
- **The budget counts what's already built:** 8 of 10 spent before the change, so the change had 2 points to work with.
- **It walked the analytics ladder from the bottom.** Reporting pages in the existing app (0) failed only because the team doesn't build UI. A warehouse (3) wasn't unlocked. A read replica needed a tier change. The recommendation, nightly snapshot tables plus Power BI, cost exactly 2.
- **Licensing decided between close options.** Power BI Pro came with the company's existing E5 licenses; the VNet data gateway was rejected because it needs new Premium or Fabric capacity.
- **Live research used trusted sources only.** Every cited URL is Microsoft Learn. One claim (whether the standard gateway needs extra licensing) isn't stated in Microsoft's docs, so it became **assumption A-1** that blocks a rollout step, instead of a guess.
- **The design marks every component Existing, Changed, or New** and has a rollout with a rollback for each step.

Files: [`current-state.md`](docs/design/fnol-reporting/current-state.md) · [`requirements.md`](docs/design/fnol-reporting/requirements.md) · [`options.md`](docs/design/fnol-reporting/options.md) · [`decisions/`](docs/design/fnol-reporting/decisions/) · [`design.md`](docs/design/fnol-reporting/design.md) · [`review.md`](docs/design/fnol-reporting/review.md) · [`draftsman.json`](docs/design/fnol-reporting/draftsman.json)
