# 05. AI Model Card & Operational Readiness Review (ORR) Checklist

## 1. Model Identity

- **Model ID / Version:** `aiops-corr-v1.3.2` (pinned in registry)
- **Use Case:** Alarm Correlation & Duplicate Noise Filtering (`AI-04`)
- **Deployment Mode:** **Shadow Mode / Human-in-the-Loop Advisory Only**
- **Prohibited Actions:** No automated radio power tuning, gNodeB restarts, or autonomous safety actuation during pilot.
- **Model Owner:** ML Lead / NOC Lead

## 2. Quantitative Readiness Gates (Week 12 Snapshot)

| Metric | Formula | Target Gate | Current Pilot | Status |
|---|---|---|---|---|
| Critical-Field Completeness | `(Non_Null_Required ÷ Total_Ingested) × 100` | ≥ 98.0% | **98.4%** (142 quarantined) | Pass |
| Shadow-Mode Precision | `TP ÷ (TP + FP)` | ≥ 85.0% | **87.2%** | Pass |
| False Positive Rate (FPR) | `FP ÷ (FP + TN)` | ≤ 15.0% | **12.8%** | Pass |
| Operator Override Rate | `(Rejected ÷ Eligible) × 100` | Monitored | **11.4%** | Watch (down from 19.4% W11 peak) |
| Feature Distribution Drift | PSI vs W1–W4 baseline | `< 0.15` (halt ≥ 0.20) | **PSI 0.08** | Nominal |

## 3. Gate 4 Rollback & Audit Readiness Checklist

| Control | Requirement | Current State | Verification Evidence |
|---|---|---|---|
| `Model_Version_Pinned` | Immutable artifact hash registered | **Pass** | `aiops-corr-v1.3.2` locked in registry |
| `Rollback_Tested` | Live fallback to raw EMS rules verified | **Pass** | 12-minute clean rollback tested in staging |
| `RBAC_Verified` | Read-only operator vs admin separation | **Pass** | IAM role audit completed |
| `Immutable_Audit_Logs_Active` | All edge UPF container logs shipped to SIEM | **Pending (W15)** | Edge syslog buffer provisioning active (`R3`) |

> **Release Policy:** All 4/4 controls must pass prior to **Gate 4 Operational Readiness Review (W19)**.
