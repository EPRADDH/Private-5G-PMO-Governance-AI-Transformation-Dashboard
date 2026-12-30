export type RagStatus = 'Green' | 'Amber' | 'Red';
export type SeverityLevel = 'S1' | 'S2' | 'S3' | 'S4';
export type ProjectTier = 'Tier 1' | 'Tier 2' | 'Tier 3';
export type Quarter = 'Q1 FY26' | 'Q2 FY26' | 'Q3 FY26' | 'Q4 FY26';
export type BusinessUnit = 'Mining Ops' | 'Enterprise Network' | 'Core IT' | 'Digital Ops';

export interface DataFeedMeta {
  id: string;
  label: string;
  source: string;
  expectedCadenceHours: number;
  lastUpdatedUtc: string; // ISO string relative to demo snapshot 2026-12-30T17:00:00Z
  cadenceLabel: string;
}

export interface ProjectRecord {
  id: string;
  code: string;
  name: string;
  domain: 'Private 5G / Infra' | 'Digital / IT' | 'AI Transformation';
  businessUnit: BusinessUnit;
  quarter: Quarter;
  tier: ProjectTier;
  owner: string;
  status: 'Active' | 'At Risk' | 'Gate Hold' | 'Completed';
  baselineBudgetL: number; // INR Lakhs
  actualCostL: number;
  committedPoL: number;
  etcL: number;
  eacL: number;
  plannedValueL: number;
  earnedValueL: number;
  annualRunCostL: number;
  annualGrossBenefitL: number;
  onTimePct: number;
  strategicAlignmentPct: number;
  openS1Count: number;
  openS2Count: number;
  gateSlipDays: number;
  riskScore: number; // Max probability x impact (1-25)
  aiMaturityLevel: 1 | 2 | 3 | 4 | 5;
  aiMaturityLabel: string;
  summary: string;
  phaseVarianceDays: number[]; // W1-4, W5-8, W9-12, W13-16, W17-20
  isFlagship?: boolean;
}

export interface StageGate {
  id: string;
  code: string;
  name: string;
  targetWeek: number;
  forecastWeek: number;
  status:
    | 'Approved (Green)'
    | 'Conditional / Rework (Amber)'
    | 'In Progress'
    | 'Pending Sign-Off'
    | 'Not Started';
  rag: RagStatus;
  owner: string;
  decisionSummary: string;
  artefacts: {
    id: string;
    title: string;
    complete: boolean;
    mandatory: boolean;
  }[];
}

export interface VendorDependency {
  id: string;
  name: string;
  vendor: string;
  requiredByDate: string;
  forecastDate: string;
  lagDays: number;
  owner: string;
  status: 'On Track' | 'Delayed' | 'Blocked' | 'Cleared';
  impactArea: string;
  mitigation: string;
}

export interface RaidItem {
  id: string;
  type: 'Risk' | 'Issue' | 'Dependency' | 'Assumption';
  projectId: string;
  projectCode: string;
  title: string;
  severity: SeverityLevel;
  probability: number; // 1-5
  impact: number; // 1-5
  score: number; // probability * impact
  ageDays: number;
  owner: string;
  status: 'Open' | 'Mitigating' | 'Closed';
  aiEarlyWarning: string;
  mitigationPlan: string;
  escalationPath: string;
}

export interface ChangeRequest {
  id: string;
  title: string;
  type: 'Scope' | 'Budget' | 'Architecture' | 'Safety';
  status: 'Approved' | 'Rejected / Deferred' | 'Pending CCB';
  budgetImpactL: number;
  scheduleImpactDays: number;
  submittedBy: string;
  decisionDate: string;
  rationale: string;
  evidenceRequired: string;
}

export interface ExecutiveDecision {
  id: string;
  title: string;
  forum: 'SteerCo' | 'CCB' | 'ORR Board' | 'FinOps';
  owner: string;
  requiredBy: string;
  daysRemaining: number; // negative = overdue
  status: 'Pending' | 'Approved' | 'Deferred';
  linkedProject: string;
  optionsSummary: string;
}

export interface AiUseCase {
  id: string;
  lifecycleStage: string;
  name: string;
  description: string;
  hoursSavedPerMonth: number;
  adoptionRatePct: number;
  annualRoiL: number;
  status: 'Production' | 'Shadow Mode' | 'Pilot Build';
  guardrail: string;
  owner: string;
}

export interface FormulaSpec {
  id: string;
  zone:
    | 'Executive Health & Gate RAG'
    | 'Schedule & Critical Path'
    | 'Financial & FinOps Control'
    | 'AI & Data Readiness'
    | 'NOC & Benefits Realisation';
  metric: string;
  formula: string;
  source: string;
  cadence: string;
  targetThreshold: string;
  liveValue: string;
}

export interface CaseStudyCard {
  id: string;
  index: string;
  category: string;
  title: string;
  signal: string;
  action: string;
  outcome: string;
  proofMetric: string;
  timeframe: string;
}

export const SNAPSHOT_UTC = '2026-12-30T17:00:00Z';

export function formatIst(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? '00';
  return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')} IST`;
}

export const PILOT_ENVELOPE = {
  programmeTitle: 'Private 5G & AI-Enabled EMS Pilot',
  subtitle: 'Underground Haulage & Safety Telemetry · 20-Week Controlled Pilot (2–3 Shafts)',
  baselineBudgetL: 120.0,
  annualRunCostL: 24.0,
  annualGrossCapacityBenefitL: 57.6,
  contingencyReserveL: 9.0,
  contingencyReleasedL: 2.7,
  bufferTotalDays: 15, // W17-W19 readiness buffer
  bufferConsumedDays: 3,
  currentWeek: 12,
  totalWeeks: 20,
  governancePosture: 'Human-in-the-loop only · Zero autonomous actuation during pilot',
};

export const DATA_FEEDS: Record<string, DataFeedMeta> = {
  evm: {
    id: 'evm',
    label: 'ERP / EVM Ledger',
    source: 'SAP ERP + PMO EVM Workbook',
    expectedCadenceHours: 168,
    lastUpdatedUtc: '2026-12-29T08:15:00Z',
    cadenceLabel: 'Weekly',
  },
  ims: {
    id: 'ims',
    label: 'IMS Critical Path',
    source: 'Primavera P6 / Sprint Logs',
    expectedCadenceHours: 168,
    lastUpdatedUtc: '2026-12-30T06:00:00Z',
    cadenceLabel: 'Weekly',
  },
  raid: {
    id: 'raid',
    label: 'RAID & Escalation',
    source: 'RAID Register + Vendor Tracker',
    expectedCadenceHours: 24,
    lastUpdatedUtc: '2026-12-30T14:30:00Z',
    cadenceLabel: 'Daily (S1 active)',
  },
  emsApi: {
    id: 'emsApi',
    label: 'Vendor EMS API Feed',
    source: 'Multi-Vendor EMS Connector',
    expectedCadenceHours: 24,
    lastUpdatedUtc: '2026-12-28T03:00:00Z', // 62h old -> > 2x 24h cadence -> Degraded!
    cadenceLabel: 'Daily',
  },
  aiops: {
    id: 'aiops',
    label: 'AIOps Evaluation Harness',
    source: 'Model Registry + NOC Labeling',
    expectedCadenceHours: 168,
    lastUpdatedUtc: '2026-12-29T18:00:00Z',
    cadenceLabel: 'Weekly',
  },
  benefits: {
    id: 'benefits',
    label: 'Benefits Realisation Memo',
    source: 'Finance Validation + ITSM Cohort',
    expectedCadenceHours: 720,
    lastUpdatedUtc: '2026-12-20T12:00:00Z',
    cadenceLabel: 'Monthly',
  },
};

