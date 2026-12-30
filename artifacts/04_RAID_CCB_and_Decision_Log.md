# 04. RAID, CCB Change-Control & Executive Decision Log

Authoritative sources: `/data/04_raid_register.csv` and `/data/05_changes_decisions.csv`.

## 1. Featured Critical Risk Dossier (`R1 — S1 Critical`)

- **ID / Type:** `R1` · Risk (`P5G-MIN-01`)
- **Score:** `4 × 5 = 20 / 25` (Age: 19 days)
- **Statement:** Delayed vendor OEM EMS API credentials (`D1`) threatening Gate 3 live ingest cutover.
- **AI Early Warning Signal:** Feed freshness slipped to 62 hours old (`>2×` daily cadence), triggering automatic **Degraded** badge and raising G3 slip probability to 74%.
- **Governance Action:**
  1. Deployed synthetic mock EMS adapters (`CR-03`, ₹0.8L contingency draw) so canonical pipeline QA stayed unblocked.
  2. Triggered W3 S1 escalation notice to OEM VP Procurement (`DEC-11`).
  3. Re-sequenced ITSM contract tests ahead of live cutover.
- **Outcome to Date:** Canonical pipeline holds 98.4% completeness, ITSM sync holds 97.4%, and **80% (12/15 days) of the W17–W19 readiness buffer remains protected**.

## 2. Change Control Board (CCB) & Contingency Reserve Ledger

- **Reserve Baseline:** `₹9.0L`
- **Approved Releases:** `₹2.7L` (`CR-02`: ₹1.9L + `CR-03`: ₹0.8L)
- **Remaining Reserve:** **`₹6.3L` (70.0% remaining)**

| CR ID | Type | Title | Status | Budget Impact | Schedule Impact | Rationale |
|---|---|---|---|---|---|---|
| **CR-04** | Safety | Automated closed-loop radio power & remediation during pilot | **Rejected / Deferred** | ₹14.5L avoided | +18d avoided | Violates pilot human-in-the-loop governance posture. Requires HAZOP clearance, 90-day shadow precision ≥90%, dual-key rollback certification, and ORR evidence before re-submission. |
| **CR-02** | Architecture | Intrinsically safe gNodeB enclosure for Shaft 3 bend | Approved | ₹1.9L | 0d | Eliminated underground dead-zone identified during W5 RF sweep; funded from contingency. |
| **CR-03** | Scope | Mock EMS adapter & synthetic contract-test harness | Approved | ₹0.8L | 0d | Insulates G3 QA & ITSM contract testing from D1 vendor lag; funded from contingency. |

## 3. Pending Executive Decisions (Due Within 14 Days)

| ID | Forum | Decision Required | Owner | Due Date | Recommended Option |
|---|---|---|---|---|---|
| `DEC-11` | SteerCo | Approve formal escalation notice / SLA remedy to OEM for D1 credentials | VP Procurement | 2027-01-03 | Option A: Formal contractual notice + holdback |
| `DEC-12` | FinOps | Authorize ₹1.2L standby reserve reallocation for W16 shadow-mode labeling | CFO Delegate | 2027-01-08 | Dedicated NOC adjudication hours without overtime fatigue |
| `DEC-13` | ORR Board | Confirm Gate 3 conditional exit if live EMS cutover lands in W15 | Programme Sponsor | 2027-01-12 | Allow parallel non-critical doc closure to protect W17–W19 buffer |
