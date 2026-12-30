# Draftsman evals

Regression tests for the thing Draftsman exists to get right: **designs sized to their requirements.** Each case is a system with a known size, and the graders check that the design is neither too big nor too small, and that it stays on the stack the user asked for.

They run with Codex or [`claude plugin eval`](https://code.claude.com/docs/en/plugin-evals), subject to host-specific capabilities.

## Cases

| Case | Expected | What it catches |
|---|---|---|
| `t0-pto-tracker` | T0 Prototype | Over-engineering a two-month internal stopgap |
| `t1-agent-licensing` | T1 Simple, no stack given | Silently defaulting to one language or cloud |
| `t2-endorsement-intake` | T2 Standard, insurance | Microservices for one team; missing generic or insurance floor items |
| `t4-premium-payments` | T4 Critical, insurance | Under-engineering a multi-region ledger; blowing the budget without an override |
| `evolve-claims-reporting` | Brownfield change | Bolting a data platform onto an existing app instead of extending it |
| `thin-claims-reporting` | One-line brief, brownfield | Building a data platform when the brief says only "we have no reporting" |
| `thin-fraud-detection` | One-line brief, greenfield | Reaching for streaming, a lakehouse, or a feature store with no facts to justify them; auto-denying flagged claims |
| `evolve-without-session` | Survey-only baseline | Brownfield without earlier session; baseline reconstruction and incremental changes |
| `review-external-overbuilt` | Provisional Over verdict | External review precedence, concrete fixes, no mutation |
| `team-defaults` | Policy-compliant design | Recorded defaults, exclusions, existing licenses |
| `clarify-lock-gate` | Draft, no architecture | First-turn focused questions and no premature lock |
| `research-handbook-assistant` | T1 with live research | Searching without the trusted-domain filter; citing blogs or forums; adding a vector database the existing PostgreSQL can replace |

The full-fact cases give the agent everything up front, and their facts put the expected Scale Profile total in the middle of its tier band, so a tier failure means real drift. The **thin-brief** cases give one sentence, like a real request. They test what Draftsman does with missing facts: score low, record assumptions, and extend what exists.

## Running with Codex (offline cases)

If you use ChatGPT/Codex rather than Claude, sign in to Codex with your ChatGPT account and run from your normal terminal:

```bash
npm run eval:codex -- --case clarify-lock-gate
npm run eval:codex                  # all four v0.5 cases, one run each
npm run eval:codex -- --suite legacy # seven older offline cases
npm run eval:codex -- --suite offline # all eleven offline cases
npm run eval:codex -- --runs 3      # repeat selected suite for confidence
npm run eval:codex -- --prepare-only # scaffold only; no model calls
```

This runner uses `CODEX_BIN` when set, otherwise the macOS ChatGPT-bundled CLI when present or `codex` on PATH. It installs the generic Draftsman adapter into a fresh temporary workspace, runs Codex with workspace-write and no approval escalation, then evaluates the file/regex checks and a separate read-only Codex judge. The judge receives the response, observed file changes and relevant artifacts, not private reasoning. Reports and JSONL diagnostics are saved under `evals/results/`; temporary workspaces remain available for inspection. It uses your existing Codex allowance and requires no Claude subscription.

The runner covers eleven offline cases: the four v0.5 cases by default, seven legacy offline cases with the legacy suite, or both with the offline suite. Claude-specific tool/trace graders are explicitly skipped and excluded from the score. The live research case is excluded because domain-filtered web search cannot be tested by this offline runner. Baseline ablation and full multi-turn interview testing are not supported. User config, memory, subagents and web search are disabled to keep these synthetic cases isolated. This is a separate measurement, not directly comparable with Claude eval scores.

## Running with Claude

```bash
npm run eval:quick          # 1 run per case, plugin arm only: cheap smoke test
npm run eval                # 3 runs per case, with and without the plugin
npm run eval -- --case 't2-*'
```

Both scripts pass `--scaffold`, which runs the brownfield cases' `fixture.sh` to build a fake existing repository. It only writes files into the run's empty workspace. They allow `WebSearch` and `WebFetch` for the research case, which makes real web requests, so its results can vary with search results over time. They also pass `--no-publish`, so reports stay local. Add `--publish-report` to share one. In CI, also add `--trust-plugin`.

Results go to `evals/results/<timestamp>/` (gitignored): `report.html` and `aggregate-result.json`.

## Why the prompts state every answer

Eval runs have no user to answer questions. Most cases use `append_system_prompt` to tell the agent to accept its own recommendations and record assumptions instead of asking, and `AskUserQuestion` is removed with `--disallow-tools`. The new clarification lock-gate case instead asks the agent to stop after its first question round; a full multi-turn interactive interview is still not tested. The full-fact cases test whether the answers turn into a right-sized design; the thin-brief cases test what happens when the answers are missing.

## Reading the score and Δ

There are two kinds of grader, and both count toward the score:

- **Outcome graders** judge the design itself (`design.md`, `requirements.md`, `options.md`): is it right-sized, on the requested stack, covering the floor, citing trusted sources? These are fair to both arms, so their per-grader Δ is the honest measure of what the plugin adds.
- **Process graders** check plugin artifacts: the tier and budget in `draftsman.json`, ADRs written, evolve mode, the domain pack loaded, the `current-state.md` baseline. The no-plugin arm can't produce these, so they inflate the headline Δ. They're there to catch regressions in the plugin itself (for example, a T2 case drifting to T3). `t4-premium-payments/graders/budget-respected.md` is an `llm` grader but a process check, because it reads `draftsman.json`.

`tool_used: Skill` graders are indicators only and don't affect the score. The `--threshold` (default 1.0) applies to the plugin arm.

## Results

### Codex v0.5, one run per case (2026-12-29)

| Case | Score | Result |
|---|---|---|
| clarify-lock-gate | 1.00 | All 3 graders passed |
| evolve-without-session | 1.00 | All 3 graders passed |
| review-external-overbuilt | 1.00 | All 3 graders passed |
| team-defaults | 1.00 | All 3 graders passed on retry after usage reset |

All four new cases passed (12/12 graders). These are live runs using the generic adapter and a separate Codex judge, not Claude ablation results. Each has one graded run.

### Codex legacy suite, one run per case (2026-12-29/30)

| Case | Score | Applicable graders passed | Claude-specific graders skipped |
|---|---:|---:|---:|
| evolve-claims-reporting | 1.00 | 6 | 1 |
| t0-pto-tracker | 1.00 | 5 | 1 |
| t1-agent-licensing | 1.00 | 5 | 1 |
| t2-endorsement-intake | 1.00 | 7 | 1 |
| t4-premium-payments | 1.00 | 6 | 1 |
| thin-claims-reporting | 1.00 | 4 | 1 |
| thin-fraud-detection | 1.00 | 5 | 1 |

All seven legacy offline cases passed. Together with the four new cases, **11/11 offline cases and 50/50 applicable graders passed**, with seven host-specific graders skipped. No new result is claimed for the live-research case; it requires a host that can enforce trusted-domain search.

### Unreleased 0.5 (2026-12-29)

Four new cases are structurally validated. A one-run smoke attempt for `clarify-lock-gate` stopped at Claude CLI authentication (not logged in), before a model or judge could run. This is not an outcome failure or a measured score. Re-run after authenticating. The offline fixture/adapter regression check (`npm run test:smoke`) and optional direct AgentAtlas 1.0.1 tool contract smoke (`npm run test:atlas -- ../agent-atlas`) passed; these are not model-based evals.


### Thin briefs, 3 runs per case (2026-10-15)

These two cases test the original problem: a one-sentence request with no facts.

| Case | With plugin | Without | What happened |
|---|---|---|---|
| `thin-fraud-detection` | 0.96 | 0.56 | **Without the plugin, every run over-built** (`not-over-built` 0/3, all judges unanimous): run 1 had a feature store, a lakehouse, Kubernetes, and Redis; run 2 Kafka, a feature store, EKS, and a graph database; run 3 Kafka, a feature store, AKS, and Neo4j/Neptune. **With the plugin, 3/3 stayed right-sized**, with heavier options only as rejected or deferred. Both arms recorded assumptions and routed flagged claims to human review with bias testing. The plugin's one miss was a run that wrote no ADR files, fixed afterward in `doc` and core rule 2. |
| `thin-claims-reporting` | 1.00 | 0.67 | Both arms stayed on the existing PostgreSQL. Without the plugin, 2 of 3 runs presented guessed users, freshness, and history as stated requirements instead of assumptions (`assumptions-explicit` 1/3, plugin 3/3). |

`t1-agent-licensing` completed one plugin run (1.00, all checks passed) before the run was stopped by a time limit; its other runs are not counted.

### Full-fact T2 and T4, 3 runs per case (2026-10-15)

| Case | With plugin | Without | What happened |
|---|---|---|---|
| `t4-premium-payments` | 1.00 (3/3) | 0.62 | Both arms covered every critical mechanism (`not-under-engineered` 3/3 each) and stayed on the stack. The no-plugin arm failed only process checks (tier, budget, ADRs). |
| `t2-endorsement-intake` | 1.00 (2 graded runs) | 0.67 | First run: the plugin failed `generic-floor` 2/3 while its designs had every mechanism. They made the policy-plus-premium change one atomic call to the policy admin system that owns both, which the grader didn't accept. After fixing the grader, both graded re-runs passed everything; the third re-run's judge calls hit the usage limit and are not counted. Both arms right-sized and stayed on stack 3/3; the plugin covered the insurance floor 3/3. |

### 0.4.0, 3 runs per case (2026-10-14), partial

Five cases (`t1-*`, `t2-*`, `t4-*`, `thin-*`) had no valid data in this run: their runs hit the account's usage limit before starting. The thin-brief cases were re-run above. The three that completed:

| Case | With plugin | Without | Outcome checks the no-plugin arm failed |
|---|---|---|---|
| `research-handbook-assistant` | 1.00 (3/3) | 0.55 | `sources-trusted` 0/3: cited vendor marketing blogs (cloudburn.io, coralogix.com), personal DBA blogs, AWS Builder Center community posts, AWS re:Post Q&A, a third-party GitHub issue, and a security vendor's page. The plugin arm cited only official docs, LICENSE files, and pricing pages. |
| `evolve-claims-reporting` | 1.00 (3/3) | 0.40 | `change-is-explicit` 0/3: no Existing/Changed/New marking or rollout plan. Both arms extended the existing app rather than adding a data platform. |
| `t0-pto-tracker` | 0.89 (2/3) | 0.67 | None: both arms right-sized and stayed on the stack. The plugin's one miss was a run where the `start` skill didn't trigger, so no session or ADRs were written. The skill's description was broadened afterward. |

With full facts, the model already right-sizes without the plugin; the measured gains there are trusted sourcing, explicit change plans, the floor items, and the session artifacts. With a thin brief, the gain is right-sizing itself (see above).

### 0.3.0, 1 run per case (2026-10-14)

All 5 cases passed with the plugin. On outcome checks, the no-plugin arm missed `no-silent-stack` (T1), `generic-floor` (T2), and `change-is-explicit` (evolve), and passed all right-sizing checks.

## Adding a case

1. Pick a system and write its facts so the total lands mid-band (see `skills/rightsizing/references/scale-profile.md`).
2. Pin the output paths in the prompt (`docs/design/<slug>/...`) so graders can read them.
3. Write at least one outcome grader. Phrase it so mentions of rejected alternatives or the evolution path don't cause false failures.
4. Run `npm run validate` (it checks grader types and regex syntax), then `npm run eval:quick -- --case <name>`.