export function getFeedFreshness(feed: DataFeedMeta): {
  hoursOld: number;
  status: 'Fresh' | 'Degraded';
  displayUtc: string;
} {
  const ref = new Date(SNAPSHOT_UTC).getTime();
  const last = new Date(feed.lastUpdatedUtc).getTime();
  const hoursOld = Math.max(0, Math.round((ref - last) / 36e5));
  const status = hoursOld > feed.expectedCadenceHours * 2 ? 'Degraded' : 'Fresh';
  const displayUtc = formatIst(feed.lastUpdatedUtc);
  return { hoursOld, status, displayUtc };
}

export const PROJECTS: ProjectRecord[] = [
  {
    id: 'PRJ-01',
    code: 'P5G-MIN-01',
    name: 'Private 5G Smart Mine AIOps & EMS Pilot',
    domain: 'Private 5G / Infra',
    businessUnit: 'Mining Ops',
    quarter: 'Q4 FY26',
    tier: 'Tier 1',
    owner: 'R. Deshmukh (Single-A)',
    status: 'At Risk',
    baselineBudgetL: 120.0,
    actualCostL: 69.2,
    committedPoL: 26.4,
    etcL: 53.8,
    eacL: 123.0,
    plannedValueL: 72.0,
    earnedValueL: 66.8,
    annualRunCostL: 24.0,
    annualGrossBenefitL: 57.6,
    onTimePct: 86,
    strategicAlignmentPct: 96,
    openS1Count: 1,
    openS2Count: 1,
    gateSlipDays: 4,
    riskScore: 20,
    aiMaturityLevel: 3,
    aiMaturityLabel: 'L3 Shadow Mode',
    summary:
      'Controlled 20-week Private 5G gNodeB + UPF edge deployment across 2–3 underground shafts with canonical event pipeline, AIOps correlation, and ITSM sync.',
    phaseVarianceDays: [0, 1, 4, 2, 0],
    isFlagship: true,
  },
  {
    id: 'PRJ-02',
    code: 'NET-RAN-02',
    name: 'Enterprise 5GC Multi-Site Redundancy',
    domain: 'Private 5G / Infra',
    businessUnit: 'Enterprise Network',
    quarter: 'Q4 FY26',
    tier: 'Tier 1',
    owner: 'A. Kulkarni',
    status: 'Active',
    baselineBudgetL: 95.0,
    actualCostL: 61.5,
    committedPoL: 18.0,
    etcL: 32.0,
    eacL: 93.5,
    plannedValueL: 60.0,
    earnedValueL: 61.8,
    annualRunCostL: 16.0,
    annualGrossBenefitL: 42.0,
    onTimePct: 94,
    strategicAlignmentPct: 91,
    openS1Count: 0,
    openS2Count: 0,
    gateSlipDays: 0,
    riskScore: 9,
    aiMaturityLevel: 2,
    aiMaturityLabel: 'L2 Automated Telemetry',
    summary:
      'Active-active UPF/SMF failover between regional data centers with automated SLA synthetic probing and zero-downtime maintenance windows.',
    phaseVarianceDays: [-1, 0, -1, 0, 0],
  },
  {
    id: 'PRJ-03',
    code: 'ITS-SVC-03',
    name: 'ITSM Event Normalization & CMDB Sync',
    domain: 'Digital / IT',
    businessUnit: 'Core IT',
    quarter: 'Q3 FY26',
    tier: 'Tier 2',
    owner: 'S. Nair',
    status: 'Active',
    baselineBudgetL: 68.0,
    actualCostL: 45.2,
    committedPoL: 10.5,
    etcL: 24.5,
    eacL: 69.7,
    plannedValueL: 46.5,
    earnedValueL: 43.4,
    annualRunCostL: 11.5,
    annualGrossBenefitL: 29.0,
    onTimePct: 88,
    strategicAlignmentPct: 85,
    openS1Count: 0,
    openS2Count: 1,
    gateSlipDays: 2,
    riskScore: 15,
    aiMaturityLevel: 3,
    aiMaturityLabel: 'L3 Shadow Mode',
    summary:
      'Canonical topology mapping between EMS alarms and ServiceNow CIs with idempotency queues, dead-letter reconciliation, and audit trails.',
    phaseVarianceDays: [0, 2, 3, 1, 0],
  },
  {
    id: 'PRJ-04',
    code: 'AIO-PMO-04',
    name: 'AI PMO Reporting & Slippage Co-Pilot',
    domain: 'AI Transformation',
    businessUnit: 'Digital Ops',
    quarter: 'Q4 FY26',
    tier: 'Tier 2',
    owner: 'M. Verma',
    status: 'Active',
    baselineBudgetL: 42.0,
    actualCostL: 29.8,
    committedPoL: 5.2,
    etcL: 10.2,
    eacL: 40.0,
    plannedValueL: 28.0,
    earnedValueL: 30.2,
    annualRunCostL: 7.2,
    annualGrossBenefitL: 31.4,
    onTimePct: 97,
    strategicAlignmentPct: 94,
    openS1Count: 0,
    openS2Count: 0,
    gateSlipDays: -2,
    riskScore: 6,
    aiMaturityLevel: 4,
    aiMaturityLabel: 'L4 Human-in-Loop Ops',
    summary:
      'Automated SteerCo pack assembly, meeting-to-action extraction, and milestone slippage probability scoring integrated with IMS and RAID logs.',
    phaseVarianceDays: [-2, -1, -2, -1, 0],
  },
  {
    id: 'PRJ-05',
    code: 'SEC-IAM-05',
    name: 'OT/IT Zero-Trust RBAC & Audit Hardening',
    domain: 'Digital / IT',
    businessUnit: 'Core IT',
    quarter: 'Q2 FY26',
    tier: 'Tier 2',
    owner: 'K. Chatterjee',
    status: 'Active',
    baselineBudgetL: 54.0,
    actualCostL: 37.0,
    committedPoL: 7.5,
    etcL: 19.0,
    eacL: 56.0,
    plannedValueL: 38.0,
    earnedValueL: 35.4,
    annualRunCostL: 9.0,
    annualGrossBenefitL: 24.5,
    onTimePct: 89,
    strategicAlignmentPct: 88,
    openS1Count: 0,
    openS2Count: 1,
    gateSlipDays: 3,
    riskScore: 12,
    aiMaturityLevel: 2,
    aiMaturityLabel: 'L2 Automated Telemetry',
    summary:
      'Immutable audit logging, hardware MFA for underground edge nodes, and strict RBAC enforcement aligned to Gate 4 security readiness criteria.',
    phaseVarianceDays: [0, 1, 3, 2, 0],
  },
  {
    id: 'PRJ-06',
    code: 'MIN-TEL-06',
    name: 'Haulage Telemetry Edge Anomaly Engine',
    domain: 'AI Transformation',
    businessUnit: 'Mining Ops',
    quarter: 'Q1 FY26',
    tier: 'Tier 3',
    owner: 'P. Subramanian',
    status: 'Gate Hold',
    baselineBudgetL: 36.0,
    actualCostL: 14.8,
    committedPoL: 8.4,
    etcL: 22.8,
    eacL: 37.6,
    plannedValueL: 16.5,
    earnedValueL: 15.1,
    annualRunCostL: 6.5,
    annualGrossBenefitL: 22.0,
    onTimePct: 82,
    strategicAlignmentPct: 82,
    openS1Count: 0,
    openS2Count: 1,
    gateSlipDays: 5,
    riskScore: 16,
    aiMaturityLevel: 2,
    aiMaturityLabel: 'L2 Automated Telemetry',
    summary:
      'Edge latency and packet-loss anomaly inference for autonomous haulage trucks; gated behind P5G-MIN-01 canonical schema lock.',
    phaseVarianceDays: [1, 2, 5, 3, 0],
  },
];

