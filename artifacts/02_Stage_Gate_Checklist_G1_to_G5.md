# 02. Stage-Gate Compliance Checklist (G1–G5)

Every stage gate requires **100% completion and sign-off of all mandatory exit artefacts** prior to target week progression. Source of truth: `/data/02_stage_gates_artefacts.csv`.

## Gate Summary

| Gate | Phase / Name | Target Week | Forecast Week | Status | Accountable Owner |
|---|---|---|---|---|---|
| **G1** | Mobilisation & Architecture Lock | W2 | W2 | Approved (Green) | R. Deshmukh |
| **G2** | RF Design, Security & FinOps Baseline | W6 | W6 | Approved (Green) | K. Chatterjee |
| **G3** | Integration & Shadow-Mode Readiness | W14 | W15 | Conditional / Rework (Amber) | S. Nair |
| **G4** | Operational Readiness Review (ORR) | W19 | W19 | In Progress (Amber) | R. Deshmukh |
| **G5** | Pilot Closure & BAU Handover | W20 | W20 | Not Started (Green) | Service Owner / CFO |

## Detailed Mandatory Exit Artefacts

### G1 — Mobilisation & Architecture Lock (W2)
- [x] `g1-1` Programme charter & ₹120L envelope sign-off
- [x] `g1-2` KPI formula dictionary & cohort exclusions locked
- [x] `g1-3` Single-A RACI matrix & S1–S4 escalation paths

### G2 — RF Design, Security & FinOps Baseline (W6)
- [x] `g2-1` 2–3 shaft gNodeB coverage & UPF edge topology
- [x] `g2-2` Zero-trust OT/IT security blueprint & RBAC matrix
- [x] `g2-3` Finance payback baseline (Gross 25.0 mo / Net 42.9 mo)

### G3 — Integration & Shadow-Mode Readiness (W14 → Forecast W15)
- [x] `g3-1` Canonical event pipeline ≥98% field completeness
- [ ] `g3-2` Vendor EMS production API credentials validated *(Blocked by D1 / R1 — mock adapter path active)*
- [x] `g3-3` ITSM sandbox contract tests & dead-letter queue test
- [ ] `g3-4` Model card & rollback drill verification

### G4 — Operational Readiness Review / ORR (W19)
- [ ] `g4-1` Shadow-mode precision ≥85% & FPR ≤15% verified
- [ ] `g4-2` Model version pinned & live rollback tested
- [ ] `g4-3` Immutable audit logs & IAM/RBAC attestation
- [ ] `g4-4` ≥95% NOC operator training completion

### G5 — Pilot Closure & BAU Handover (W20)
- [ ] `g5-1` Service Owner BAU acceptance & signed runbooks
- [ ] `g5-2` RBAC & security audit verification closed
- [ ] `g5-3` Named Finance & business benefit owners assigned
- [ ] `g5-4` 30/60/90-day benefits & disbenefit tracking active

> **Mandatory Gate 5 Closure Rule:** Technical go-live alone **cannot** pass Gate 5. Service Owner BAU acceptance, runbooks, RBAC/audit verification, and named Finance/business benefit owners must all be signed prior to closure.
