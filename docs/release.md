# Release readiness

## 0.5.0-rc.1

A release candidate is appropriate for the current state. It is not a stable release or a guarantee that the agent always follows instructions.

### Evidence

- [x] All four new Codex regression cases passed, one run each, 12/12 applicable graders.
- [x] Structural validation, adapter preservation, fixture and simulated runner checks.
- [x] AgentAtlas 1.0.1 direct MCP contract smoke test (five tool calls).
- [x] Package, plugin and marketplace versions match.
- [x] Seven legacy offline cases rerun on Codex: 38/38 applicable graders passed; seven Claude-specific checks skipped. Combined result: 11/11 offline cases, 50/50 applicable graders.
- [ ] Live research case rerun on a host that can restrict searches to trusted domains.
- [ ] AgentAtlas connected design workflow tested end to end in an IDE, including fallback without MCP.
- [ ] Fresh install / update smoke on each supported host; CI passes on the release commit.

### Run the release checks

```bash
npm run validate
npm run test:smoke
npm run build:adapters
npm run test:atlas -- ../agent-atlas
npm run eval:codex -- --suite legacy
```

Run the live-research test with an appropriately configured host (the Claude runner supports it). Do not treat a skipped host-specific grader, quota/auth failure, or CLI failure as a pass. Keep the reports local and record results in [evals/README.md](../evals/README.md).

Before promoting to 0.5.0, synchronize the versions in `package.json`, `.claude-plugin/plugin.json` and `.claude-plugin/marketplace.json`, update the changelog, and rerun the checks. Merge the reviewed release PR, then tag the exact tested commit and publish release notes. The root npm package is private; publishing to npm is not part of this release.

## 1.0 readiness

Proposed stability bar (not yet a compatibility promise):

| Area | Required before 1.0 |
|---|---|
| Public interfaces | Document stable command semantics, versioned team defaults, session schema/artifact structure, and adapter entry points. Specify how upgrades preserve existing sessions and how breaking changes migrate. |
| Behavioral reliability | Cover T0–T4, thin briefs, external review, evolve, team policy conflicts, and trusted sourcing; repeat representative cases on maintained hosts, include outcome-vs-process results and resolve regressions. |
| Interactive workflow | Verify a multi-turn clarification, explicit approval, a change request and session resume; automated first-turn tests alone are insufficient. |
| Integration | Verify AgentAtlas in a connected host and fallback, plus install/update across the advertised host matrix. Make Codex support a first-class documented workflow. |
| Operational maturity | Release checklist, version consistency CI, documented support/compatibility limits and reproducible tests. |
| Policy | Explicitly distinguish advisory agent checks from deterministic enforcement; never market prompt-based constraints as security gates. |

Additional domain packs and diagram exports are not prerequisites for 1.0. Prioritize reliability and stable interfaces over feature count.