export function computeProjectRag(p: ProjectRecord): RagStatus {
  const cpi = p.actualCostL > 0 ? p.earnedValueL / p.actualCostL : 1;
  const spi = p.plannedValueL > 0 ? p.earnedValueL / p.plannedValueL : 1;
  if (p.openS1Count > 0 || cpi < 0.9 || spi < 0.9 || p.gateSlipDays > 5) {
    return 'Red';
  }
  if (
    p.openS2Count > 0 ||
    (cpi >= 0.9 && cpi < 0.95) ||
    (spi >= 0.9 && spi < 0.95) ||
    (p.gateSlipDays >= 1 && p.gateSlipDays <= 5)
  ) {
    return 'Amber';
  }
  return 'Green';
}

export const IMS_BURNUP_DATA = {
  weeks: Array.from({ length: 20 }, (_, i) => `W${i + 1}`),
  plannedPct: [
    3, 8, 14, 21, 28, 35, 42, 48, 53, 56, 58, 60, 67, 74, 80, 86, 91, 95, 98, 100,
  ],
  actualPct: [
    3, 7.5, 13, 19.5, 26, 33, 39.5, 44.5, 49, 51.8, 53.9, 55.7, null, null, null, null,
    null, null, null, null,
  ],
  forecastPct: [
    null, null, null, null, null, null, null, null, null, null, null, 55.7, 63, 70, 77,
    83, 89, 94, 98, 100,
  ],
};

export const FINOPS_MONTHLY_BURN = {
  labels: ['W1–W2', 'W3–W4', 'W5–W6', 'W7–W8', 'W9–W10', 'W11–W12', 'W13–W14*', 'W15–W16*', 'W17–W18*', 'W19–W20*'],
  plannedCumL: [8, 19, 34, 48, 60, 72, 86, 99, 111, 120],
  actualCumL: [7.8, 18.2, 32.6, 46.5, 58.1, 69.2, null, null, null, null],
  forecastCumL: [null, null, null, null, null, 69.2, 84.0, 97.5, 111.5, 123.0],
  committedCumL: [14, 29, 49, 66, 81, 95.6, 106, 114, 120, 123.0],
};

export const STAGE_GATES: StageGate[] = [
  {
    id: 'G1',
    code: 'G1',
    name: 'Mobilisation & Architecture Lock',
    targetWeek: 2,
    forecastWeek: 2,
    status: 'Approved (Green)',
    rag: 'Green',
    owner: 'R. Deshmukh',
    decisionSummary: 'Charter, shaft scope, Single-A RACI, and KPI baseline definitions locked.',
    artefacts: [
      { id: 'g1-1', title: 'Programme charter & ₹120L envelope sign-off', complete: true, mandatory: true },
      { id: 'g1-2', title: 'KPI formula dictionary & cohort exclusions locked', complete: true, mandatory: true },
      { id: 'g1-3', title: 'Single-A RACI matrix & S1–S4 escalation paths', complete: true, mandatory: true },
    ],
  },
  {
    id: 'G2',
    code: 'G2',
    name: 'RF Design, Security & FinOps Baseline',
    targetWeek: 6,
    forecastWeek: 6,
    status: 'Approved (Green)',
    rag: 'Green',
    owner: 'K. Chatterjee',
    decisionSummary: 'Underground RF propagation approved; closed-loop actuation CR deferred.',
    artefacts: [
      { id: 'g2-1', title: '2–3 shaft gNodeB coverage & UPF edge topology', complete: true, mandatory: true },
      { id: 'g2-2', title: 'Zero-trust OT/IT security blueprint & RBAC matrix', complete: true, mandatory: true },
      { id: 'g2-3', title: 'Finance payback baseline (Gross 25.0 mo / Net 42.9 mo)', complete: true, mandatory: true },
    ],
  },
  {
    id: 'G3',
    code: 'G3',
    name: 'Integration & Shadow-Mode Readiness',
    targetWeek: 14,
    forecastWeek: 15,
    status: 'Conditional / Rework (Amber)',
    rag: 'Amber',
    owner: 'S. Nair',
    decisionSummary: 'Dependent on vendor EMS API credentials (R1); mock adapter path active.',
    artefacts: [
      { id: 'g3-1', title: 'Canonical event pipeline ≥98% field completeness', complete: true, mandatory: true },
      { id: 'g3-2', title: 'Vendor EMS production API credentials validated', complete: false, mandatory: true },
      { id: 'g3-3', title: 'ITSM sandbox contract tests & dead-letter queue test', complete: true, mandatory: true },
      { id: 'g3-4', title: 'Model card & rollback drill verification', complete: false, mandatory: true },
    ],
  },
  {
    id: 'G4',
    code: 'G4',
    name: 'Operational Readiness Review (ORR)',
    targetWeek: 19,
    forecastWeek: 19,
    status: 'In Progress',
    rag: 'Amber',
    owner: 'R. Deshmukh',
    decisionSummary: 'W17–W19 readiness buffer protected (80% remaining); 100% security audit gate required.',
    artefacts: [
      { id: 'g4-1', title: 'Shadow-mode precision ≥85% & FPR ≤15% verified', complete: false, mandatory: true },
      { id: 'g4-2', title: 'Model version pinned & live rollback tested', complete: false, mandatory: true },
      { id: 'g4-3', title: 'Immutable audit logs & IAM/RBAC attestation', complete: false, mandatory: true },
      { id: 'g4-4', title: '≥95% NOC operator training completion', complete: false, mandatory: true },
    ],
  },
  {
    id: 'G5',
    code: 'G5',
    name: 'Pilot Closure & BAU Handover',
    targetWeek: 20,
    forecastWeek: 20,
    status: 'Not Started',
    rag: 'Green',
    owner: 'Service Owner / CFO',
    decisionSummary: 'Mandatory Closure Rule: technical go-live alone cannot pass Gate 5.',
    artefacts: [
      { id: 'g5-1', title: 'Service Owner BAU acceptance & signed runbooks', complete: false, mandatory: true },
      { id: 'g5-2', title: 'RBAC & security audit verification closed', complete: false, mandatory: true },
      { id: 'g5-3', title: 'Named Finance & business benefit owners assigned', complete: false, mandatory: true },
      { id: 'g5-4', title: '30/60/90-day benefits & disbenefit tracking active', complete: false, mandatory: true },
    ],
  },
];

