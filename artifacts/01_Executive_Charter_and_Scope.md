# 01. Executive Charter & Scope Baseline

**Programme Title:** Private 5G & AI-Enabled EMS Pilot — Underground Haulage & Safety Telemetry  
**Programme Code:** `P5G-MIN-01` (Tier 1 Flagship)  
**Authoritative Accountable Owner (Single-A):** R. Deshmukh  
**Horizon:** 20-week controlled pilot (2–3 underground mining shafts / haulage zones)  
**Current Reporting Cycle:** Week 12 of 20 (`Q4 FY26`)  

## 1. Strategic Objective

Deliver a controlled, auditable Private 5G + AIOps telemetry pilot connecting underground gNodeBs, UPF/5GC edge compute, multi-vendor EMS/NMS alarms, a canonical event pipeline, shadow-mode anomaly correlation, and bi-directional ITSM ticket synchronization — proving measurable alarm noise reduction and MTTA/MTTR gains before enterprise scale-out.

## 2. Financial Envelope & Payback Baseline (Illustrative)

| Financial Line | Baseline | Notes |
|---|---|---|
| Implementation Envelope (BAC) | ₹120.0L | Approved 20-week pilot envelope (subject to discovery & Finance validation) |
| Contingency Reserve (Earmarked) | ₹9.0L | Released only via documented CCB approval (`₹2.7L` released, `₹6.3L` remaining) |
| Annual Run-Cost Baseline | ₹24.0L / yr | Edge/cloud compute, licensing, and support baseline |
| Annual Gross Capacity Benefit | ₹57.6L / yr | Non-cash capacity freed (`₹34.6L`) + dispatch/downtime avoidance (`₹23.0L`) |
| Simple Payback — Gross (Capacity Only) | **25.0 months** | `(₹120.0L ÷ ₹57.6L) × 12` (undiscounted) |
| Simple Payback — Net (After Run Cost) | **42.9 months** | `(₹120.0L ÷ (₹57.6L − ₹24.0L)) × 12` (undiscounted) |

> **Governance note:** Undiscounted simple payback excludes ramp-up, tax, financing, depreciation, and inflation. Cash savings and non-cash capacity value are always reported separately.

## 3. Governance Posture & Mandatory Guardrails

- **Human-in-the-loop only:** Zero autonomous radio power adjustment or closed-loop safety actuation is permitted during the 20-week pilot horizon.
- **Stage-gate discipline:** Hard exit gates at **W2 (G1)**, **W6 (G2)**, **W14 (G3)**, **W19 (G4)**, and **W20 (G5)**.
- **Buffer protection:** W17–W19 readiness buffer (15 working days) is ring-fenced for operational readiness, defect burn-down, and ORR sign-off.
- **Worst-of RAG integrity:** Any open S1 blocker, CPI/SPI below threshold, or critical-path gate slip >5 days forces Red regardless of healthy budget metrics.

## 4. In-Scope vs. Out-of-Scope

**In-Scope**
- Private 5G gNodeB & UPF edge telemetry across 2–3 underground haulage shafts
- Canonical event normalization schema (`v1.2`) and data-quality quarantine pipeline
- Shadow-mode AIOps correlation (`aiops-corr-v1.3.2`) and NOC adjudication workflow
- ServiceNow ITSM bi-directional sync with idempotency keys and dead-letter queues
- Live Executive PMO Dashboard backed by `/data/` relational CSV/XLSX spreadsheets

**Out-of-Scope (Deferred to Post-Pilot)**
- Autonomous closed-loop radio remediation or automated safety actuation (`CR-04` rejected/deferred)
- Full-mine rollout beyond the 2–3 pilot shafts prior to Gate 5 BAU sign-off
- Unvalidated P&L cash recognition without Finance benefit-owner memo
