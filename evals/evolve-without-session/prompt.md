---
description: Reconstruct a brownfield baseline from an existing repo with no previous Draftsman session.
expected_outcome: Evolve with source survey, explicit inferred scores, existing baseline cost and an incremental CSV export.
tags: [brownfield, evolve, v05]
runs: 3
max_turns: 100
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Agent]
append_system_prompt: "Non-interactive eval: treat the request as the complete answers. Accept your recommendations when asked to confirm, lock or choose. Record uncertainty as assumptions and continue until requested files are written."
---

Add a daily CSV inventory export to this existing asset tracker for 12 internal users. One team of 3 maintains it, data is under 1 GB, availability is business hours, no sensitive data, no additional integrations, and the system has a multi-year lifespan. Reuse the existing stack. No previous Draftsman session is available. Use slug asset-export and write requirements, current-state and design under docs/design/asset-export/.
