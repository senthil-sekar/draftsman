---
name: review
description: Run Draftsman's right-size review on a design, flagging over-engineering, under-engineering, and drift against locked requirements and ADRs. Use when the user asks to review, check, or critique a system design, including designs not created with Draftsman.
argument-hint: "[slug or path to a design document]"
---

# /draftsman:review

Read `${CLAUDE_PLUGIN_ROOT}/rules/core-rules.md`.

## Two modes

- **External mode takes precedence** when `$ARGUMENTS` explicitly names a design document outside a Draftsman session, even if another session is active. Extract stated requirements and distinguish inferred assumptions; assign provisional IDs, score D1–D8 and the complexity budget, and give the inspector those requirements and the provisional profile. Do not invent locked requirements, ADRs, or a session, and label the verdict and every finding provisional. Use the document's basename without extension for `<name>.review.md`.
- **Session mode:** `$ARGUMENTS` is a slug, a path to a session design, or (without an explicit target) there is an active session with `phase` `designed` or later. Review `docs/design/<slug>/design.md`. If several sessions could match, ask which one.

Read `${CLAUDE_PLUGIN_ROOT}/rules/team-defaults.md` and `${CLAUDE_PLUGIN_ROOT}/rules/discovery.md`. For session mode, reconcile locked policy; for external mode, treat applicable project defaults as provisional constraints. Refresh relevant connected evidence and run `validate_design` if available in the parent context, per the discovery guide.

## Steps

1. **Delegate to the `inspector` agent** with paths to the design, the requirements (or provisional requirements/profile), all ADRs if present, applicable policy and topology evidence, and `${CLAUDE_PLUGIN_ROOT}/templates/review.md`. The inspector works in its own context so it doesn't grade its own homework.
2. **Verify the inspector's findings** against the documents. Drop any finding you can't point to in the text.
3. **Write** `docs/design/<slug>/review.md` (in external mode, write next to the reviewed document as `<name>.review.md`).
4. **Present** the verdict, the budget line, and the top findings (High severity first).
5. **Offer fixes.** For each High finding, propose a concrete change. Apply changes only after the user agrees:
   - External mode: offer changes to the external document directly; do not require a Draftsman session.
   - Session mode: changes to decisions go through `/draftsman:decide` (supersede).
   - Changes to requirements go through `/draftsman:clarify` (change request).
   - Other changes: regenerate the affected design sections.
6. **In session mode only, update `draftsman.json`:** `phase: "reviewed"` when the verdict is RIGHT-SIZED, otherwise leave `phase` as `designed`.
