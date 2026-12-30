# Draftsman

**Guided, right-sized system design for AI coding agents.**

![Draftsman overview: a rough idea flows through start, clarify, options, decide, doc, and review. A Scale Profile sets the tier and complexity budget, the example spends 8 of 10 points with microservices rejected, and the review verdict is right-sized. On a one-line brief, the bare model over-built in 3 of 3 eval runs; with Draftsman, 0 of 3.](docs/images/draftsman-overview.svg)

Draftsman is a plugin for AI IDEs (Claude Code, Cursor, GitHub Copilot, and others) that turns a rough idea into a right-sized system design. It asks drill-down questions, recommends stacks and patterns with explained trade-offs, lets you decide, and produces requirements, ADRs, design docs, and diagrams. The result is neither over-engineered nor under-engineered.

## Why

- A single prompt rarely produces a design that fits your requirements.
- Adding more context doesn't fix it: agents drift toward designs that are too big or too small.
- Good results depend on expert prompt-writing that most developers don't have time to learn.
- Agents pick technologies silently, without saying why or what the alternatives were.

Draftsman replaces the one-shot prompt with a structured workflow and a scoring model that the agent has to follow.

## How it works

```mermaid
flowchart LR
  S["start<br/>brief + repo survey"] --> C["clarify<br/>questions → Scale Profile"]
  C -->|lock| O["options<br/>trade-offs per decision"]
  O --> D["decide<br/>ADR + budget"]
  D --> O
  D -->|all decided| G["doc<br/>design + diagrams"]
  G --> R["review<br/>over / under / drift"]
  R -->|fixes| D
```

| Step | Command | What you get |
|---|---|---|
| 1 | `/draftsman:start <idea>` | A session folder, a repo survey, and a playback of what the agent understood |
| 2 | `/draftsman:clarify` | Up to 4 rounds of focused questions, a scored **Scale Profile**, and locked requirements |
| 3 | `/draftsman:options` | 2–3 options per relevant decision, each with fit, cost, pros, cons, and a recommendation |
| 4 | `/draftsman:decide` | An ADR for each choice, with the complexity budget updated |
| 5 | `/draftsman:doc` | `design.md` with Mermaid diagrams, traceability, NFR mechanisms, and an evolution path |
| 6 | `/draftsman:review` | A right-size verdict with concrete fixes |
| any | `/draftsman:status` | Where the session stands and what to run next |
| — | `/draftsman:evolve <change>` | The same flow for **changing an existing system**: it starts from the current profile and architecture, and marks every component Existing, Changed, or New |

`/draftsman:start` flows straight into `clarify`, and `options` records decisions as you go, so most sessions need only `start`, `doc`, and `review`. If your idea extends a system already in the repo, `start` hands off to `evolve`.

## The right-sizing model

Draftsman scores 8 dimensions from 0 to 3: **load, data, availability, consistency, compliance, team, integration, lifespan**. The total maps to a tier:

| Tier | Score | Complexity budget |
|---|---|---|
| T0 Prototype | 0–4 | 3 |
| T1 Simple | 5–9 | 6 |
| T2 Standard | 10–14 | 10 |
| T3 Scaled | 15–19 | 16 |
| T4 Critical | 20–24 | 24 |

Three rules follow from the score:

- **Complexity budget.** Every pattern and technology has a cost (a modular monolith is 2, microservices are 6, event sourcing is 5). Going over budget needs an ADR that names the requirement forcing it.
- **Unlock conditions.** Some patterns are flagged unless the profile justifies them. For example, microservices need at least 2 teams and either real load or a wide integration surface.
- **Baseline floor.** The minimum a design must include: secrets management, CI/CD, observability, backups, idempotency, audit logging, and more, raised by tier and by individual scores. Floor items are never cut to save budget.

Two laws drive the review:

1. **Every component traces to a requirement.** Otherwise it's over-engineering.
2. **Every requirement traces to a mechanism.** Otherwise it's under-engineering.

**No default stack.** Draftsman never assumes a language or cloud. It uses what it finds in your repo or what you tell it, shows only the matching options, and compares across ecosystems when you have no preference. Every option states its license (open source, managed cloud, commercial, SaaS, or source-available), and Draftsman prefers tools your organization already licenses over new contracts.

**Domain packs** add industry-specific scoring hints and floor items. The **insurance** pack covers effective-dated policies, reproducible rating, consumer-report rules, claims deadlines, OFAC screening, and regulator notification. It loads automatically when the brief involves policies, claims, or premiums. It's a design checklist, not legal advice.

## Install

### Claude Code

```
/plugin marketplace add senthil-sekar/draftsman
/plugin install draftsman@draftsman
```

Or from a terminal:

```bash
claude plugin marketplace add senthil-sekar/draftsman
claude plugin install draftsman@draftsman
```

### Cursor, GitHub Copilot, and other agents

Clone this repo, then generate the files into your project (requires Node.js 18+, no packages to install):

```bash
node scripts/build-adapters.mjs --target cursor  --out /path/to/your/project
node scripts/build-adapters.mjs --target copilot --out /path/to/your/project
node scripts/build-adapters.mjs --target generic --out /path/to/your/project
```

