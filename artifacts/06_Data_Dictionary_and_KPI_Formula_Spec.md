# 06. Data Dictionary & KPI Formula Specification

## 1. Relational File Architecture (`/data/`)

All spreadsheets link via foreign key `project_id` → `01_projects_finops.csv.project_id` and maintain synchronized `.xlsx` mirrors plus a combined workbook at `/data/xlsx/private_5g_pmo_workbook.xlsx`.

| File Path | Primary Key | Foreign Key | Purpose |
|---|---|---|---|
| `/data/01_projects_finops.csv` | `project_id` | — | Master portfolio, budget/AC/PO/ETC/EAC/PV/EV, run cost, benefits, OTD %, alignment %, AI maturity, phase variance |
| `/data/02_stage_gates_artefacts.csv` | `artefact_id` | `project_id` | G1–G5 stage-gate exit artefacts, target/forecast weeks, mandatory flags, sign-off status |
| `/data/03_vendor_dependencies.csv` | `dependency_id` | `project_id` | D1–D5 vendor API & upstream dependencies with required/forecast dates (`lag_days` auto-computed) |
| `/data/04_raid_register.csv` | `raid_id` | `project_id` | Risks, Issues, Assumptions scored `probability × impact`, `severity` S1–S4, AI early warning, status |
| `/data/05_changes_decisions.csv` | `record_id` | `project_id` | CCB Change Requests (`CR`) and Executive Decisions (`Decision`) driving contingency reserve math |
| `/data/06_ai_ops_benefits.csv` | `use_case_id` | `project_id` | AI use cases across PMO lifecycle with hours saved/mo, adoption %, annualized ROI, and human guardrails |
| `/data/formula/kpi_formula_engine.csv` | `formula_id` | — | **Single source of truth** for all 21 KPI formulas (`F1`–`F21`), Excel/Sheets formulas, owners, versions, and live RAG thresholds |

## 2. Three Dashboard Governance Rules

1. **Lock definitions before claims:** Publish exact start/stop timestamps, cohort exclusions, and formula versions in W1–W4; never compare unsegmented MTTR across shifting severity mixes.
2. **Separate leading from lagging indicators:** Pair telemetry completeness, precision, drift, and override rates with MTTA, MTTR, and Finance-validated payback so model issues surface before outages move.
3. **Enforce data-freshness transparency:** Display IST Last Updated timestamps and Source Status on every card; automatically flag feeds stale beyond `2×` expected cadence as **Degraded**.

## 3. Core Formula Quick Reference (Live Source: `/data/formula/kpi_formula_engine.csv`)

- **Overall RAG (`F2`):** Red if `S1 > 0`, `CPI < F11.red_threshold`, `SPI < F6.red_threshold`, or gate slip `> 5d`. Amber if `S2 > 0`, below amber thresholds, or slip `1–5d`. Green otherwise.
- **SPI (`F6`):** `EV ÷ PV` (baseline Red `< 0.90`, Amber `< 0.95`)
- **CPI (`F11`):** `EV ÷ AC` (baseline Red `< 0.90`, Amber `< 0.95`)
- **EAC (`F11`):** `AC + ETC`
- **Total Obligation (`F10`):** `AC + Open_PO_Commitments`
- **Contingency Remaining (`F12`):** `((₹9.0L − SUM(Approved CRs)) ÷ ₹9.0L) × 100`
- **Simple Payback Gross (`F13`):** `(BAC ÷ Gross_Benefit_Yr) × 12` (`25.0 mo` flagship baseline)
- **Simple Payback Net (`F13`):** `(BAC ÷ (Gross_Benefit_Yr − Run_Cost_Yr)) × 12` (`42.9 mo` flagship baseline)
- **Vendor Lag Days (`F8`):** `MAX(0, Forecast_Date − Required_By_Date)`
