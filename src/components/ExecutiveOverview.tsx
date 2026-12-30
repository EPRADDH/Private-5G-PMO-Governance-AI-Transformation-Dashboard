import React, { useMemo } from 'react';
import type { ChartConfiguration } from 'chart.js/auto';
import {
  CASE_STUDY_CARDS,
  DASHBOARD_IMAGES,
  DATA_FEEDS,
  FINOPS_MONTHLY_BURN,
  IMS_BURNUP_DATA,
  PILOT_ENVELOPE,
  ProjectRecord,
  StageGate,
} from '../data/pmoData';
import { ChartCanvas } from './ChartCanvas';
import { FreshnessFooter } from './FreshnessFooter';
import { RagLabel } from './RagLabel';
import { CHART_PALETTES, ThemeId } from '../theme';

interface ExecutiveOverviewProps {
  theme: ThemeId;
  filteredProjects: ProjectRecord[];
  stageGates: StageGate[];
  contingencyRemainingL: number;
  contingencyReserveL: number;
  onOpenFormula: (formulaId: string) => void;
  onSelectProject: (project: ProjectRecord) => void;
  onNavigateTab: (tab: 'overview' | 'governance' | 'raid' | 'ai' | 'data') => void;
}

export const ExecutiveOverview: React.FC<ExecutiveOverviewProps> = ({
  theme,
  filteredProjects,
  stageGates,
  contingencyRemainingL,
  contingencyReserveL,
  onOpenFormula,
  onSelectProject,
  onNavigateTab,
}) => {
  const palette = CHART_PALETTES[theme];
  const finopsChartConfig = useMemo<ChartConfiguration>(
    () => ({
      type: 'line',
      data: {
        labels: FINOPS_MONTHLY_BURN.labels,
        datasets: [
          {
            label: 'Total Obligation (Paid + Open PO)',
            data: FINOPS_MONTHLY_BURN.committedCumL,
            borderColor: palette.dashedLine,
            backgroundColor: 'transparent',
            borderDash: [4, 4],
            borderWidth: 1.75,
            pointRadius: 2.5,
            pointBackgroundColor: palette.dashedLine,
            tension: 0.2,
            fill: false,
          },
          {
            label: 'Baseline Plan (₹120L)',
            data: FINOPS_MONTHLY_BURN.plannedCumL,
            borderColor: palette.mutedLine,
            borderWidth: 1.75,
            pointRadius: 2,
            pointBackgroundColor: palette.mutedLine,
            tension: 0.2,
            fill: false,
          },
          {
            label: 'Actual Cost (AC)',
            data: FINOPS_MONTHLY_BURN.actualCumL,
            borderColor: palette.primary,
            backgroundColor: palette.primaryFill,
            borderWidth: 2.5,
            pointRadius: 3.5,
            pointBackgroundColor: palette.primary,
            tension: 0.2,
            fill: true,
          },
          {
            label: 'EAC Forecast (₹123.0L)',
            data: FINOPS_MONTHLY_BURN.forecastCumL,
            borderColor: palette.ragAmber,
            borderDash: [5, 3],
            borderWidth: 2,
            pointRadius: 3,
            pointBackgroundColor: palette.ragAmber,
            tension: 0.2,
            fill: false,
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
              boxHeight: 2,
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
            padding: 10,
            callbacks: {
              label: (ctx) =>
                ctx.parsed.y !== null ? `${ctx.dataset.label}: ₹${ctx.parsed.y.toFixed(1)}L` : '',
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: palette.tick, font: { family: 'IBM Plex Mono', size: 10 } },
          },
          y: {
            beginAtZero: true,
            max: 140,
            grid: { color: palette.grid },
            ticks: {
              color: palette.tick,
              font: { family: 'IBM Plex Mono', size: 10 },
              callback: (v) => `₹${v}L`,
            },
          },
        },
      },
    }),
    [palette]
  );

  const burnupChartConfig = useMemo<ChartConfiguration>(
    () => ({
      type: 'line',
      data: {
        labels: IMS_BURNUP_DATA.weeks,
        datasets: [
          {
            label: 'Planned Cumulative Weight (%)',
            data: IMS_BURNUP_DATA.plannedPct,
            borderColor: palette.mutedLine,
            borderWidth: 1.75,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Actual % Physical Complete',
            data: IMS_BURNUP_DATA.actualPct,
            borderColor: palette.primary,
            backgroundColor: palette.primaryFill,
            borderWidth: 2.5,
            pointRadius: 2.5,
            pointBackgroundColor: palette.primary,
            tension: 0.25,
            fill: true,
          },
          {
            label: 'Forecast Burn-Up (Buffer Protected)',
            data: IMS_BURNUP_DATA.forecastPct,
            borderColor: palette.ragGreen,
            borderDash: [4, 4],
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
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
              boxHeight: 2,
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
            padding: 10,
            callbacks: {
              label: (ctx) =>
                ctx.parsed.y !== null ? `${ctx.dataset.label}: ${ctx.parsed.y.toFixed(1)}%` : '',
            },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: palette.tick, font: { family: 'IBM Plex Mono', size: 10 }, maxTicksLimit: 10 },
          },
          y: {
            beginAtZero: true,
            max: 105,
            grid: { color: palette.grid },
            ticks: {
              color: palette.tick,
              font: { family: 'IBM Plex Mono', size: 10 },
              callback: (v) => `${v}%`,
            },
          },
        },
      },
    }),
    [palette]
  );

  const portfolioValueConfig = useMemo<ChartConfiguration>(() => {
    const labels = filteredProjects.map((p) => p.code);
    const alignment = filteredProjects.map((p) => p.strategicAlignmentPct);
    const onTime = filteredProjects.map((p) => p.onTimePct);

    return {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Strategic Alignment (%)',
            data: alignment,
            backgroundColor: palette.primary,
            borderRadius: 2,
            barPercentage: 0.72,
            categoryPercentage: 0.65,
          },
          {
            label: 'On-Time Delivery (%)',
            data: onTime,
            backgroundColor: palette.secondary,
            borderRadius: 2,
            barPercentage: 0.72,
            categoryPercentage: 0.65,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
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
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: palette.tick, font: { family: 'IBM Plex Mono', size: 10 } },
          },
          y: {
            min: 60,
            max: 100,
            grid: { color: palette.grid },
            ticks: {
              color: palette.tick,
              font: { family: 'IBM Plex Mono', size: 10 },
              callback: (v) => `${v}%`,
            },
          },
        },
      },
    };
  }, [filteredProjects, palette]);

  const flagshipProject = filteredProjects.find((p) => p.isFlagship) || filteredProjects[0];
  const grossPaybackLive = flagshipProject
    ? (flagshipProject.baselineBudgetL / Math.max(0.1, flagshipProject.annualGrossBenefitL)) * 12
    : 25.0;
  const netBenefitLive = flagshipProject
    ? Math.max(0.1, flagshipProject.annualGrossBenefitL - flagshipProject.annualRunCostL)
    : 33.6;
  const netPaybackLive = flagshipProject
    ? (flagshipProject.baselineBudgetL / netBenefitLive) * 12
    : 42.9;

  const paybackConfig = useMemo<ChartConfiguration>(
    () => ({
      type: 'bar',
      data: {
        labels: [
          'Gross Payback (Capacity Only)',
          `Net Payback (After ₹${(flagshipProject?.annualRunCostL ?? 24).toFixed(0)}L/yr Run Cost)`,
        ],
        datasets: [
          {
            label: 'Months to Simple Payback',
            data: [Number(grossPaybackLive.toFixed(1)), Number(netPaybackLive.toFixed(1))],
            backgroundColor: [palette.primary, palette.ragAmber],
            borderRadius: 2,
            barThickness: 32,
          },
        ],
      },
      options: {
        indexAxis: 'y',
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: palette.tooltipBg,
            titleColor: palette.tooltipText,
            bodyColor: palette.tooltipText,
            bodyFont: { family: 'IBM Plex Mono', size: 11 },
            callbacks: {
              label: (ctx) =>
                ctx.parsed.x !== null ? `${ctx.parsed.x.toFixed(1)} months (undiscounted)` : '',
            },
          },
        },
        scales: {
          x: {
            beginAtZero: true,
            max: 52,
            grid: { color: palette.grid },
            ticks: {
              color: palette.tick,
              font: { family: 'IBM Plex Mono', size: 10 },
              callback: (v) => `${v} mo`,
            },
          },
          y: {
            grid: { display: false },
            ticks: { color: palette.legend, font: { family: 'DM Sans', size: 11, weight: 500 } },
          },
        },
      },
    }),
    [flagshipProject, grossPaybackLive, netPaybackLive, palette]
  );

  return (
    <div className="space-y-8">
      {/* Flagship Programme Context Split */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] grid grid-cols-1 lg:grid-cols-12 items-stretch overflow-hidden">
        <div className="lg:col-span-7 p-6 lg:p-8 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)] mb-3">
              <span className="font-semibold text-[var(--accent-primary)]">Showcase Programme</span>
              <span aria-hidden="true">·</span>
              <span>Week {PILOT_ENVELOPE.currentWeek} of {PILOT_ENVELOPE.totalWeeks}</span>
              <span aria-hidden="true">·</span>
              <span>Private 5G & AI-Enabled EMS</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] tracking-tight text-balance">
              {PILOT_ENVELOPE.programmeTitle}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)] max-w-2xl">
              Controlled 20-week deployment across 2–3 underground haulage shafts connecting gNodeBs,
              UPF edge compute, multi-vendor EMS telemetry, canonical event pipelines, and ITSM workflows.
              Governed strictly under human-in-the-loop oversight with zero autonomous network or safety
              actuation during the pilot horizon.
            </p>
          </div>

          <div className="mt-6 pt-5 border-t border-[var(--border-subtle)] grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div>
              <div className="text-xs text-[var(--text-muted)]">Implementation Envelope</div>
              <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums">
                ₹{PILOT_ENVELOPE.baselineBudgetL.toFixed(0)}L
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Run-Cost Baseline</div>
              <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums">
                ₹{PILOT_ENVELOPE.annualRunCostL.toFixed(0)}L / yr
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Contingency Left</div>
              <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums">
                ₹{contingencyRemainingL.toFixed(1)}L (
                {Math.round((contingencyRemainingL / Math.max(1, contingencyReserveL)) * 100)}%)
              </div>
            </div>
            <div>
              <div className="text-xs text-[var(--text-muted)]">Stage-Gate Cadence</div>
              <div className="mt-1 font-mono text-base font-semibold text-[var(--text-primary)] tabular-nums">
                W2·W6·W14·W19·W20
              </div>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              {stageGates.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onNavigateTab('governance')}
                  className="text-left group cursor-pointer"
                >
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-mono font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)] group-hover:underline">
                      {g.code}
                    </span>
                    <span className="text-[var(--text-muted)] font-mono">W{g.targetWeek}</span>
                  </div>
                  <div className="mt-0.5">
                    <RagLabel
                      status={g.rag}
                      label={
                        g.status === 'Not Started'
                          ? 'Planned'
                          : g.status === 'Approved (Green)'
                            ? 'Approved'
                            : g.status === 'Conditional / Rework (Amber)'
                              ? 'Conditional'
                              : 'In Progress'
                      }
                    />
                  </div>
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('governance')}
              className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              View gate checklists
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 relative min-h-[240px] bg-gradient-to-br from-[#0F172A] to-[#1E3A5F]">
          <img
            src={DASHBOARD_IMAGES.mineTunnel}
            alt="Underground mining haulage tunnel equipped with industrial Private 5G gNodeB enclosures and fiber conduits"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/85 via-[#0F172A]/25 to-transparent flex items-end p-6">
            <div>
              <div className="text-xs font-medium text-white/80">
                Single-A RACI · Human-in-the-loop pilot
              </div>
              <div className="mt-1 text-sm font-semibold text-white">
                Underground Haulage & Safety Telemetry · 2–3 Shafts
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Primary Charts Row: FinOps Burn + IMS Burn-Up */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                FinOps Budget vs Actual, Commitments & EAC
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Separates open PO exposure (₹26.4L) from paid actuals (₹69.2L) against ₹120L envelope.
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-sm font-semibold text-[var(--text-primary)] tabular-nums">CPI 0.97</div>
              <div className="text-[11px] text-[var(--rag-amber)] font-mono tabular-nums">+2.5% EAC var</div>
            </div>
          </div>
          <div className="flex-1 min-h-[250px]">
            <ChartCanvas
              config={finopsChartConfig}
              heightClass="h-64"
              ariaLabel="Line chart comparing baseline plan, actual cost, open PO commitments, and EAC forecast across 20 weeks"
            />
          </div>
          <FreshnessFooter feed={DATA_FEEDS.evm} formulaId="F10" onOpenFormula={onOpenFormula} />
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                IMS Milestone Burn-Up (W1–W20)
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Cumulative weighted progress vs baseline; W17–W19 readiness buffer 80% protected.
              </p>
            </div>
            <div className="text-right shrink-0">
              <div className="font-mono text-sm font-semibold text-[var(--text-primary)] tabular-nums">SPI 0.93</div>
              <div className="text-[11px] text-[var(--rag-amber)] font-mono tabular-nums">-4.3% vs plan</div>
            </div>
          </div>
          <div className="flex-1 min-h-[250px]">
            <ChartCanvas
              config={burnupChartConfig}
              heightClass="h-64"
              ariaLabel="IMS milestone burn-up chart comparing planned cumulative weight against actual and forecast completion"
            />
          </div>
          <FreshnessFooter feed={DATA_FEEDS.ims} formulaId="F5" onOpenFormula={onOpenFormula} />
        </div>
      </section>

      {/* Secondary Charts Row: Strategic Alignment / OTD + Value Realisation Payback */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                Strategic Alignment vs On-Time Delivery
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Live comparison across {filteredProjects.length} filtered enterprise programme
                {filteredProjects.length === 1 ? '' : 's'}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('data')}
              className="text-xs font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open data &amp; matrix
            </button>
          </div>
          {filteredProjects.length > 0 ? (
            <ChartCanvas
              config={portfolioValueConfig}
              heightClass="h-60"
              ariaLabel="Grouped bar chart comparing strategic alignment and on-time delivery percentage across filtered projects"
            />
          ) : (
            <div className="h-60 flex items-center justify-center text-sm text-[var(--text-muted)] border border-dashed border-[var(--border-strong)]">
              No projects match the current filters. Adjust filters above to inspect metrics.
            </div>
          )}
          <FreshnessFooter feed={DATA_FEEDS.ims} formulaId="F6" onOpenFormula={onOpenFormula} />
        </div>

        <div className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Value Realisation: Gross vs Net Payback
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Undiscounted simple payback separates capacity-only value (₹57.6L/yr) from net cash
              after ₹24.0L/yr run cost.
            </p>
            <div className="mt-5">
              <ChartCanvas
                config={paybackConfig}
                heightClass="h-36"
                ariaLabel="Horizontal bar chart comparing 25.0 month gross payback and 42.9 month net payback"
              />
            </div>
            <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs text-[var(--text-secondary)]">
              <div className="flex justify-between font-mono tabular-nums">
                <span className="font-sans text-[var(--text-muted)]">
                  Gross = (₹{(flagshipProject?.baselineBudgetL ?? 120).toFixed(0)}L ÷ ₹
                  {(flagshipProject?.annualGrossBenefitL ?? 57.6).toFixed(1)}L) × 12
                </span>
                <span className="font-semibold text-[var(--text-primary)]">{grossPaybackLive.toFixed(1)} mo</span>
              </div>
              <div className="flex justify-between font-mono tabular-nums">
                <span className="font-sans text-[var(--text-muted)]">
                  Net = (₹{(flagshipProject?.baselineBudgetL ?? 120).toFixed(0)}L ÷ ₹
                  {netBenefitLive.toFixed(1)}L) × 12
                </span>
                <span className="font-semibold text-[var(--rag-amber)]">{netPaybackLive.toFixed(1)} mo</span>
              </div>
              <p className="text-[11px] text-[var(--text-muted)] pt-1">
                Excludes ramp-up, tax, financing, depreciation, and inflation; dynamically computed from /data/01_projects_finops.csv.
              </p>
            </div>
          </div>
          <FreshnessFooter feed={DATA_FEEDS.benefits} formulaId="F13" onOpenFormula={onOpenFormula} />
        </div>
      </section>

      {/* Evidence of Capability: 3 Intervention Micro-Cards */}
      <section className="pt-2">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)] tracking-tight">
              Evidence of Capability — Decision & Intervention Log
            </h2>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Three documented leadership interventions demonstrating critical-path rescue, governance restraint, and AI automation ROI.
            </p>
          </div>
          <div className="text-xs text-[var(--text-muted)]">
            Structure: Signal Detected → Governance Action → Measurable Outcome
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {CASE_STUDY_CARDS.map((card) => (
            <article
              key={card.id}
              className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-[var(--text-muted)] mb-2">
                  <span className="font-mono font-semibold text-[var(--accent-primary)]">{card.index}.</span>
                  <span>{card.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{card.timeframe}</span>
                </div>
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)] leading-snug">
                  {card.title}
                </h3>

                <dl className="mt-5 space-y-3.5 text-xs leading-relaxed">
                  <div>
                    <dt className="font-semibold text-[var(--text-primary)]">Signal Detected</dt>
                    <dd className="mt-0.5 text-[var(--text-secondary)]">{card.signal}</dd>
                  </div>
                  <div className="pt-3 border-t border-[var(--border-subtle)]">
                    <dt className="font-semibold text-[var(--text-primary)]">Governance Action</dt>
                    <dd className="mt-0.5 text-[var(--text-secondary)]">{card.action}</dd>
                  </div>
                  <div className="pt-3 border-t border-[var(--border-subtle)]">
                    <dt className="font-semibold text-[var(--text-primary)]">Measurable Outcome</dt>
                    <dd className="mt-0.5 text-[var(--text-secondary)]">{card.outcome}</dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[var(--rag-green)] tabular-nums">
                  {card.proofMetric}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const flagship = filteredProjects.find((p) => p.isFlagship) || filteredProjects[0];
                    if (flagship) onSelectProject(flagship);
                  }}
                  className="text-xs font-medium text-[var(--accent-primary)] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Inspect pilot
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
