import type {
  AiUseCase,
  BusinessUnit,
  ChangeRequest,
  ExecutiveDecision,
  ProjectRecord,
  ProjectTier,
  Quarter,
  RagStatus,
  RaidItem,
  SeverityLevel,
  StageGate,
  VendorDependency,
} from './pmoData';

export interface SchemaColumn {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'enum';
  required?: boolean;
  values?: string[];
}

export interface DatasetPayload {
  key: string;
  file: string;
  sheetName: string;
  label: string;
  primaryKey: string;
  foreignKeys: string[];
  cadenceHours: number;
  cadenceLabel: string;
  source: string;
  columns: SchemaColumn[];
  rowCount: number;
  lastModifiedUtc: string;
  rows: Record<string, string | number | boolean>[];
}

export interface AllDatasetsResponse {
  schemaVersion: string;
  title: string;
  compatibleWith: string[];
  datasets: DatasetPayload[];
}

function asNum(v: unknown, fallback = 0): number {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

function asStr(v: unknown, fallback = ''): string {
  return String(v ?? fallback).trim();
}

function asBool(v: unknown): boolean {
  if (typeof v === 'boolean') return v;
  const s = String(v ?? '').trim().toLowerCase();
  return s === 'true' || s === '1' || s === 'yes';
}

function daysBetween(startIso: string, endIso: string): number {
  const a = new Date(startIso).getTime();
  const b = new Date(endIso).getTime();
  if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
  return Math.round((b - a) / 86400000);
}

export interface DerivedDashboardData {
  projects: ProjectRecord[];
  stageGates: StageGate[];
  vendorDependencies: VendorDependency[];
  raidItems: RaidItem[];
  changeRequests: ChangeRequest[];
  executiveDecisions: ExecutiveDecision[];
  aiUseCases: AiUseCase[];
  contingencyReleasedL: number;
  contingencyReserveL: number;
}

export function deriveDashboardFromDatasets(datasets: DatasetPayload[]): DerivedDashboardData {
  const byKey = new Map<string, DatasetPayload>(datasets.map((d) => [d.key, d]));

  // 1. RAID register (derived first so project S1/S2 counts and risk scores roll up live!)
  const raidRows = byKey.get('raid_register')?.rows ?? [];
  const projectRows = byKey.get('projects_finops')?.rows ?? [];
  const projectCodeMap = new Map<string, string>(
    projectRows.map((p) => [asStr(p.project_id), asStr(p.project_code)])
  );

  const raidItems: RaidItem[] = raidRows.map((r) => {
    const prob = Math.min(5, Math.max(1, asNum(r.probability, 1)));
    const imp = Math.min(5, Math.max(1, asNum(r.impact, 1)));
    const projectId = asStr(r.project_id);
    return {
      id: asStr(r.raid_id),
      type: (asStr(r.type, 'Risk') as RaidItem['type']),
      projectId,
      projectCode: projectCodeMap.get(projectId) || projectId,
      title: asStr(r.title),
      severity: (asStr(r.severity, 'S3') as SeverityLevel),
      probability: prob,
      impact: imp,
      score: prob * imp,
      ageDays: asNum(r.age_days, 0),
      owner: asStr(r.owner),
      status: (asStr(r.status, 'Open') as RaidItem['status']),
      aiEarlyWarning: asStr(r.ai_early_warning),
      mitigationPlan: asStr(r.mitigation_plan),
      escalationPath: asStr(r.escalation_path),
    };
  });

  // 2. Projects & FinOps master ledger (EAC, S1/S2 counts, max risk score computed dynamically!)
  const projects: ProjectRecord[] = projectRows.map((p) => {
    const id = asStr(p.project_id);
    const ac = asNum(p.actual_cost_l);
    const etc = asNum(p.etc_l);
    const openForProject = raidItems.filter((r) => r.projectId === id && r.status !== 'Closed');
    const openS1Count = openForProject.filter((r) => r.severity === 'S1').length;
    const openS2Count = openForProject.filter((r) => r.severity === 'S2').length;
    const maxRiskScore =
      openForProject.length > 0
        ? Math.max(...openForProject.map((r) => r.score))
        : 0;

    return {
      id,
      code: asStr(p.project_code),
      name: asStr(p.project_name),
      domain: asStr(p.domain, 'Private 5G / Infra') as ProjectRecord['domain'],
      businessUnit: asStr(p.business_unit, 'Mining Ops') as BusinessUnit,
      quarter: asStr(p.quarter, 'Q4 FY26') as Quarter,
      tier: asStr(p.tier, 'Tier 1') as ProjectTier,
      owner: asStr(p.owner),
      status: asStr(p.status, 'Active') as ProjectRecord['status'],
      baselineBudgetL: asNum(p.baseline_budget_l),
      actualCostL: ac,
      committedPoL: asNum(p.committed_po_l),
      etcL: etc,
      eacL: Number((ac + etc).toFixed(2)),
      plannedValueL: asNum(p.planned_value_l),
      earnedValueL: asNum(p.earned_value_l),
      annualRunCostL: asNum(p.annual_run_cost_l),
      annualGrossBenefitL: asNum(p.annual_gross_benefit_l),
      onTimePct: asNum(p.on_time_pct),
      strategicAlignmentPct: asNum(p.strategic_alignment_pct),
      openS1Count,
      openS2Count,
      gateSlipDays: asNum(p.gate_slip_days),
      riskScore: maxRiskScore,
      aiMaturityLevel: Math.min(5, Math.max(1, asNum(p.ai_maturity_level, 2))) as 1 | 2 | 3 | 4 | 5,
      aiMaturityLabel: asStr(p.ai_maturity_label, 'L2 Automated Telemetry'),
      summary: asStr(p.summary),
      phaseVarianceDays: [
        asNum(p.phase_w1_4_var),
        asNum(p.phase_w5_8_var),
        asNum(p.phase_w9_12_var),
        asNum(p.phase_w13_16_var),
        asNum(p.phase_w17_20_var),
      ],
      isFlagship: asBool(p.is_flagship),
    };
  });

  // 3. Stage-Gates grouped cleanly by gate_code
  const gateRows = byKey.get('stage_gates')?.rows ?? [];
  const gateGroups = new Map<string, Record<string, string | number | boolean>[]>();
  for (const row of gateRows) {
    const code = asStr(row.gate_code);
    if (!gateGroups.has(code)) gateGroups.set(code, []);
    gateGroups.get(code)!.push(row);
  }
  const stageGates: StageGate[] = Array.from(gateGroups.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([code, items]) => {
      const first = items[0];
      const artefacts = items.map((item) => ({
        id: asStr(item.artefact_id),
        title: asStr(item.artefact_title),
        complete: asBool(item.complete),
        mandatory: asBool(item.mandatory),
      }));
      const mandatory = artefacts.filter((a) => a.mandatory);
      const doneCount = mandatory.filter((a) => a.complete).length;
      const targetWeek = asNum(first.target_week);
      const forecastWeek = asNum(first.forecast_week);

      let status: StageGate['status'] = 'Not Started';
      let rag: RagStatus = 'Green';

      if (mandatory.length > 0 && doneCount === mandatory.length) {
        status = 'Approved (Green)';
        rag = 'Green';
      } else if (forecastWeek > targetWeek) {
        status = 'Conditional / Rework (Amber)';
        rag = 'Amber';
      } else if (doneCount > 0 || code === 'G4') {
        status = 'In Progress';
        rag = 'Amber';
      } else {
        status = 'Not Started';
        rag = 'Green';
      }

      return {
        id: code,
        code,
        name: asStr(first.gate_name),
        targetWeek,
        forecastWeek,
        status,
        rag,
        owner: asStr(first.owner),
        decisionSummary: asStr(first.decision_summary),
        artefacts,
      };
    });

  // 4. Vendor Dependencies (lag_days dynamically computed from forecast_date - required_by_date)
  const depRows = byKey.get('vendor_dependencies')?.rows ?? [];
  const vendorDependencies: VendorDependency[] = depRows.map((d) => {
    const reqDate = asStr(d.required_by_date);
    const fcDate = asStr(d.forecast_date);
    const lagDays = Math.max(0, daysBetween(reqDate, fcDate));
    return {
      id: asStr(d.dependency_id),
      name: asStr(d.name),
      vendor: asStr(d.vendor),
      requiredByDate: reqDate,
      forecastDate: fcDate,
      lagDays,
      owner: asStr(d.owner),
      status: asStr(d.status, 'On Track') as VendorDependency['status'],
      impactArea: asStr(d.impact_area),
      mitigation: asStr(d.mitigation),
    };
  });

  // 5. Change Requests & Executive Decisions
  const cdRows = byKey.get('changes_decisions')?.rows ?? [];
  const changeRequests: ChangeRequest[] = cdRows
    .filter((r) => asStr(r.record_type).toLowerCase() === 'cr')
    .map((r) => ({
      id: asStr(r.record_id),
      title: asStr(r.title),
      type: asStr(r.category, 'Scope') as ChangeRequest['type'],
      status: asStr(r.status, 'Pending CCB') as ChangeRequest['status'],
      budgetImpactL: asNum(r.budget_impact_l),
      scheduleImpactDays: asNum(r.schedule_impact_days),
      submittedBy: asStr(r.owner),
      decisionDate: asStr(r.due_or_decision_date),
      rationale: asStr(r.rationale_or_options),
      evidenceRequired: asStr(r.evidence_required),
    }));

  const refDateMs = new Date('2026-12-30T00:00:00Z').getTime();
  const executiveDecisions: ExecutiveDecision[] = cdRows
    .filter((r) => asStr(r.record_type).toLowerCase() === 'decision')
    .map((r) => {
      const due = asStr(r.due_or_decision_date);
      const dueMs = new Date(due).getTime();
      const daysRemaining = Number.isFinite(dueMs)
        ? Math.round((dueMs - refDateMs) / 86400000)
        : 0;
      const pid = asStr(r.project_id);
      return {
        id: asStr(r.record_id),
        title: asStr(r.title),
        forum: asStr(r.category, 'SteerCo') as ExecutiveDecision['forum'],
        owner: asStr(r.owner),
        requiredBy: due,
        daysRemaining,
        status: asStr(r.status, 'Pending') as ExecutiveDecision['status'],
        linkedProject: projectCodeMap.get(pid) || pid,
        optionsSummary: asStr(r.rationale_or_options),
      };
    });

  const contingencyReserveL = 9.0;
  const contingencyReleasedL = changeRequests
    .filter((cr) => cr.status === 'Approved')
    .reduce((sum, cr) => sum + cr.budgetImpactL, 0);

  // 6. AI Ops Use Cases
  const aiRows = byKey.get('ai_ops_benefits')?.rows ?? [];
  const aiUseCases: AiUseCase[] = aiRows.map((u) => ({
    id: asStr(u.use_case_id),
    lifecycleStage: asStr(u.lifecycle_stage),
    name: asStr(u.name),
    description: asStr(u.description),
    hoursSavedPerMonth: asNum(u.hours_saved_per_month),
    adoptionRatePct: asNum(u.adoption_rate_pct),
    annualRoiL: asNum(u.annual_roi_l),
    status: asStr(u.status, 'Pilot Build') as AiUseCase['status'],
    guardrail: asStr(u.guardrail),
    owner: asStr(u.owner),
  }));

  return {
    projects,
    stageGates,
    vendorDependencies,
    raidItems,
    changeRequests,
    executiveDecisions,
    aiUseCases,
    contingencyReleasedL,
    contingencyReserveL,
  };
}
