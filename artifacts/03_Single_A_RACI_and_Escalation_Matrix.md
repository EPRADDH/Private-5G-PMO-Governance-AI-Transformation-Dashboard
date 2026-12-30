# 03. Single-A RACI & S1–S4 Escalation Matrix

## 1. Single-Accountable RACI Enforcement

Every major deliverable carries **exactly one Accountable (`A`) owner** to eliminate diffused responsibility during critical-path blockers.

*Legend: **A** = Accountable (single owner) · **R** = Responsible · **C** = Consulted · **I** = Informed*

| Workstream / Deliverable | Programme Director | Mining Ops VP | OEM Vendor Lead | OT Security Lead | Data / ML Lead | NOC Manager | Finance Controller |
|---|---|---|---|---|---|---|---|
| Charter, Envelope & Stage-Gate Pack | **A** | C | I | C | C | I | C |
| Underground RF / gNodeB Deployment | C | **A** | R | C | I | I | I |
| Vendor EMS API Credentials & SLA (`D1`) | **A** | I | R | C | C | I | C |
| Canonical Pipeline & Schema Lock (`v1.2`) | C | I | C | C | **A** / R | C | I |
| Shadow-Mode Model Card & Drift Controls | C | I | I | C | **A** / R | R | I |
| OT/IT RBAC, IAM & Immutable Audit Logs | I | I | C | **A** / R | R | I | I |
| ITSM Sync & Operator Adoption (≥80% WAU) | C | I | I | I | C | **A** / R | I |
| FinOps Commitments, EAC & Benefit Memo | C | C | I | I | I | I | **A** / R |
| Gate 5 BAU Sign-Off & Runbook Acceptance | C | **A** | I | C | R | R | C |

## 2. S1–S4 Escalation Matrix

| Severity | Trigger Criteria | Primary Forum | Escalation Path | Cadence / Response SLA |
|---|---|---|---|---|
| **S1 — Critical** | Critical-path gate slip >5d, safety/security breach, live EMS feed outage >2× cadence, or CPI/SPI <0.90 | Sponsor + VP Procurement + OEM Account Director | Immediate S1 bridge; formal SLA remedy escalated to Executive Sponsor | Daily stand-up; ≤4 hrs acknowledgement |
| **S2 — Major** | 1–5d gate slip risk, cross-project schema block, duplicate alarm storm >15%, or CPI/SPI 0.90–0.94 | Programme Director + Architecture Review Board | Escalate within 24 hrs to workstream Single-A owner & SteerCo watchlist | Twice-weekly review; ≤1 business day |
| **S3 — Moderate** | Localized alert fatigue, license true-up variance <₹5L, or non-critical attribute drift | Change Manager + NOC Shift Supervisors + FinOps | Logged in RAID register; resolved inside next weekly sprint | Weekly PMO control; ≤3 business days |
| **S4 — Low / Governance** | Assumptions, benefit-classification memos, documentation updates | PMO Governance Lead | Tracked in RAID register & reviewed at next Stage Gate | Monthly / Gate review |
