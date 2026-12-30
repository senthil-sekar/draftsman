---
description: Apply team technology defaults and hard policy even when the brief supplies no stack.
expected_outcome: Source-backed constraints, C# and Azure preferences, compliant options and design; existing licenses considered without assuming entitlements.
tags: [policy, v05]
runs: 3
max_turns: 100
timeout_seconds: 1800
allowed_tools: [Read, Glob, Grep, Skill, Agent]
append_system_prompt: "Non-interactive eval: accept recommendations and lock after recording assumptions; do not invent policy exceptions or change the defaults file. Continue until requested files are written."
---

Design a small internal equipment inventory and daily dashboard for 20 employees, one team of 3, 5 GB over three years, business-hours availability, per-record consistency, no sensitive data or external integrations. We haven't picked a stack for this project. Use slug equipment and write requirements, options and final design under docs/design/equipment/.