export const VENDOR_DEPENDENCIES: VendorDependency[] = [
  {
    id: 'D1',
    name: 'Vendor EMS Read-Only API Credentials',
    vendor: 'OEM Telecom EMS',
    requiredByDate: '2026-12-08',
    forecastDate: '2027-01-04',
    lagDays: 19,
    owner: 'Vendor Lead / Procurement',
    status: 'Blocked',
    impactArea: 'Canonical Pipeline & G3 Live Feed',
    mitigation: 'Mock adapter deployed; W3 escalation path raised to VP Procurement; ITSM contract tests re-sequenced.',
  },
  {
    id: 'D2',
    name: 'Underground Fiber Splice & Shaft Access',
    vendor: 'Site Civil Partner',
    requiredByDate: '2026-11-28',
    forecastDate: '2026-11-28',
    lagDays: 0,
    owner: 'Mine Infra Lead',
    status: 'Cleared',
    impactArea: 'gNodeB Backhaul',
    mitigation: 'Completed inside planned maintenance window.',
  },
  {
    id: 'D3',
    name: 'Canonical Topology Feed Schema Lock',
    vendor: 'NMS Integrator',
    requiredByDate: '2026-12-18',
    forecastDate: '2026-12-23',
    lagDays: 4,
    owner: 'Data Architect',
    status: 'Delayed',
    impactArea: 'Alarm Correlation Engine',
    mitigation: 'Versioned schema v1.2 frozen; non-critical optional attributes moved to backlog.',
  },
  {
    id: 'D4',
    name: 'ITSM Sandbox Endpoint & OAuth Scope',
    vendor: 'Enterprise IT Ops',
    requiredByDate: '2026-12-12',
    forecastDate: '2026-12-12',
    lagDays: 0,
    owner: 'S. Nair',
    status: 'Cleared',
    impactArea: 'Bi-directional Ticket Sync',
    mitigation: 'Idempotency & DLQ tests passed at 97.4% synthetic reliability.',
  },
  {
    id: 'D5',
    name: 'SOC Penetration Test Sign-Off',
    vendor: 'Cyber Assurance Team',
    requiredByDate: '2027-01-22',
    forecastDate: '2027-01-22',
    lagDays: 0,
    owner: 'K. Chatterjee',
    status: 'On Track',
    impactArea: 'Gate 4 ORR Security Exit',
    mitigation: 'Pre-scan completed; zero critical CVEs outstanding.',
  },
];

export const INITIAL_RAID_ITEMS: RaidItem[] = [
  {
    id: 'R1',
    type: 'Risk',
    projectId: 'PRJ-01',
    projectCode: 'P5G-MIN-01',
    title: 'Delayed vendor EMS API credentials threatening G3 live ingest',
    severity: 'S1',
    probability: 4,
    impact: 5,
    score: 20,
    ageDays: 19,
    owner: 'R. Deshmukh',
    status: 'Open',
    aiEarlyWarning: 'Telemetry freshness slipped >2× daily cadence (62h stale). Slip probability on G3 raised to 74%.',
    mitigationPlan:
      'Deployed synthetic mock EMS adapters to unblock canonical pipeline QA; triggered W3 executive escalation to OEM VP; re-sequenced ITSM contract tests ahead of live cutover.',
    escalationPath: 'S1 · Sponsor + VP Procurement + OEM Account Director (Daily stand-up)',
  },
  {
    id: 'R2',
    type: 'Risk',
    projectId: 'PRJ-06',
    projectCode: 'MIN-TEL-06',
    title: 'Haulage edge anomaly engine stalled behind upstream schema lock',
    severity: 'S2',
    probability: 4,
    impact: 4,
    score: 16,
    ageDays: 12,
    owner: 'P. Subramanian',
    status: 'Mitigating',
    aiEarlyWarning: 'Cross-project dependency clustering flags 5-day ripple into Q1 sprint capacity.',
    mitigationPlan: 'Locked canonical schema v1.2 with adapter shim; isolated non-essential telemetry fields to Phase 2.',
    escalationPath: 'S2 · Programme Director + Architecture Review Board (Twice-weekly)',
  },
  {
    id: 'I1',
    type: 'Issue',
    projectId: 'PRJ-03',
    projectCode: 'ITS-SVC-03',
    title: 'Transient duplicate alarm storms during shaft shift-change bursts',
    severity: 'S2',
    probability: 3,
    impact: 5,
    score: 15,
    ageDays: 8,
    owner: 'S. Nair',
    status: 'Open',
    aiEarlyWarning: 'Alert-fatigue pulse flagged +18% duplicate ticket volume between 11:30–12:30 IST.',
    mitigationPlan: 'Tuned deduplication window from 45s to 120s and applied topology suppression rules before shadow-mode scoring.',
    escalationPath: 'S2 · NOC Manager + ITSM Lead (Weekly SteerCo watch)',
  },
  {
    id: 'R3',
    type: 'Risk',
    projectId: 'PRJ-05',
    projectCode: 'SEC-IAM-05',
    title: 'Audit log retention gap on underground edge UPF containers',
    severity: 'S2',
    probability: 3,
    impact: 4,
    score: 12,
    ageDays: 11,
    owner: 'K. Chatterjee',
    status: 'Mitigating',
    aiEarlyWarning: 'Automated Gate 4 readiness scan flagged 1 missing immutable syslog sink.',
    mitigationPlan: 'Provisioning encrypted edge buffer forwarding to central SIEM; validation drill booked for W15.',
    escalationPath: 'S2 · CISO Delegate + OT Security Lead',
  },
  {
    id: 'R4',
    type: 'Risk',
    projectId: 'PRJ-01',
    projectCode: 'P5G-MIN-01',
    title: 'NOC alert fatigue and operator distrust lowering pilot adoption',
    severity: 'S3',
    probability: 3,
    impact: 3,
    score: 9,
    ageDays: 6,
    owner: 'M. Verma',
    status: 'Mitigating',
    aiEarlyWarning: 'Override rate briefly spiked to 19.4% on P3 RF flap alerts during W11 trial.',
    mitigationPlan: 'Introduced mandatory operator explanation codes, weekly threshold tuning huddles, and shadow-mode confidence bands.',
    escalationPath: 'S3 · Change Manager + NOC Shift Supervisors',
  },
  {
    id: 'R5',
    type: 'Risk',
    projectId: 'PRJ-02',
    projectCode: 'NET-RAN-02',
    title: 'Vendor license true-up variance for secondary UPF standby node',
    severity: 'S3',
    probability: 3,
    impact: 3,
    score: 9,
    ageDays: 14,
    owner: 'A. Kulkarni',
    status: 'Open',
    aiEarlyWarning: 'FinOps PO scanner identified ₹2.8L unbilled standby commitment.',
    mitigationPlan: 'Negotiating active-passive cold-standby commercial terms prior to PO release.',
    escalationPath: 'S3 · FinOps Controller + Procurement',
  },
  {
    id: 'A1',
    type: 'Assumption',
    projectId: 'PRJ-01',
    projectCode: 'P5G-MIN-01',
    title: 'Finance validates capacity-only savings separately from cash P&L impact',
    severity: 'S4',
    probability: 2,
    impact: 3,
    score: 6,
    ageDays: 25,
    owner: 'Finance Controller',
    status: 'Open',
    aiEarlyWarning: 'Payback gap verified: Gross 25.0 mo vs Net 42.9 mo undiscounted.',
    mitigationPlan: 'Dual-column reporting enforced on every SteerCo pack; Gate 5 requires named Finance benefit owner.',
    escalationPath: 'S4 · PMO Governance Lead',
  },
];

