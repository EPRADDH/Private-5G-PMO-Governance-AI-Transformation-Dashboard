# Private 5G Smart Mine AIOps & Governance Pilot — Artifacts Pack

This directory contains the executive governance, architecture, risk, AI readiness, and data-layer artifacts supporting the **Private 5G PMO Governance & AI Transformation Dashboard** (sanitized representative portfolio model).

## Contents

| # | Artifact | Purpose | Primary Audience |
|---|---|---|---|
| 01 | `01_Executive_Charter_and_Scope.md` | Pilot charter, ₹120L envelope, ₹24L/yr run-cost baseline, human-in-the-loop guardrails, and scope boundaries | Programme Sponsor, CFO, Mining Ops VP |
| 02 | `02_Stage_Gate_Checklist_G1_to_G5.md` | Exit-artefact gate checklists (W2, W6, W14, W19, W20) and mandatory Gate 5 BAU closure rule | Steering Committee, ORR Board |
| 03 | `03_Single_A_RACI_and_Escalation_Matrix.md` | Single-Accountable RACI matrix and S1–S4 escalation ladder with SLAs | Delivery Leads, Vendors, NOC Manager |
| 04 | `04_RAID_CCB_and_Decision_Log.md` | R1 Critical risk dossier, rejected CR-04 governance record, contingency reserve ledger, and 14-day SteerCo decisions | CCB, Procurement, PMO Governance |
| 05 | `05_AI_Model_Card_and_ORR_Checklist.md` | `aiops-corr-v1.3.2` model card, shadow-mode precision/FPR gates, drift thresholds, and Gate 4 rollback controls | CISO Delegate, ML Lead, Platform SRE |
| 06 | `06_Data_Dictionary_and_KPI_Formula_Spec.md` | Relational schema guide for `/data/` spreadsheets, `/data/formula/kpi_formula_engine.csv`, and Dashboard Governance Rules | PMO Analytics, BI / Power BI Engineers |

## Related Data & Formula Assets

- Relational Spreadsheets: `/data/01_projects_finops.csv` through `/data/06_ai_ops_benefits.csv`
- Editable KPI Formula Engine: `/data/formula/kpi_formula_engine.csv` (`.xlsx` mirror included)
- Combined 8-Tab Excel Workbook: `/data/xlsx/private_5g_pmo_workbook.xlsx`
- Google Sheets Schema: `/data/schema.json`