| Target | Commands | Rules |
|---|---|---|
| `cursor` | `.cursor/commands/draftsman-*.md` → `/draftsman-start` … | `.cursor/rules/draftsman.mdc` |
| `copilot` | `.github/prompts/draftsman-*.prompt.md` → `/draftsman-start` … | `.github/instructions/draftsman.instructions.md` |
| `generic` | `.draftsman/commands/*.md` | `.draftsman/AGENTS.snippet.md` (paste into `AGENTS.md`) |

See [docs/adapters.md](docs/adapters.md) for what changes outside Claude Code.

## Example

[`examples/fnol-intake`](examples/fnol-intake) holds two complete sessions for an auto insurer:

- **`fnol-intake`** designs a first-notice-of-loss service. It scored **T2 Standard**, turned down microservices because their unlock condition wasn't met, applied the insurance domain pack, and finished at **8 of 10** budget points with a **RIGHT-SIZED** verdict.
- **`fnol-reporting`** adds reporting to it with `/draftsman:evolve`. It starts from the existing 8 points, walks the analytics ladder from the bottom, picks Power BI on licenses the company already has over a new warehouse, cites only Microsoft Learn, and fits the remaining 2 points exactly.

## What's inside

```
.claude-plugin/     plugin.json, marketplace.json
skills/             start, clarify, options, decide, doc, review, status, evolve (commands)
                    rightsizing, design-catalog, domain-insurance (background knowledge)
agents/             surveyor (repo + org-tooling scan), researcher (live best-practice lookup),
                    drafter (design author), inspector (independent reviewer)
rules/              workflow gates, anti-drift, team defaults, connected discovery
templates/          requirements, options, ADR, design, review, current state, session state
scripts/            validate.mjs, build-adapters.mjs
evals/              right-sizing regression cases for `claude plugin eval`
examples/           fnol-intake
```

Session files are written to `docs/design/<slug>/` in your project, so designs are reviewed and versioned like code.

## Team defaults

Copy [templates/defaults.example.yaml](templates/defaults.example.yaml) to your project's `.draftsman/defaults.yaml`, then edit it for your organization. The same path works for every adapter.

- Preferences (language, cloud, domain) pre-fill unanswered questions; existing stack facts and explicit answers take precedence.
- Approved languages/clouds and banned technologies/licenses are hard constraints on new decisions, recorded in locked requirements. Existing licenses are reuse candidates, not automatically verified entitlements.
- If policy changes after lock or conflicts with a proposed decision, Draftsman raises a change request. Policy checks are agent-guided, not a deterministic security or compliance enforcement engine.

See [team-defaults.md](rules/team-defaults.md) for the supported keys and conflict rules.

## Works with AgentAtlas

Connect the [AgentAtlas](https://github.com/senthil-sekar/agent-atlas) MCP server to your IDE. Draftsman queries the connected map from the main workflow, checks relevant services and contracts with `pack_context` and `impact_of_change`, and checks proposed topology with `validate_design` when available. Results and limitations are recorded in the session. If MCP is absent or inaccessible, it uses `SYSTEM.md`, `.agentatlas/atlas.yaml` and repository evidence. No server is installed automatically; live queries reflect the available map, not necessarily current deployed state.

See [discovery.md](rules/discovery.md) for the integration and fallback behavior.

## Beyond the repo

Two things keep Draftsman from designing in a vacuum:

- **Org tooling.** Before proposing something new, the main workflow checks whether any connected MCP tool looks like an internal search, catalog, or wiki, and queries it for an existing solution. If none is connected, it asks once instead of assuming a build is needed.
- **Live research.** `design-catalog` is a hand-curated, versioned reference — it can go stale. When `/draftsman:options` hits a decision point the catalog doesn't cover, or the user asks to double-check current practice, the `researcher` agent looks it up instead of guessing from training data. It uses **only verified, trusted sources**, listed in [`trusted-sources.md`](skills/design-catalog/references/trusted-sources.md): official vendor and project documentation (for facts about their own products only), cloud architecture centers, standards bodies, and regulators. Every search is restricted with `allowed_domains`. Blogs, forums, listicles, and vendor "X vs Y" pages are excluded. If no trusted source covers a claim, the claim is dropped. Every researched option is marked **estimated** and cites its source and date. To add your organization's own trusted domains, create `.draftsman/trusted-sources.md` in your project.

## Development

```bash
npm run validate          # structural checks, including eval cases (no dependencies)
npm run test:smoke        # offline adapter and eval fixture regressions
npm run test:atlas -- ../agent-atlas # optional: built AgentAtlas checkout with dependencies
npm run build:adapters    # generate all adapters into ./dist
npm run eval:codex        # four v0.5 behavior evals using Codex/ChatGPT login
npm run eval:codex -- --suite legacy  # seven older offline cases
npm run eval:quick        # right-sizing evals: 1 run per case, plugin only
npm run eval              # full evals: 3 runs per case, with and without the plugin
claude plugin validate . --strict
claude --plugin-dir .     # try the plugin locally
```

See [evals/README.md](evals/README.md) for what each eval case checks and how to read the scores.

See [CONTRIBUTING.md](CONTRIBUTING.md), the [roadmap](docs/roadmap.md), and the [release checklist](docs/release.md).

## License

MIT