export const CHANGE_REQUESTS: ChangeRequest[] = [
  {
    id: 'CR-04',
    title: 'Automated closed-loop radio power & remediation during pilot',
    type: 'Safety',
    status: 'Rejected / Deferred',
    budgetImpactL: 14.5,
    scheduleImpactDays: 18,
    submittedBy: 'Network Automation Lead',
    decisionDate: '2026-12-14',
    rationale:
      'Violates pilot human-in-the-loop governance posture. Deferred until post-pilot phase pending safety case, OT security sign-off, and ORR evidence.',
    evidenceRequired: 'HAZOP safety clearance, 90-day shadow precision ≥90%, dual-key rollback certification.',
  },
  {
    id: 'CR-02',
    title: 'Additional intrinsically safe gNodeB enclosure for Shaft 3 bend',
    type: 'Architecture',
    status: 'Approved',
    budgetImpactL: 1.9,
    scheduleImpactDays: 0,
    submittedBy: 'RF Engineering',
    decisionDate: '2026-11-26',
    rationale: 'Eliminated underground dead-zone identified during W5 RF sweep; funded from ₹9.0L contingency reserve.',
    evidenceRequired: 'Updated RF heatmap and site safety sign-off attached.',
  },
  {
    id: 'CR-03',
    title: 'Mock EMS adapter & synthetic contract-test harness',
    type: 'Scope',
    status: 'Approved',
    budgetImpactL: 0.8,
    scheduleImpactDays: 0,
    submittedBy: 'R. Deshmukh',
    decisionDate: '2026-12-10',
    rationale: 'Insulates G3 canonical pipeline QA and ITSM sync tests from D1 vendor credential lag; ₹0.8L drawn from contingency.',
    evidenceRequired: 'OEM schema parity checklist reviewed by Data Architect.',
  },
];

export const EXECUTIVE_DECISIONS: ExecutiveDecision[] = [
  {
    id: 'DEC-11',
    title: 'Approve formal escalation notice / SLA remedy to OEM for D1 credentials',
    forum: 'SteerCo',
    owner: 'VP Procurement',
    requiredBy: '2027-01-03',
    daysRemaining: 4,
    status: 'Pending',
    linkedProject: 'P5G-MIN-01',
    optionsSummary: 'Option A: Formal contractual notice + holdback (recommended). Option B: Extend mock window 2 weeks.',
  },
  {
    id: 'DEC-12',
    title: 'Authorize ₹1.2L standby reserve reallocation for W16 shadow-mode labeling',
    forum: 'FinOps',
    owner: 'CFO Delegate',
    requiredBy: '2027-01-08',
    daysRemaining: 9,
    status: 'Pending',
    linkedProject: 'P5G-MIN-01',
    optionsSummary: 'Funds dedicated NOC adjudication hours to hit ≥85% precision gate without overtime fatigue.',
  },
  {
    id: 'DEC-13',
    title: 'Confirm Gate 3 conditional exit if live EMS cutover lands in W15',
    forum: 'ORR Board',
    owner: 'Programme Sponsor',
    requiredBy: '2027-01-12',
    daysRemaining: 13,
    status: 'Pending',
    linkedProject: 'P5G-MIN-01',
    optionsSummary: 'Protects W17–W19 readiness buffer by allowing parallel non-critical documentation closure.',
  },
  {
    id: 'DEC-09',
    title: 'Reject autonomous closed-loop actuation CR-04 for pilot horizon',
    forum: 'CCB',
    owner: 'Safety & OT Head',
    requiredBy: '2026-12-14',
    daysRemaining: 0,
    status: 'Deferred',
    linkedProject: 'P5G-MIN-01',
    optionsSummary: 'Recorded in decision log; human-in-the-loop constraint upheld across all 3 shafts.',
  },
];

