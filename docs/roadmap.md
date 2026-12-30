# Roadmap

## Shipped

### 0.1 — 2026-09-16
- Seven-command workflow with gates and anti-drift rules
- Scale Profile, complexity budget, unlock conditions, baseline floor
- Surveyor, drafter, and inspector agents
- Adapters for Cursor, GitHub Copilot, and generic `AGENTS.md` tools
- Worked example: FNOL intake

### 0.2 — 2026-09-19
- Claude Code plugin and marketplace manifests (`/plugin marketplace add senthil-sekar/draftsman`)
- **Researcher** agent: live, dated best-practice lookup when `design-catalog` has no entry
- **Org tooling** discovery: the surveyor checks connected MCP tools for internal search, catalogs, and wikis before a design assumes a new build

### 0.3 — 2026-10-14
- **Stack-agnostic catalog**: provider tables in alphabetical order; requirements record a language/runtime and a cloud/hosting preference, and options show only the matching column
- **Frontend** decision (DP-11) with patterns and frameworks across nine ecosystems
- **Evals** (`npm run eval`): five cases from T0 to T4 plus brownfield, run with and without the plugin
- **Insurance domain pack**: scoring hints, floor additions, typical integrations
- **Brownfield mode**: `/draftsman:evolve` starts from the current system's profile and architecture

### 0.4 — 2026-10-14
- **Trusted sources**: live research restricted to official docs, architecture centers, standards bodies, and regulators, with `allowed_domains` on every search
- **Licensing in the catalog**: open source vs. commercial/SaaS columns, corrected labels, and dated, sourced licensing notes
- **Analytics and AI/ML** decision points (DP-15, DP-16), with capability-raised floor items
- **Evals** for one-line briefs and for the research path

## 0.5.0-rc.1 — release candidate

Implemented; all eleven offline Codex regression cases (including all four new cases) passed one live run each:
- **Team defaults**: optional `.draftsman/defaults.yaml` for approved stacks, existing licenses, denied technologies/licenses and preferences; policy-aware workflow and change requests.
- **AgentAtlas live topology**: connected discovery from the parent workflow, contract impact checks, proposed-design validation and provenance; fallback to local maps.
- **Regression coverage**: brownfield without a prior session, external over-built design review, team policy and clarification lock gate.

Before the stable release (see [release checklist](release.md)):
- Rerun the live-research case on a domain-restricted host. All eleven offline Codex cases passed (50/50 applicable graders, seven Claude-specific checks skipped).
- Exercise the connected AgentAtlas workflow end-to-end in a supported IDE. Direct MCP contract smoke test passed against AgentAtlas 1.0.1; this does not test agent behavior.

## Next

- **Enterprise architecture guardrails** beyond team defaults, and Codex-native support.
- **Payments and healthcare domain packs**, built the same way as the insurance pack and covered by evals from the start.

## Recurring

- **Licensing-notes refresh**: re-verify dated notes in `stacks.md` at least quarterly. Last refreshed 2026-12-01.

## Later
- **Export**: C4 model (Structurizr DSL) and draw.io from `design.md`
- Cost estimation per option using public cloud pricing APIs
- Team-level dashboards of design decisions across repositories
