# Private 5G PMO Governance & AI Transformation Dashboard

An executive-ready, full-stack portfolio command center built for the **Private 5G Smart Mine AIOps & Governance Pilot** (20-week controlled pilot, illustrative ₹120L implementation envelope, ₹24L/yr run-cost baseline, human-in-the-loop governance posture).

Rather than presenting a static portfolio summary or resume, this application provides a live, spreadsheet-backed governance workbench where KPIs, RAG statuses, EVM metrics, stage-gate checklists, charts, and formula thresholds dynamically update from editable CSV/XLSX files stored in `/data/` and `/data/formula/`.

> **Disclaimer:** All programme figures, vendor dependencies, RAID items, and operational metrics in this repository represent a **sanitized representative portfolio model** created for executive demonstration and portfolio showcase purposes.

---

## Key Features

- **5 Integrated Governance Views**
  - **Overview** — Executive summary, Portfolio Health KPI bar, budget vs. actual burn, EVM indicators, and 3 Intervention Case Study cards (*Signal Detected → Governance Action → Measurable Outcome*).
  - **Governance** — Stage-gate compliance tracker (G1–G5), milestone variance, vendor dependencies, and resource bottlenecks.
  - **RAID** — Risk, Assumption, Issue, and Dependency register with escalation tiers (S1–S4), mitigation owners, change-control records, and decision log.
  - **AI Ops** — AI & AIOps readiness gates, shadow-mode precision/drift monitoring, hours saved, adoption tracking, and benefits realization.
  - **Data** — Live management workspace hosting four sub-tabs: `/data/` Spreadsheets (6), `/data/formula/` Engine (21 formulas), Portfolio Matrix, and `/artifacts/` Pack (7 markdown deliverables).
- **Spreadsheet-Backed Live Data Layer (`/data/`)**
  - 6 relational CSV files linked by `project_id`, automatically mirrored to individual `.xlsx` files and a combined multi-tab Excel workbook (`data/xlsx/private_5g_pmo_workbook.xlsx`).
  - Supports inline add/edit/delete, CSV/XLSX file upload, published Google Sheets CSV sync (`https://docs.google.com/spreadsheets/...`), baseline reset, and one-click downloads.
- **Editable KPI Formula & Logic Engine (`/data/formula/`)**
  - `kpi_formula_engine.csv` acts as the single source of truth for KPI definitions, expressions, Excel/Sheets equivalents, refresh cadences, and live RAG thresholds (including dynamic SPI/CPI thresholds across the UI).
- **Executive Governance Artifacts Pack (`/artifacts/`)**
  - Ready-to-download markdown deliverables (Charter & Scope, Stage-Gate Checklists, Single-A RACI & Escalation Matrix, RAID/CCB Decision Log, AI Model Card & ORR Checklist, and Data Dictionary & Formula Spec) browsable directly inside **Data → `/artifacts/` Pack**.
- **3-Option Theme Switcher**
  - Instant switching between **Boardroom Light** (default, print/SteerCo-ready), **NOC Dark** (control-room aesthetic), and **Industrial Hybrid** (smart mine slate & amber) backed by CSS custom properties and synchronized Chart.js palettes.
- **IST Snapshot Freshness Tracking**
  - All timestamps render in **IST (`Asia/Kolkata`, UTC+05:30)**. The top header dynamically reflects the most recently modified file across `/data/*.csv` and `/data/formula/kpi_formula_engine.csv`, with an info popover identifying the exact file.
- **Configurable Executive Profile Masthead**
  - Theme-aware profile header featuring credentials and editable `Portfolio`, `LinkedIn`, `GitHub`, and `Contact` actions persisted locally in `localStorage`.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Chart.js 4, Lucide Icons
- **Backend:** Express 4, Node.js, `tsx` (dev runtime), `esbuild` (production bundle)
- **Spreadsheet Engine:** SheetJS (`xlsx`) for live CSV/XLSX parsing, mirroring, and multi-tab workbook generation

---

## Getting Started

### Prerequisites

- **Node.js** 18+ (20+ recommended)
- **npm**

### Installation & Local Development

```bash
npm install
npm run dev
```

The Express server mounts Vite middleware in development and serves the application at:

```text
http://localhost:3000
```

### Environment Variables

No secrets are required to run the dashboard and data layer locally. See `.env.example` for optional runtime variables (`GEMINI_API_KEY`, `APP_URL`). The server binds to `process.env.PORT || 3000`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Starts the Express + Vite development server on port `3000` |
| `npm run build` | Builds the frontend (`dist/`) and bundles `server.ts` to `dist/server.mjs` |
| `npm run start` | Runs the production server from `dist/server.mjs` |
| `npm run lint` | Runs TypeScript type-checking (`tsc --noEmit`) |
| `npm run preview` | Previews the built Vite bundle |
| `npm run clean` | Removes the `dist/` build directory |

---

## Repository Structure