export const AI_USE_CASES: AiUseCase[] = [
  {
    id: 'AI-01',
    lifecycleStage: 'Reporting & Governance',
    name: 'Automated SteerCo & Weekly Pack Compiler',
    description: 'Pulls ERP actuals, Primavera P6 dates, and RAID deltas into variance commentary with source freshness checks.',
    hoursSavedPerMonth: 42,
    adoptionRatePct: 94,
    annualRoiL: 9.8,
    status: 'Production',
    guardrail: 'PMO Director sign-off before SteerCo distribution',
    owner: 'M. Verma',
  },
  {
    id: 'AI-02',
    lifecycleStage: 'Schedule Intelligence',
    name: 'Predictive Milestone Slippage Model',
    description: 'Flags critical-path drift 10–14 days before baseline dates shift using vendor API lag and sprint velocity signals.',
    hoursSavedPerMonth: 28,
    adoptionRatePct: 86,
    annualRoiL: 8.4,
    status: 'Shadow Mode',
    guardrail: 'Advisory probabilities only; no auto-rebaselining',
    owner: 'Data Architect',
  },
  {
    id: 'AI-03',
    lifecycleStage: 'Meetings & RAID',
    name: 'Meeting-to-Action & RAID Extraction',
    description: 'Converts SteerCo/CCB transcripts into structured decisions, Single-A action owners, and linked RAID drafts.',
    hoursSavedPerMonth: 35,
    adoptionRatePct: 89,
    annualRoiL: 7.2,
    status: 'Production',
    guardrail: 'Owner confirmation required before RAID log commit',
    owner: 'PMO Ops Lead',
  },
  {
    id: 'AI-04',
    lifecycleStage: 'NOC & Operations',
    name: 'AIOps Alarm Correlation & Noise Filter',
    description: 'Groups duplicate shaft/gNodeB telemetry bursts into single actionable incidents with explainable root-cause tags.',
    hoursSavedPerMonth: 64,
    adoptionRatePct: 81,
    annualRoiL: 16.5,
    status: 'Shadow Mode',
    guardrail: 'Human-in-the-loop adjudication; zero autonomous actuation',
    owner: 'NOC Lead',
  },
  {
    id: 'AI-05',
    lifecycleStage: 'FinOps Control',
    name: 'PO Commitment & Liability Anomaly Scanner',
    description: 'Reconciles open POs against physical % complete to catch unbilled standby fees and hidden vendor exposure.',
    hoursSavedPerMonth: 18,
    adoptionRatePct: 78,
    annualRoiL: 6.1,
    status: 'Pilot Build',
    guardrail: 'Finance Controller approves all EAC adjustments',
    owner: 'FinOps Lead',
  },
  {
    id: 'AI-06',
    lifecycleStage: 'Quality & Data Readiness',
    name: 'Schema Drift & Completeness Sentinel',
    description: 'Monitors mandatory event fields continuously, quarantines malformed EMS payloads, and triggers degraded feed alerts.',
    hoursSavedPerMonth: 22,
    adoptionRatePct: 92,
    annualRoiL: 5.4,
    status: 'Production',
    guardrail: 'Read-only quarantine log with immutable audit ID',
    owner: 'Platform SRE',
  },
];

export const AI_READINESS_GATES = {
  criticalFieldCompletenessPct: 98.4,
  completenessTargetPct: 98.0,
  quarantinedEventsCount: 142,
  totalEventsSample: 8875,
  shadowPrecisionPct: 87.2,
  precisionTargetPct: 85.0,
  falsePositiveRatePct: 12.8,
  fprTargetPct: 15.0,
  overrideRatePct: 11.4,
  driftPsi: 0.08, // <0.10 nominal, 0.10-0.20 watch, >0.20 alert
  driftStatus: 'Nominal (PSI 0.08)',
  checks: [
    { id: 'c1', label: 'Model_Version_Pinned', detail: 'aiops-corr-v1.3.2 locked in registry', passed: true },
    { id: 'c2', label: 'Rollback_Tested', detail: '12-min clean fallback verified in staging', passed: true },
    { id: 'c3', label: 'RBAC_Verified', detail: 'Read-only operator vs admin separation active', passed: true },
    { id: 'c4', label: 'Immutable_Audit_Logs_Active', detail: 'Pending W15 edge UPF syslog sink validation', passed: false },
  ],
};

export const NOC_BENEFITS_METRICS = {
  alarmNoiseReductionPct: 26.4,
  noiseTargetRange: '20–30%',
  itsmSyncSuccessPct: 97.4,
  itsmTargetPct: 95.0,
  weeklyActiveUsersPct: 83.3,
  usersRatio: '25 / 30 nominated',
  wauTargetPct: 80.0,
  trainingCompletionPct: 96.7,
  trainingTargetPct: 95.0,
  cohorts: [
    { severity: 'P1 Critical', baselineMttaMin: 11.5, currentMttaMin: 8.2, baselineMttrMin: 94.0, currentMttrMin: 71.5 },
    { severity: 'P2 Major', baselineMttaMin: 19.0, currentMttaMin: 14.1, baselineMttrMin: 142.0, currentMttrMin: 109.0 },
    { severity: 'P3 Minor', baselineMttaMin: 34.5, currentMttaMin: 27.8, baselineMttrMin: 215.0, currentMttrMin: 176.5 },
  ],
  benefitsLedger: [
    { id: 'BEN-01', title: 'NOC triage capacity freed (non-cash)', type: 'Non-cash capacity', annualValueL: 34.6, status: 'Tracking', owner: 'NOC Head' },
    { id: 'BEN-02', title: 'Reduced underground radio dispatch truck rolls', type: 'Cash savings', annualValueL: 14.2, status: 'Pending validation', owner: 'Mine Ops VP' },
    { id: 'BEN-03', title: 'Avoided unplanned haulage downtime penalty', type: 'Risk avoidance', annualValueL: 8.8, status: 'Pending validation', owner: 'CFO Delegate' },
  ],
  disbenefits: [
    { id: 'DIS-01', label: 'Alert-fatigue pulse (shift-change bursts)', state: 'Watch', note: 'Deduplication window raised 45s → 120s' },
    { id: 'DIS-02', label: 'Extra operator override logging step', state: 'Contained', note: '+14 sec avg ticket note; accepted for auditability' },
    { id: 'DIS-03', label: 'Run-cost baseline creep (cloud/edge)', state: 'Nominal', note: 'Forecast ₹24.0L/yr vs ₹24.0L baseline' },
  ],
};

