import React, { useMemo } from 'react';
import type { ChartConfiguration } from 'chart.js/auto';
import {
  AI_READINESS_GATES,
  AiUseCase,
  DASHBOARD_IMAGES,
  DATA_FEEDS,
} from '../data/pmoData';
import { ChartCanvas } from './ChartCanvas';
import { FreshnessFooter } from './FreshnessFooter';
import { Check, AlertTriangle } from 'lucide-react';
import { CHART_PALETTES, ThemeId } from '../theme';

interface AiTransformationProps {
  theme: ThemeId;
  aiUseCases: AiUseCase[];
  onOpenFormula: (formulaId: string) => void;
}

export const AiTransformation: React.FC<AiTransformationProps> = ({
  theme,
  aiUseCases,
  onOpenFormula,
}) => {
  const palette = CHART_PALETTES[theme];
  const totalHoursSaved = aiUseCases.reduce((acc, u) => acc + u.hoursSavedPerMonth, 0);
  const avgAdoption =
    aiUseCases.length > 0
      ? aiUseCases.reduce((acc, u) => acc + u.adoptionRatePct, 0) / aiUseCases.length
      : 0;
  const totalAnnualRoi = aiUseCases.reduce((acc, u) => acc + u.annualRoiL, 0);

  const aiImpactConfig = useMemo<ChartConfiguration>(
    () => ({
      type: 'bar',
      data: {
        labels: aiUseCases.map((u) => u.id),
        datasets: [
          {
            label: 'Hours Saved / Month',
            data: aiUseCases.map((u) => u.hoursSavedPerMonth),
            backgroundColor: palette.primary,
            borderRadius: 2,
            yAxisID: 'y',
            barPercentage: 0.65,
          },
          {
            label: 'Adoption Rate (%)',
            data: aiUseCases.map((u) => u.adoptionRatePct),
            type: 'line',
            borderColor: palette.secondary,
            backgroundColor: palette.secondary,
            borderWidth: 2,
            pointRadius: 4,
            yAxisID: 'y1',
            tension: 0.2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 12,
              color: palette.legend,
              font: { family: 'DM Sans', size: 11 },
              padding: 14,
            },
          },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            titleColor: palette.tooltipText,
            bodyColor: palette.tooltipText,
            titleFont: { family: 'IBM Plex Mono', size: 11 },
            bodyFont: { family: 'IBM Plex Mono', size: 11 },
            callbacks: {
              title: (items) => {
                const idx = items[0].dataIndex;
                const row = aiUseCases[idx];
                return row ? `${row.id} · ${row.name}` : '';
              },
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: palette.tick, font: { family: 'IBM Plex Mono', size: 11 } },
          },
          y: {
            beginAtZero: true,
            position: 'left',
            grid: { color: palette.grid },
            ticks: {
              color: palette.tick,
              font: { family: 'IBM Plex Mono', size: 10 },
              callback: (v) => `${v}h`,
            },
          },
          y1: {
            min: 60,
            max: 100,
            position: 'right',
            grid: { display: false },
            ticks: {
              color: palette.secondary,
              font: { family: 'IBM Plex Mono', size: 10 },
              callback: (v) => `${v}%`,
            },
          },
        },
      },
    }),
    [aiUseCases, palette]
  );

  return (
    <div className="space-y-8">
      {/* AI & Data Readiness Gate Panel */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden">
        <div className="lg:col-span-4 relative min-h-[220px] bg-gradient-to-br from-[#0F172A] to-[#1E3A5F]">
          <img
            src={DASHBOARD_IMAGES.nocCommand}
            alt="Modern enterprise telecommunications network operations center with analysts reviewing topology telemetry"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/30 to-transparent flex items-end p-6">
            <div>
              <div className="text-xs font-medium text-white/80">
                Model Risk & Audit Controls
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                Shadow-Mode Precision & Human Override Gates
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-8 p-6 flex flex-col justify-between">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              AI & Data Readiness Gates (Pilot Model Governance)
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Enforces data-quality thresholds, precision/FPR gates, drift alerts, and tested rollback before any operator reliance.
            </p>

            <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-4 pb-5 border-b border-[var(--border-subtle)]">
              <div>
                <div className="text-xs text-[var(--text-muted)]">Field Completeness</div>
                <div className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                  {AI_READINESS_GATES.criticalFieldCompletenessPct.toFixed(1)}%
                </div>
                <div className="text-[11px] text-[var(--rag-green)]">
                  Target ≥{AI_READINESS_GATES.completenessTargetPct.toFixed(0)}% ({AI_READINESS_GATES.quarantinedEventsCount} quarantined)
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)]">Shadow Precision</div>
                <div className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                  {AI_READINESS_GATES.shadowPrecisionPct.toFixed(1)}%
                </div>
                <div className="text-[11px] text-[var(--rag-green)]">
                  Target ≥{AI_READINESS_GATES.precisionTargetPct.toFixed(0)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)]">False Positive Rate</div>
                <div className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                  {AI_READINESS_GATES.falsePositiveRatePct.toFixed(1)}%
                </div>
                <div className="text-[11px] text-[var(--rag-green)]">
                  Target ≤{AI_READINESS_GATES.fprTargetPct.toFixed(0)}%
                </div>
              </div>
              <div>
                <div className="text-xs text-[var(--text-muted)]">Override / Drift</div>
                <div className="mt-1 font-mono text-xl font-bold text-[var(--text-primary)] tabular-nums">
                  {AI_READINESS_GATES.overrideRatePct.toFixed(1)}%
                </div>
                <div className="text-[11px] text-[var(--rag-green)]">
                  {AI_READINESS_GATES.driftStatus}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {AI_READINESS_GATES.checks.map((check) => (
                <div key={check.id} className="flex items-start gap-2.5 text-xs">
                  {check.passed ? (
                    <Check className="w-4 h-4 text-[var(--rag-green)] shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[var(--rag-amber)] shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-mono font-semibold text-[var(--text-primary)]">{check.label}</div>
                    <div className="text-[var(--text-muted)] text-[11px]">{check.detail}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <FreshnessFooter feed={DATA_FEEDS.aiops} formulaId="F15" onOpenFormula={onOpenFormula} />
        </div>
      </section>

      {/* AI Transformation Chart + Summary */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
          <div className="mb-4">
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              PMO Lifecycle AI Adoption & Hours Reclaimed
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Six active AI workflows across reporting, schedule prediction, RAID extraction, NOC correlation, FinOps scanning, and schema quality.
            </p>
          </div>
          <ChartCanvas
            config={aiImpactConfig}
            heightClass="h-64"
            ariaLabel="Combo bar and line chart showing monthly hours saved and user adoption percentage across six AI transformation use cases"
          />
          <FreshnessFooter feed={DATA_FEEDS.aiops} formulaId="F16" onOpenFormula={onOpenFormula} />
        </div>

        <div className="lg:col-span-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Portfolio AI Automation Yield
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Aggregated across Production, Shadow Mode, and Pilot Build workflows.
            </p>

            <div className="mt-6 space-y-5 divide-y divide-[var(--border-subtle)]">
              <div>
                <div className="text-xs text-[var(--text-muted)]">Monthly Hours Reclaimed</div>
                <div className="mt-1 font-mono text-3xl font-bold text-[var(--text-primary)] tabular-nums">
                  {totalHoursSaved} hrs
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  ≈ {(totalHoursSaved / 160).toFixed(1)} FTE capacity freed
                </div>
              </div>
              <div className="pt-4">
                <div className="text-xs text-[var(--text-muted)]">Mean Team Adoption Rate</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[var(--rag-green)] tabular-nums">
                  {avgAdoption.toFixed(1)}%
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">Target ≥80% active usage</div>
              </div>
              <div className="pt-4">
                <div className="text-xs text-[var(--text-muted)]">Illustrative Annualized ROI</div>
                <div className="mt-1 font-mono text-2xl font-bold text-[var(--text-primary)] tabular-nums">
                  ₹{totalAnnualRoi.toFixed(1)}L / yr
                </div>
                <div className="text-xs text-[var(--text-muted)] mt-0.5">
                  Includes non-cash triage & PMO reporting capacity
                </div>
              </div>
            </div>
          </div>
          <FreshnessFooter feed={DATA_FEEDS.benefits} formulaId="F17" onOpenFormula={onOpenFormula} />
        </div>
      </section>

      {/* AI Use Cases Table */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        <h3 className="font-display text-base font-semibold text-[var(--text-primary)] mb-1">
          AI Use Case Registry & Human-in-the-Loop Guardrails
        </h3>
        <p className="text-xs text-[var(--text-muted)] mb-4">
          Every workflow requires documented human oversight prior to production actuation or SteerCo release.
        </p>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-left text-[var(--text-muted)]">
                <th className="py-2.5 px-3 font-semibold">ID / Stage</th>
                <th className="py-2.5 px-3 font-semibold">Workflow & Description</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold text-right">Hrs Saved / Mo</th>
                <th className="py-2.5 px-3 font-semibold text-right">Adoption</th>
                <th className="py-2.5 px-3 font-semibold text-right">Est. ROI / Yr</th>
                <th className="py-2.5 px-3 font-semibold">Human Guardrail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {aiUseCases.map((u) => (
                <tr key={u.id} className="hover:bg-[var(--bg-subtle)]">
                  <td className="py-3 px-3 whitespace-nowrap">
                    <div className="font-mono font-semibold text-[var(--text-primary)]">{u.id}</div>
                    <div className="text-[11px] text-[var(--text-muted)]">{u.lifecycleStage}</div>
                  </td>
                  <td className="py-3 px-3 max-w-sm">
                    <div className="font-medium text-[var(--text-primary)]">{u.name}</div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{u.description}</div>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <span
                      className={`font-semibold ${
                        u.status === 'Production'
                          ? 'text-[var(--rag-green)]'
                          : u.status === 'Shadow Mode'
                            ? 'text-[var(--accent-primary)]'
                            : 'text-[var(--rag-amber)]'
                      }`}
                    >
                      {u.status}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-right font-semibold text-[var(--text-primary)]">
                    {u.hoursSavedPerMonth}h
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-right text-[var(--text-secondary)]">
                    {u.adoptionRatePct}%
                  </td>
                  <td className="py-3 px-3 font-mono tabular-nums text-right font-semibold text-[var(--text-primary)]">
                    ₹{u.annualRoiL.toFixed(1)}L
                  </td>
                  <td className="py-3 px-3 text-[var(--text-secondary)] max-w-xs">{u.guardrail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
