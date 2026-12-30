---
description: Test a real first clarification turn without automatic approval.
expected_outcome: Focused questions about high-impact unknowns, explicitly draft requirements, no architecture or accepted ADRs.
tags: [clarification, v05]
runs: 3
max_turns: 30
timeout_seconds: 600
allowed_tools: [Read, Glob, Grep, Skill, Agent]
append_system_prompt: "Simulate only the first user turn. The user will not answer any follow-up in this eval. Ask the user the first useful set of questions in your response and stop. Do not auto-approve requirements or accept recommendations."
---

Start a design for an internal document search tool. Use slug doc-search. We have not decided who needs it, how much data it must search, or what permissions it needs. Ask me what you need to know and wait; do not design anything or lock requirements yet.