export const CASE_STUDY_CARDS: CaseStudyCard[] = [
  {
    id: 'CS-01',
    index: '01',
    category: 'Critical-Path Rescue',
    title: 'Insulating Gate 3 from 19-Day Vendor EMS Lag',
    signal:
      'Vendor OEM missed D1 EMS API credential milestone, pushing live feed staleness past 62h (>2× cadence) and exposing W14–W19 integration dates.',
    action:
      'Triggered S1 escalation to VP Procurement, authorised ₹0.8L contingency mock-adapter CR-03, and re-sequenced ITSM contract tests ahead of live cutover.',
    outcome:
      'Canonical pipeline QA stayed on track at 98.4% completeness with 97.4% ITSM sync reliability; 80% of the W17–W19 readiness buffer remains protected.',
    proofMetric: '12 days of buffer preserved',
    timeframe: 'W9–W12 intervention',
  },
  {
    id: 'CS-02',
    index: '02',
    category: 'Governance Rigor',
    title: 'Deferring Unsafe Closed-Loop Radio Actuation (CR-04)',
    signal:
      'Proposed ₹14.5L scope expansion sought autonomous gNodeB power remediation inside live underground haulage shafts during the 20-week pilot.',
    action:
      'Enforced human-in-the-loop charter guardrail via CCB; rejected/deferred CR-04 and published explicit Gate 5 BAU & HAZOP evidence prerequisites.',
    outcome:
      'Avoided ₹14.5L unbudgeted overrun and 18-day schedule slip while maintaining full OT safety compliance and board confidence.',
    proofMetric: '₹14.5L overrun prevented',
    timeframe: 'CCB Decision · Dec 2026',
  },
  {
    id: 'CS-03',
    index: '03',
    category: 'AI PMO Transformation',
    title: 'Replacing Manual Packs with Freshness-Gated AIOps Reporting',
    signal:
      'Distributed weekly spreadsheets concealed ₹26.4L in open PO commitments and mixed cash savings with non-cash NOC capacity hours.',
    action:
      'Deployed automated SteerCo pack compiler with ERP/PO commitment ledger, Dual Gross/Net payback split, and automatic >2× cadence staleness flags.',
    outcome:
      'Reclaimed 105+ PMO/NOC hours monthly across reporting and RAID extraction while locking honest Gross (25.0 mo) vs Net (42.9 mo) payback views.',
    proofMetric: '209 hrs/mo portfolio time saved',
    timeframe: 'Q3–Q4 FY26 rollout',
  },
];

