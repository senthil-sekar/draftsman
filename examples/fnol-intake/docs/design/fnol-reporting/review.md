# FNOL Reporting: Right-size review

- **Date:** 2026-12-01
- **Verdict:** RIGHT-SIZED
- **Budget:** 10 used / 10 limit (overrides: 0)
- **Mode:** evolve. Components marked Existing are the accepted baseline from `current-state.md` and were checked only for silent changes.

## Traceability
| Component | Status | Traces to | Finding |
|---|---|---|---|
| Data (`rpt` schema) | Changed | FR-5, NFR-2, NFR-3 | ✅ |
| Snapshot job | New | FR-1..FR-5, NFR-1, NFR-2 | ✅ |
| Power BI dataset and reports | New | FR-1..FR-4, NFR-3 | ✅ |
| Data gateway | New | NFR-3 | ✅ |
| Existing components (5) | Existing | `current-state.md` | ✅ No silent changes |

| Requirement | Mechanism | Finding |
|---|---|---|
| NFR-1 … NFR-4 | Section 7 | ✅ All covered |

## Findings
| # | Type | Severity | Finding | Fix |
|---|---|---|---|---|
| 1 | Under | Medium | The gateway VM is new infrastructure with no named owner for OS patching and gateway updates; the floor row names the tools but not who acts on them | Assign the VM to the FNOL on-call rotation and add a gateway-update runbook |
| 2 | Under | Low | Assumption A-1 (gateway licensing) is unconfirmed by any trusted source; the design correctly blocks rollout step 3 on it, but nobody owns the check | Name an owner and a date for confirming A-1 with Microsoft licensing |

Not over-engineered: the change spends exactly the 2 remaining points, and the warehouse, replica, and VNet gateway are rejected or deferred with triggers in the evolution path.

## Baseline floor check
Floor items raised by the new analytical-store capability (classification, lineage) and the insurance pack (provider inventory, retention, audit) are present. The new VM's patching has tools but no owner (finding 1).

## Recommended changes
1. Assign the gateway VM an owner and runbook (finding 1); no budget impact.
2. Record an owner and due date for A-1 in `requirements.md` (finding 2).
