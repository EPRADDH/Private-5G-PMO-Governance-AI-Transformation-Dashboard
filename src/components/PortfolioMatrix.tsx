import React, { useMemo, useState } from 'react';
import {
  FORMULA_SPECS,
  GOVERNANCE_RULES,
  ProjectRecord,
  computeProjectRag,
} from '../data/pmoData';
import { RagLabel } from './RagLabel';
import { Check, Copy } from 'lucide-react';
import type { LiveFormulaView } from './SlideOverDrawer';

interface PortfolioMatrixProps {
  filteredProjects: ProjectRecord[];
  liveFormulas: LiveFormulaView[];
  onSelectProject: (project: ProjectRecord) => void;
}

export const PortfolioMatrix: React.FC<PortfolioMatrixProps> = ({
  filteredProjects,
  liveFormulas,
  onSelectProject,
}) => {
  const [viewMode, setViewMode] = useState<'table' | 'json'>('table');
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const [copied, setCopied] = useState(false);

  const zones = [
    'All',
    'Executive Health & Gate RAG',
    'Schedule & Critical Path',
    'Financial & FinOps Control',
    'AI & Data Readiness',
    'NOC & Benefits Realisation',
  ];

  const visibleFormulas = useMemo(() => {
    const base =
      liveFormulas.length > 0
        ? liveFormulas
        : FORMULA_SPECS.map((f) => ({
            id: f.id,
            zone: f.zone,
            metric: f.metric,
            formula: f.formula,
            source: f.source,
            cadence: f.cadence,
            targetThreshold: f.targetThreshold,
            liveValue: f.liveValue,
          }));
    if (zoneFilter === 'All') return base;
    return base.filter((f) => f.zone === zoneFilter);
  }, [zoneFilter, liveFormulas]);

  const jsonPayload = useMemo(
    () =>
      JSON.stringify(
        filteredProjects.map((p) => ({
          code: p.code,
          name: p.name,
          domain: p.domain,
          businessUnit: p.businessUnit,
          quarter: p.quarter,
          tier: p.tier,
          rag: computeProjectRag(p),
          baselineBudgetL: p.baselineBudgetL,
          actualCostL: p.actualCostL,
          committedPoL: p.committedPoL,
          eacL: p.eacL,
          cpi: Number((p.earnedValueL / p.actualCostL).toFixed(2)),
          spi: Number((p.earnedValueL / p.plannedValueL).toFixed(2)),
          riskScore: p.riskScore,
          aiMaturity: p.aiMaturityLabel,
        })),
        null,
        2
      ),
    [filteredProjects]
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonPayload);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 6-Project Enterprise Dataset */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Enterprise 5G / Telecom & IT Portfolio Dataset
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Coherent sample model spanning infrastructure, digital/IT, and AI transformation. Click any row for FinOps & EVM breakdown, or toggle JSON for BI ingestion.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                className={`px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'table'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                Table
              </button>
              <button
                type="button"
                onClick={() => setViewMode('json')}
                className={`px-3 py-1 text-xs font-medium cursor-pointer transition-colors ${
                  viewMode === 'json'
                    ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                JSON Model
              </button>
            </div>
            {viewMode === 'json' && (
              <button
                type="button"
                onClick={handleCopyJson}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[var(--rag-green)]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy JSON'}</span>
              </button>
            )}
          </div>
        </div>

        {viewMode === 'table' ? (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-left text-[var(--text-muted)]">
                  <th className="py-2.5 px-3 font-semibold">Programme</th>
                  <th className="py-2.5 px-3 font-semibold">Unit · Tier · Qtr</th>
                  <th className="py-2.5 px-3 font-semibold">RAG</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Budget</th>
                  <th className="py-2.5 px-3 font-semibold text-right">EAC</th>
                  <th className="py-2.5 px-3 font-semibold text-right">CPI</th>
                  <th className="py-2.5 px-3 font-semibold text-right">SPI</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Max Risk</th>
                  <th className="py-2.5 px-3 font-semibold">AI Maturity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {filteredProjects.map((p) => {
                  const rag = computeProjectRag(p);
                  const cpi = p.earnedValueL / p.actualCostL;
                  const spi = p.earnedValueL / p.plannedValueL;
                  return (
                    <tr
                      key={p.id}
                      onClick={() => onSelectProject(p)}
                      className="hover:bg-[var(--bg-subtle)] cursor-pointer transition-colors"
                    >
                      <td className="py-3 px-3">
                        <div className="font-mono font-semibold text-[var(--accent-primary)] hover:underline">
                          {p.code}
                        </div>
                        <div className="text-[var(--text-primary)] font-medium">{p.name}</div>
                      </td>
                      <td className="py-3 px-3 text-[var(--text-muted)] whitespace-nowrap">
                        {p.businessUnit} · {p.tier} · {p.quarter}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <RagLabel status={rag} />
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-right text-[var(--text-secondary)]">
                        ₹{p.baselineBudgetL.toFixed(0)}L
                      </td>
                      <td
                        className={`py-3 px-3 font-mono tabular-nums text-right font-medium ${
                          p.eacL > p.baselineBudgetL ? 'text-[var(--rag-amber)]' : 'text-[var(--rag-green)]'
                        }`}
                      >
                        ₹{p.eacL.toFixed(1)}L
                      </td>
                      <td
                        className={`py-3 px-3 font-mono tabular-nums text-right font-semibold ${
                          cpi < 0.9 ? 'text-[var(--rag-red)]' : cpi < 0.95 ? 'text-[var(--rag-amber)]' : 'text-[var(--rag-green)]'
                        }`}
                      >
                        {cpi.toFixed(2)}
                      </td>
                      <td
                        className={`py-3 px-3 font-mono tabular-nums text-right font-semibold ${
                          spi < 0.9 ? 'text-[var(--rag-red)]' : spi < 0.95 ? 'text-[var(--rag-amber)]' : 'text-[var(--rag-green)]'
                        }`}
                      >
                        {spi.toFixed(2)}
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-right font-semibold text-[var(--text-primary)]">
                        {p.riskScore}/25
                      </td>
                      <td className="py-3 px-3 text-[var(--text-secondary)] whitespace-nowrap">
                        {p.aiMaturityLabel}
                      </td>
                    </tr>
                  );
                })}
                {filteredProjects.length === 0 && (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-[var(--text-muted)]">
                      No projects match the active filters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        ) : (
          <pre className="bg-[var(--code-bg)] text-[var(--code-text)] p-5 text-xs font-mono overflow-x-auto max-h-96 leading-relaxed">
            {jsonPayload}
          </pre>
        )}
      </section>

      {/* Dashboard Governance Rules */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {GOVERNANCE_RULES.map((rule, idx) => (
          <div key={rule.id} className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
            <div className="font-mono text-xs font-semibold text-[var(--accent-primary)] mb-2">
              Governance Rule 0{idx + 1}
            </div>
            <h3 className="font-display text-sm font-semibold text-[var(--text-primary)]">{rule.title}</h3>
            <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">{rule.description}</p>
          </div>
        ))}
      </section>

      {/* Authoritative Formula & Data Source Registry */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              Exact Formula, Authoritative Source & Refresh Cadence Registry
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Auditable definitions powering every widget in the Private 5G PMO Governance & AI Transformation Dashboard (20-week pilot baseline).
            </p>
          </div>

          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            aria-label="Filter formula zone"
            className="border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] px-3 py-1.5 focus-visible:outline-[var(--accent-primary)]"
          >
            {zones.map((z) => (
              <option key={z} value={z}>
                {z === 'All' ? 'All Dashboard Zones (21 metrics)' : z}
              </option>
            ))}
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-left text-[var(--text-muted)]">
                <th className="py-2.5 px-3 font-semibold">Metric & Zone</th>
                <th className="py-2.5 px-3 font-semibold">Exact Formula / Logic Rule</th>
                <th className="py-2.5 px-3 font-semibold">Authoritative Source</th>
                <th className="py-2.5 px-3 font-semibold">Cadence</th>
                <th className="py-2.5 px-3 font-semibold text-right">Target Threshold</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {visibleFormulas.map((spec) => (
                <tr key={spec.id} className="hover:bg-[var(--bg-subtle)] align-top">
                  <td className="py-3 px-3 min-w-[180px]">
                    <div className="font-semibold text-[var(--text-primary)]">{spec.metric}</div>
                    <div className="text-[11px] text-[var(--text-muted)] mt-0.5">{spec.zone}</div>
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[var(--text-secondary)] leading-relaxed max-w-md">
                    {spec.formula}
                  </td>
                  <td className="py-3 px-3 text-[var(--text-secondary)] max-w-[180px]">{spec.source}</td>
                  <td className="py-3 px-3 text-[var(--text-muted)] whitespace-nowrap">{spec.cadence}</td>
                  <td className="py-3 px-3 font-mono text-[11px] font-semibold text-[var(--accent-primary)] text-right whitespace-nowrap">
                    {spec.targetThreshold}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