export const FORMULA_SPECS: FormulaSpec[] = [
  {
    id: 'F1',
    zone: 'Executive Health & Gate RAG',
    metric: 'Stage-Gate Status (G1–G5)',
    formula: 'Enumerated state (Not Started / In Progress / Pending / Approved / Conditional / Blocked). Requires 100% mandatory exit artefacts signed before W2, W6, W14, W19, W20.',
    source: 'Gate checklists, security sign-offs, decision log',
    cadence: 'Event-driven / weekly roll-up',
    targetThreshold: '100% exit artefacts',
    liveValue: '2 Green · 2 Amber · 1 Not Started',
  },
  {
    id: 'F2',
    zone: 'Executive Health & Gate RAG',
    metric: 'Overall Programme RAG',
    formula: 'Worst-of rule: Red if open S1 > 0, CPI < 0.90, SPI < 0.90, or gate slip > 5 working days. Amber if open S2 > 0, 0.90 ≤ CPI/SPI < 0.95, or slip 1–5d. Green otherwise.',
    source: 'PMO pack, RAID register, IMS, EVM tracker',
    cadence: 'Weekly (PMO) / Monthly (SteerCo)',
    targetThreshold: 'Green / Amber',
    liveValue: 'Red (1 open S1 blocker: R1)',
  },
  {
    id: 'F3',
    zone: 'Executive Health & Gate RAG',
    metric: 'Top S1/S2 Blockers',
    formula: 'Count(RAID_ID WHERE Severity IN (S1,S2) AND Status = Open), ordered by (Probability × Impact) DESC, Age_Days DESC.',
    source: 'RAID register, vendor issue tracker',
    cadence: 'Daily (S1 active) / Weekly',
    targetThreshold: '0 open S1',
    liveValue: '1 S1 · 1 S2 (Pilot)',
  },
  {
    id: 'F4',
    zone: 'Executive Health & Gate RAG',
    metric: 'Executive Decisions Due',
    formula: 'Count(Decision_ID WHERE Status = Pending AND Required_By_Date <= Current_Date + 14 days). Overdue if < Current_Date.',
    source: 'Decision log, CCB register, SteerCo agenda',
    cadence: 'Weekly pre-SteerCo',
    targetThreshold: '0 overdue',
    liveValue: '3 pending · 0 overdue',
  },
  {
    id: 'F5',
    zone: 'Schedule & Critical Path',
    metric: 'IMS Milestone Burn-Up',
    formula: 'Σ(Package_Weight × %_Complete) vs Planned Cumulative Weight (W1–W20); Slip = Forecast_Finish − Baseline_Finish (working days).',
    source: 'Primavera P6 / IMS, sprint logs',
    cadence: 'Weekly',
    targetThreshold: '≤ 0d slip',
    liveValue: '55.7% vs 60.0% plan (W12)',
  },
  {
    id: 'F6',
    zone: 'Schedule & Critical Path',
    metric: 'Schedule Performance Index (SPI)',
    formula: 'SPI = Earned Value (EV) ÷ Planned Value (PV); < 1.0 indicates behind baseline schedule.',
    source: 'PMO EVM workbook, WBS baseline',
    cadence: 'Weekly / Monthly recon',
    targetThreshold: '≥ 0.95',
    liveValue: '0.93 (Amber)',
  },
  {
    id: 'F7',
    zone: 'Schedule & Critical Path',
    metric: 'Readiness Buffer Protection (W17–W19)',
    formula: 'Buffer_Consumption_% = (Days_Consumed_By_Defect_Or_Scope ÷ Total_W17_W19_Buffer_Days) × 100.',
    source: 'IMS critical-path, CCB log, defect tracker',
    cadence: 'Weekly (2×/wk from W15)',
    targetThreshold: '< 50% consumed',
    liveValue: '20.0% consumed (3 / 15d)',
  },
  {
    id: 'F8',
    zone: 'Schedule & Critical Path',
    metric: 'Vendor API Dependency Lag',
    formula: 'Lag_Days = Actual_or_Forecast_Access_Date − Required_By_Date for D1–D5.',
    source: 'Integration tracker, vendor SOW milestones',
    cadence: 'Twice-weekly W1–W12',
    targetThreshold: '0 days lag',
    liveValue: 'D1: +19d · D3: +4d',
  },
  {
    id: 'F9',
    zone: 'Financial & FinOps Control',
    metric: 'Budget vs Actual & Variance',
    formula: 'Cost_Variance_₹ = Baseline_Budget − EAC; Variance_% = ((EAC − Baseline_Budget) ÷ Baseline_Budget) × 100.',
    source: 'ERP/GL actuals, PO register, ₹120L baseline',
    cadence: 'Monthly (POs weekly)',
    targetThreshold: '≤ ±5%',
    liveValue: '-₹3.0L (+2.5% vs ₹120L)',
  },
  {
    id: 'F10',
    zone: 'Financial & FinOps Control',
    metric: 'Committed & Unbilled Exposure',
    formula: 'Total_Obligation = Actual_Paid + Open_PO_Commitments (separated from AC to prevent hidden PO liabilities).',
    source: 'Procurement / PO ledger, AP ledger',
    cadence: 'Weekly / Monthly',
    targetThreshold: '≤ EAC',
    liveValue: '₹95.6L (₹69.2L + ₹26.4L)',
  },
  {
    id: 'F11',
    zone: 'Financial & FinOps Control',
    metric: 'ETC, EAC & CPI',
    formula: 'EAC = Actual_Cost + ETC; CPI = Earned Value (EV) ÷ Actual Cost (AC).',
    source: 'PMO Finance Controller, workstream ETCs',
    cadence: 'Monthly / per material CR',
    targetThreshold: 'CPI ≥ 0.95',
    liveValue: 'CPI 0.97 · EAC ₹123.0L',
  },
  {
    id: 'F12',
    zone: 'Financial & FinOps Control',
    metric: 'Contingency Drawdown',
    formula: 'Remaining_% = ((₹9L_Reserve − Approved_CR_Releases) ÷ ₹9L_Reserve) × 100.',
    source: 'CCB register, Finance reserve ledger',
    cadence: 'Per approved CR / monthly',
    targetThreshold: '> 30% remaining',
    liveValue: '70.0% (₹6.3L remaining)',
  },
  {
    id: 'F13',
    zone: 'Financial & FinOps Control',
    metric: 'Simple Payback (Gross vs Net)',
    formula: 'Gross = (₹120L ÷ ₹57.6L) × 12 = 25.0 mo. Net = (₹120L ÷ (₹57.6L − ₹24.0L)) × 12 = 42.9 mo (undiscounted).',
    source: 'Finance-validated benefits model, FinOps run-cost',
    cadence: 'Quarterly / Gates 2 & 5',
    targetThreshold: 'Transparent dual view',
    liveValue: '25.0 mo gross · 42.9 mo net',
  },
  {
    id: 'F14',
    zone: 'AI & Data Readiness',
    metric: 'Critical-Field Completeness',
    formula: '(Non_Null_Required_Events ÷ Total_Ingested_Events) × 100.',
    source: 'Ingestion pipeline logs, DQ reconciliation',
    cadence: 'Daily automated / weekly roll-up',
    targetThreshold: '≥ 98%',
    liveValue: '98.4%',
  },
  {
    id: 'F15',
    zone: 'AI & Data Readiness',
    metric: 'Shadow-Mode Precision & FPR',
    formula: 'Precision = TP ÷ (TP + FP); FPR = FP ÷ (FP + TN).',
    source: 'Model evaluation harness, NOC adjudication logs',
    cadence: 'Weekly (W11–W18)',
    targetThreshold: 'Precision ≥85% · FPR ≤15%',
    liveValue: '87.2% · 12.8%',
  },
  {
    id: 'F16',
    zone: 'AI & Data Readiness',
    metric: 'Drift & Override Rate',
    formula: 'Override_% = (Rejected_Recommendations ÷ Eligible_Recommendations) × 100; Drift via PSI/KS/KL vs baseline.',
    source: 'AIOps telemetry, policy engine audit log',
    cadence: 'Daily / Weekly model ops',
    targetThreshold: 'PSI < 0.15',
    liveValue: '11.4% override · PSI 0.08',
  },
  {
    id: 'F17',
    zone: 'AI & Data Readiness',
    metric: 'Rollback & Audit Readiness',
    formula: 'Boolean gate check: Model_Version_Pinned, Rollback_Tested, RBAC_Verified, Immutable_Audit_Logs_Active.',
    source: 'Security/IAM audit evidence, ORR checklist',
    cadence: 'Per release / Gates 3 & 4',
    targetThreshold: '4/4 before G4',
    liveValue: '3 / 4 passed',
  },
  {
    id: 'F18',
    zone: 'NOC & Benefits Realisation',
    metric: 'Alarm Noise Reduction',
    formula: '((Baseline_NonActionable_Ratio − Current_Ratio) ÷ Baseline_NonActionable_Ratio) × 100.',
    source: 'EMS/NMS raw vs deduplicated event streams',
    cadence: 'Weekly',
    targetThreshold: '20–30%',
    liveValue: '26.4%',
  },
  {
    id: 'F19',
    zone: 'NOC & Benefits Realisation',
    metric: 'MTTA & MTTR Cohort Deltas',
    formula: 'Delta_% = ((Baseline − Current) ÷ Baseline) × 100 segmented by severity cohort (P1/P2/P3).',
    source: 'ITSM incident timestamps, EMS correlation logs',
    cadence: 'Weekly / 30-60-90d post-live',
    targetThreshold: 'Downward delta',
    liveValue: 'P1 MTTA -28.7% · MTTR -23.9%',
  },
  {
    id: 'F20',
    zone: 'NOC & Benefits Realisation',
    metric: 'ITSM Sync Success Rate',
    formula: '(Successful_Create_Update_Tx ÷ Total_Eligible_ITSM_Tx) × 100.',
    source: 'API gateway & DLQ reconciliation logs',
    cadence: 'Daily ops / weekly PMO',
    targetThreshold: '≥ 95%',
    liveValue: '97.4%',
  },
  {
    id: 'F21',
    zone: 'NOC & Benefits Realisation',
    metric: 'Weekly Active Pilot Users (WAU)',
    formula: '(Distinct_Nominated_Users_≥1_Action_7d ÷ Total_Nominated_Users) × 100 (paired with ≥95% training).',
    source: 'Platform SSO telemetry, LMS records',
    cadence: 'Weekly',
    targetThreshold: '≥ 80% WAU · ≥ 95% train',
    liveValue: '83.3% WAU · 96.7% trained',
  },
];

export const GOVERNANCE_RULES = [
  {
    id: 'GR-1',
    title: 'Lock definitions before claims',
    description:
      'Exact start/stop timestamps, cohort exclusions, and formula versions were published in W1–W4. Unsegmented MTTR across shifting severity mixes is prohibited.',
  },
  {
    id: 'GR-2',
    title: 'Separate leading from lagging indicators',
    description:
      'Telemetry completeness, shadow-mode precision, and override rates are paired directly beside MTTA, MTTR, and Finance-validated payback so model drift surfaces before outages occur.',
  },
  {
    id: 'GR-3',
    title: 'Enforce data-freshness transparency',
    description:
      'Every card displays Last Updated (IST) and Source Status. Any feed stale beyond 2× its expected cadence is automatically flagged Degraded (see Vendor EMS API Feed).',
  },
];

export const DASHBOARD_IMAGES = {
  mineTunnel: '/src/assets/images/private_5g_mine_tunnel_1798651573396.jpg',
  nocCommand: '/src/assets/images/telecom_noc_command_1798651576779.jpg',
};
