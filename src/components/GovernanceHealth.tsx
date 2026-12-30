import React, { useState } from 'react';
import {
  DATA_FEEDS,
  NOC_BENEFITS_METRICS,
  PILOT_ENVELOPE,
  ProjectRecord,
  StageGate,
  VendorDependency,
} from '../data/pmoData';
import { FreshnessFooter } from './FreshnessFooter';
import { RagLabel } from './RagLabel';
import { CheckSquare, Square } from 'lucide-react';

interface GovernanceHealthProps {
  filteredProjects: ProjectRecord[];
  stageGates: StageGate[];
  vendorDependencies: VendorDependency[];
  onToggleGateArtefact: (artefactId: string, nextComplete: boolean) => void;
  onOpenFormula: (formulaId: string) => void;
}

const PHASE_LABELS = ['W1–W4', 'W5–W8', 'W9–W12', 'W13–W16', 'W17–W20'];

export const GovernanceHealth: React.FC<GovernanceHealthProps> = ({
  filteredProjects,
  stageGates,
  vendorDependencies,
  onToggleGateArtefact,
  onOpenFormula,
}) => {
  const [selectedGateId, setSelectedGateId] = useState<string>('G3');
  const selectedGate = stageGates.find((g) => g.id === selectedGateId) || stageGates[0];

  const toggleArtefact = (artefactId: string, currentComplete: boolean) => {
    onToggleGateArtefact(artefactId, !currentComplete);
  };

  const bufferRemainingPct =
    ((PILOT_ENVELOPE.bufferTotalDays - PILOT_ENVELOPE.bufferConsumedDays) /
      PILOT_ENVELOPE.bufferTotalDays) *
    100;
  const bufferConsumedPct = 100 - bufferRemainingPct;

  const getHeatmapCellStyle = (days: number) => {
    if (days >= 4) return 'bg-[var(--rag-red-bg)] text-[var(--rag-red-text)] font-semibold';
    if (days >= 2) return 'bg-[var(--rag-amber-bg)] text-[var(--rag-amber-text)] font-medium';
    if (days === 1) return 'bg-[var(--rag-amber-soft-bg)] text-[var(--rag-amber-soft-text)]';
    if (days <= -1) return 'bg-[var(--rag-green-bg)] text-[var(--rag-green-text)] font-medium';
    return 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]';
  };

  return (
    <div className="space-y-8">
      {/* Stage-Gate Compliance Tracker */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Stage-Gate Compliance Tracker (G1–G5)
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Select any gate to inspect mandatory exit artefacts. Click checklist items to test readiness impact. Gate 5 enforces BAU acceptance and named Finance benefit owners.
            </p>
          </div>
          <div className="text-xs text-[var(--text-muted)] font-mono tabular-nums">
            Target weeks: W2 · W6 · W14 · W19 · W20
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-6">
          {stageGates.map((gate) => {
            const doneCount = gate.artefacts.filter((a) => a.complete).length;
            const totalCount = gate.artefacts.length;
            const active = gate.id === selectedGate.id;
            return (
              <button
                key={gate.id}
                type="button"
                onClick={() => setSelectedGateId(gate.id)}
                className={`text-left p-4 border transition-colors cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-subtle)]'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-bold text-[var(--text-primary)]">{gate.code}</span>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    W{gate.targetWeek}
                    {gate.forecastWeek !== gate.targetWeek ? ` → W${gate.forecastWeek}` : ''}
                  </span>
                </div>
                <div className="mt-1.5 text-xs font-medium text-[var(--text-secondary)] truncate">
                  {gate.name}
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <RagLabel
                    status={gate.rag}
                    label={
                      gate.status === 'Approved (Green)'
                        ? 'Approved'
                        : gate.status === 'Conditional / Rework (Amber)'
                          ? 'Conditional'
                          : gate.status === 'Not Started'
                            ? 'Planned'
                            : 'In Progress'
                    }
                  />
                  <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                    {doneCount}/{totalCount}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Gate Detail */}
        <div className="border-t border-[var(--border-subtle)] pt-5 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5">
            <div className="text-xs text-[var(--text-muted)]">
              Gate {selectedGate.code} · Owner: {selectedGate.owner} · Status: {selectedGate.status}
            </div>
            <h3 className="mt-1 font-display text-base font-semibold text-[var(--text-primary)]">
              {selectedGate.name}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {selectedGate.decisionSummary}
            </p>
            {selectedGate.id === 'G5' && (
              <p className="mt-3 text-xs text-[var(--rag-amber)] font-medium">
                Mandatory Closure Rule: Technical go-live alone cannot pass Gate 5. Runbooks, RBAC audit sign-off, and named Finance benefit owners are required.
              </p>
            )}
          </div>
          <div className="lg:col-span-7">
            <div className="text-xs font-semibold text-[var(--text-primary)] mb-3">
              Mandatory Exit Artefacts (click to toggle)
            </div>
            <div className="divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              {selectedGate && selectedGate.artefacts.map((artefact) => (
                <button
                  key={artefact.id}
                  type="button"
                  onClick={() => toggleArtefact(artefact.id, artefact.complete)}
                  className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[var(--bg-subtle)] transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    {artefact.complete ? (
                      <CheckSquare className="w-4 h-4 text-[var(--rag-green)] shrink-0" />
                    ) : (
                      <Square className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
                    )}
                    <span
                      className={`text-xs ${
                        artefact.complete ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {artefact.title}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--text-muted)] shrink-0">
                    {artefact.complete ? 'Signed' : 'Pending'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <FreshnessFooter feed={DATA_FEEDS.ims} formulaId="F1" onOpenFormula={onOpenFormula} />
      </section>

      {/* Readiness Buffer + Milestone Variance Heatmap */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              W17–W19 Readiness Buffer Protection
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Dedicated contingency window ahead of Gate 4 ORR and Gate 5 handover. Alert triggers if unapproved CR maps here.
            </p>

            <div className="mt-6">
              <div className="flex items-baseline justify-between mb-2">
                <span className="font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                  {bufferRemainingPct.toFixed(0)}%
                </span>
                <span className="text-xs font-medium text-[var(--rag-green)]">
                  {PILOT_ENVELOPE.bufferTotalDays - PILOT_ENVELOPE.bufferConsumedDays} of{' '}
                  {PILOT_ENVELOPE.bufferTotalDays} days protected
                </span>
              </div>
              <div className="w-full h-3 bg-[var(--border-subtle)] flex overflow-hidden">
                <div
                  className="bg-[var(--rag-amber)] h-full transition-all"
                  style={{ width: `${bufferConsumedPct}%` }}
                  aria-label="Buffer consumed"
                />
                <div
                  className="bg-[var(--accent-primary)] h-full transition-all"
                  style={{ width: `${bufferRemainingPct}%` }}
                  aria-label="Buffer remaining"
                />
              </div>
              <div className="mt-2 flex justify-between text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                <span>Consumed: {PILOT_ENVELOPE.bufferConsumedDays}d ({bufferConsumedPct.toFixed(0)}%)</span>
                <span>Target: &lt;50% used</span>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs text-[var(--text-secondary)]">
              <div className="flex justify-between">
                <span>Unapproved CRs targeting W17–W19</span>
                <span className="font-mono font-semibold text-[var(--rag-green)] tabular-nums">0</span>
              </div>
              <div className="flex justify-between">
                <span>Defects absorbed inside buffer</span>
                <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">3 days</span>
              </div>
              <div className="flex justify-between">
                <span>Closed-loop actuation CR-04</span>
                <span className="font-mono font-semibold text-[var(--rag-red)]">Rejected</span>
              </div>
            </div>
          </div>

          <FreshnessFooter feed={DATA_FEEDS.ims} formulaId="F7" onOpenFormula={onOpenFormula} />
        </div>

        <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Milestone Variance Heatmap (Working Days Slip vs Baseline)
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Negative values indicate ahead of plan; positive values expose upstream dependency slip before UAT.
            </p>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                  <th className="py-2.5 pr-4 font-semibold">Programme</th>
                  {PHASE_LABELS.map((phase) => (
                    <th key={phase} className="py-2.5 px-2 font-mono font-semibold text-center">
                      {phase}
                    </th>
                  ))}
                  <th className="py-2.5 pl-4 font-semibold text-right">Resource Pressure</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredProjects.map((project) => (
                  <tr key={project.id} className="hover:bg-[var(--bg-subtle)]">
                    <td className="py-3 pr-4">
                      <div className="font-mono font-semibold text-[var(--text-primary)]">{project.code}</div>
                      <div className="text-[11px] text-[var(--text-muted)] truncate max-w-[200px]">
                        {project.businessUnit}
                      </div>
                    </td>
                    {project.phaseVarianceDays.map((days, idx) => (
                      <td key={idx} className="p-1.5 text-center">
                        <div
                          className={`py-2 font-mono tabular-nums text-[11px] ${getHeatmapCellStyle(
                            days
                          )}`}
                        >
                          {days > 0 ? `+${days}d` : `${days}d`}
                        </div>
                      </td>
                    ))}
                    <td className="py-3 pl-4 text-right font-mono tabular-nums text-[11px]">
                      {project.openS1Count > 0 ? (
                        <span className="text-[var(--rag-red)] font-semibold">OEM API constrained</span>
                      ) : project.openS2Count > 0 ? (
                        <span className="text-[var(--rag-amber)] font-medium">Shared SRE/OT queue</span>
                      ) : (
                        <span className="text-[var(--rag-green)]">Nominal</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <FreshnessFooter feed={DATA_FEEDS.ims} formulaId="F5" onOpenFormula={onOpenFormula} />
        </div>
      </section>

      {/* Vendor API Dependency Lag Register */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-4">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Vendor API & Upstream Dependency Lag (D1–D5)
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Formula: Lag_Days = Actual or Forecast Access Date − Required By Date. Exposes credential and schema blockers early.
            </p>
          </div>
          <span className="text-xs font-semibold text-[var(--rag-amber)]">
            Live EMS feed flagged Degraded (&gt;2× daily cadence)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)] bg-[var(--bg-subtle)]">
                <th className="py-2.5 px-3 font-semibold">ID</th>
                <th className="py-2.5 px-3 font-semibold">Dependency & Vendor</th>
                <th className="py-2.5 px-3 font-semibold">Required By</th>
                <th className="py-2.5 px-3 font-semibold">Forecast</th>
                <th className="py-2.5 px-3 font-semibold text-right">Lag (Days)</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold">Mitigation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {vendorDependencies.map((dep) => (
                <tr key={dep.id} className="hover:bg-[var(--bg-subtle)]">
                  <td className="py-3 px-3 font-mono font-semibold text-[var(--text-primary)]">{dep.id}</td>
                  <td className="py-3 px-3">
                    <div className="font-medium text-[var(--text-primary)]">{dep.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">
                      {dep.vendor} · {dep.impactArea}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                    {dep.requiredByDate}
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-[var(--text-secondary)] whitespace-nowrap">
                    {dep.forecastDate}
                  </td>
                  <td
                    className={`py-3 px-3 font-mono tabular-nums text-right font-semibold whitespace-nowrap ${
                      dep.lagDays >= 10
                        ? 'text-[var(--rag-red)]'
                        : dep.lagDays > 0
                          ? 'text-[var(--rag-amber)]'
                          : 'text-[var(--rag-green)]'
                    }`}
                  >
                    {dep.lagDays > 0 ? `+${dep.lagDays}d` : `${dep.lagDays}d`}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <RagLabel
                      status={
                        dep.status === 'Blocked'
                          ? 'Red'
                          : dep.status === 'Delayed'
                            ? 'Amber'
                            : 'Green'
                      }
                      label={dep.status}
                    />
                  </td>
                  <td className="py-3 px-3 text-[var(--text-secondary)] max-w-xs">{dep.mitigation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <FreshnessFooter feed={DATA_FEEDS.emsApi} formulaId="F8" onOpenFormula={onOpenFormula} />
      </section>

      {/* NOC & Benefits Realisation */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        <div className="mb-5">
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
            NOC Operational Performance & 30/60/90-Day Benefits Realisation
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Cohort-segmented MTTA/MTTR deltas (preventing severity-mix distortion) paired with cash vs non-cash value tracking and disbenefit monitoring.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 pb-6 border-b border-[var(--border-subtle)]">
          <div>
            <div className="text-xs text-[var(--text-muted)]">Alarm Noise Reduction</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {NOC_BENEFITS_METRICS.alarmNoiseReductionPct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-[var(--rag-green)] font-medium">
              Target: {NOC_BENEFITS_METRICS.noiseTargetRange}
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">ITSM Sync Success Rate</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {NOC_BENEFITS_METRICS.itsmSyncSuccessPct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-[var(--rag-green)] font-medium">
              Target: ≥{NOC_BENEFITS_METRICS.itsmTargetPct.toFixed(0)}% (DLQ reconciled)
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">Weekly Active Pilot Users</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {NOC_BENEFITS_METRICS.weeklyActiveUsersPct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-[var(--text-muted)]">
              {NOC_BENEFITS_METRICS.usersRatio} (target ≥80%)
            </div>
          </div>
          <div>
            <div className="text-xs text-[var(--text-muted)]">NOC Training Completion</div>
            <div className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
              {NOC_BENEFITS_METRICS.trainingCompletionPct.toFixed(1)}%
            </div>
            <div className="text-[11px] text-[var(--rag-green)] font-medium">
              Target: ≥{NOC_BENEFITS_METRICS.trainingTargetPct.toFixed(0)}%
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 overflow-x-auto">
            <h4 className="text-xs font-semibold text-[var(--text-primary)] mb-3">
              MTTA & MTTR Cohort Deltas (Segmented by Severity)
            </h4>
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] text-left text-[var(--text-muted)]">
                  <th className="py-2 pr-2 font-semibold">Cohort</th>
                  <th className="py-2 px-2 font-semibold text-right">MTTA Base → Now</th>
                  <th className="py-2 px-2 font-semibold text-right">Delta</th>
                  <th className="py-2 px-2 font-semibold text-right">MTTR Base → Now</th>
                  <th className="py-2 pl-2 font-semibold text-right">Delta</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)] font-mono tabular-nums">
                {NOC_BENEFITS_METRICS.cohorts.map((c) => {
                  const mttaDelta = ((c.baselineMttaMin - c.currentMttaMin) / c.baselineMttaMin) * 100;
                  const mttrDelta = ((c.baselineMttrMin - c.currentMttrMin) / c.baselineMttrMin) * 100;
                  return (
                    <tr key={c.severity}>
                      <td className="py-2.5 pr-2 font-sans font-medium text-[var(--text-primary)]">{c.severity}</td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">
                        {c.baselineMttaMin.toFixed(1)} → {c.currentMttaMin.toFixed(1)}m
                      </td>
                      <td className="py-2.5 px-2 text-right font-semibold text-[var(--rag-green)]">
                        -{mttaDelta.toFixed(1)}%
                      </td>
                      <td className="py-2.5 px-2 text-right text-[var(--text-secondary)]">
                        {c.baselineMttrMin.toFixed(0)} → {c.currentMttrMin.toFixed(1)}m
                      </td>
                      <td className="py-2.5 pl-2 text-right font-semibold text-[var(--rag-green)]">
                        -{mttrDelta.toFixed(1)}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="lg:col-span-6 space-y-5">
            <div>
              <h4 className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                Benefits Ledger (Cash vs Non-Cash Capacity)
              </h4>
              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {NOC_BENEFITS_METRICS.benefitsLedger.map((b) => (
                  <div key={b.id} className="py-2 flex items-center justify-between gap-3">
                    <div>
                      <span className="font-medium text-[var(--text-primary)]">{b.title}</span>
                      <span className="text-[var(--text-muted)] ml-2">· {b.type}</span>
                    </div>
                    <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums shrink-0">
                      ₹{b.annualValueL.toFixed(1)}L/yr
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                Disbenefit Monitoring
              </h4>
              <div className="divide-y divide-[var(--border-subtle)] text-xs">
                {NOC_BENEFITS_METRICS.disbenefits.map((d) => (
                  <div key={d.id} className="py-2 flex items-start justify-between gap-3">
                    <div>
                      <div className="font-medium text-[var(--text-primary)]">{d.label}</div>
                      <div className="text-[11px] text-[var(--text-muted)]">{d.note}</div>
                    </div>
                    <span
                      className={`font-semibold shrink-0 ${
                        d.state === 'Watch' ? 'text-[var(--rag-amber)]' : 'text-[var(--rag-green)]'
                      }`}
                    >
                      {d.state}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <FreshnessFooter feed={DATA_FEEDS.benefits} formulaId="F19" onOpenFormula={onOpenFormula} />
      </section>
    </div>
  );
};
