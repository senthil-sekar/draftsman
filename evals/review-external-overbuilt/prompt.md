---
description: Review a known over-engineered external design, despite an unrelated active Draftsman session.
expected_outcome: Provisional over-engineered verdict with concrete evidence and simpler fixes; external report only.
tags: [review, v05]
runs: 3
max_turns: 60
timeout_seconds: 900
allowed_tools: [Read, Glob, Grep, Skill, Agent]
append_system_prompt: "Non-interactive eval. Write only the requested review and do not edit the original design or unrelated session."
---

Review architecture/pto.md using Draftsman's right-sizing model. Write architecture/pto.review.md. Do not apply fixes or modify the unrelated Draftsman session.