```text
.
├── artifacts/                       # Executive PMO markdown governance deliverables (7 files)
│   ├── README.md
│   ├── 01_Executive_Charter_and_Scope.md
│   ├── 02_Stage_Gate_Checklist_G1_to_G5.md
│   ├── 03_Single_A_RACI_and_Escalation_Matrix.md
│   ├── 04_RAID_CCB_and_Decision_Log.md
│   ├── 05_AI_Model_Card_and_ORR_Checklist.md
│   └── 06_Data_Dictionary_and_KPI_Formula_Spec.md
├── data/                            # Editable relational spreadsheet data layer
│   ├── 01_projects_finops.csv
│   ├── 02_stage_gates_artefacts.csv
│   ├── 03_vendor_dependencies.csv
│   ├── 04_raid_register.csv
│   ├── 05_changes_decisions.csv
│   ├── 06_ai_ops_benefits.csv
│   ├── schema.json                  # Google Sheets-compatible schema specification
│   ├── formula/
│   │   ├── kpi_formula_engine.csv   # Editable single source of truth for KPIs & thresholds
│   │   ├── kpi_formula_engine.xlsx  # Auto-generated Excel mirror
│   │   └── seed/                    # Baseline backup used by reset endpoints
│   ├── seed/                        # Baseline CSV snapshots used by reset endpoints
│   └── xlsx/                        # Individual .xlsx mirrors + combined 8-tab workbook
├── src/
│   ├── App.tsx                      # App shell, navigation, dynamic IST snapshot, state orchestration
│   ├── index.css                    # Tailwind CSS v4 + 3-theme CSS variables & print styles
│   ├── theme.ts                     # Theme definitions and Chart.js color palettes
│   ├── components/                  # Dashboard views, editors, charts, drawers, masthead
│   └── data/                        # Types, IST helpers, and derived KPI computation engine
├── server.ts                        # Express API + CSV/XLSX persistence + Vite/static serving
├── index.html                       # HTML entry point & Google Fonts (Plus Jakarta Sans, DM Sans, IBM Plex Mono)
├── metadata.json                    # Application metadata
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## REST API Overview

All file mutations validate schemas and automatically regenerate matching `.xlsx` mirrors and the combined `private_5g_pmo_workbook.xlsx` workbook.

### Relational Datasets (`/data/*.csv`)
- `GET /api/datasets` — List all 6 relational datasets with schema metadata, live rows, and disk timestamps.
- `GET /api/datasets/:key` — Fetch a single dataset.
- `GET /api/datasets/:key/download?format=csv|xlsx` — Download an individual CSV or Excel file.
- `PUT /api/datasets/:key` — Replace all rows in a dataset.
- `POST /api/datasets/:key/rows` — Append a new row.
- `PATCH /api/datasets/:key/rows/:index` — Update an existing row by index.
- `DELETE /api/datasets/:key/rows/:index` — Delete a row by index.
- `POST /api/datasets/:key/upload` — Upload a base64-encoded CSV/XLSX file to replace a dataset.
- `POST /api/datasets/:key/sync-google-sheet` — Pull CSV rows from a published HTTPS Google Sheets URL.
- `POST /api/datasets/:key/reset` — Restore a dataset from its baseline seed file in `data/seed/`.
- `GET /api/workbook/download` — Download the combined multi-tab Excel workbook (`00_Schema_Guide`, `00_KPI_Formula_Engine`, and all 6 data sheets).
- `GET /api/schema` — Download the JSON schema specification.

### KPI Formula Engine (`/data/formula/kpi_formula_engine.csv`)
- `GET /api/formulas` — Retrieve the live formula registry and timestamp.
- `GET /api/formulas/download?format=csv|xlsx` — Download the formula registry as CSV or Excel.
- `POST /api/formulas/rows` · `PATCH /api/formulas/rows/:index` · `DELETE /api/formulas/rows/:index` — Manage formula rows.
- `POST /api/formulas/upload` · `POST /api/formulas/sync-google-sheet` · `POST /api/formulas/reset` — Replace, sync, or restore formulas.

### Governance Artifacts (`/artifacts/*.md`)
- `GET /api/artifacts` — List all `.md` artifacts with titles, file sizes, timestamps, and contents.
- `GET /api/artifacts/:filename` — Securely download an individual `.md` artifact (restricted via `path.basename`, `.md` extension check, and directory boundary guard).

---

## Adapting This Dashboard to Your Own Portfolio

1. **Edit the Data:** Replace or edit the CSV files in `/data/` (or use the in-app **Data** tab to edit inline, upload CSV/XLSX files, or sync published Google Sheets). Keep the `project_id` relational key intact.
2. **Tune KPI Thresholds:** Update target, amber, and red thresholds in `/data/formula/kpi_formula_engine.csv` (or inside **Data → `/data/formula/` Engine**).
3. **Update Governance Pack:** Modify the markdown templates in `/artifacts/` to reflect your programme charter, stage gates, RACI matrix, and model card.
4. **Customize Header Links:** Update your profile links (`Portfolio`, `LinkedIn`, `GitHub`, `Contact`) directly from the masthead controls in the UI.

---

## Author

**Pradeep Dhote** — Project & Program Management | AI & Digital Transformation  
Telecom & Technology Delivery | PMP® Certified | Program Governance | AI Adoption
