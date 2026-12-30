import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ProjectRecord, computeProjectRag } from '../data/pmoData';
import { RagLabel } from './RagLabel';

export interface LiveFormulaView {
  id: string;
  zone: string;
  metric: string;
  formula: string;
  excelFormula?: string;
  source: string;
  cadence: string;
  targetThreshold: string;
  redThreshold?: string;
  amberThreshold?: string;
  owner?: string;
  version?: string;
  notes?: string;
  liveValue?: string;
}

interface SlideOverDrawerProps {
  project: ProjectRecord | null;
  formula: LiveFormulaView | null;
  onClose: () => void;
}

export const SlideOverDrawer: React.FC<SlideOverDrawerProps> = ({
  project,
  formula,
  onClose,
}) => {
  const isOpen = Boolean(project || formula);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[var(--backdrop)]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg bg-[var(--bg-surface)] h-full border-l border-[var(--border-subtle)] p-6 overflow-y-auto flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
            <div>
              <div className="text-xs font-mono font-semibold text-[var(--accent-primary)]">
                {project ? `${project.code} · ${project.tier}` : `${formula?.id} · ${formula?.zone}`}
              </div>
              <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                {project ? project.name : formula?.metric}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail panel"
              className="p-1.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {project && (
            <div className="mt-5 space-y-6 text-xs">
              <div className="flex flex-wrap items-center gap-3">
                <RagLabel status={computeProjectRag(project)} label={`RAG: ${computeProjectRag(project)}`} />
                <span className="text-[var(--border-strong)]">|</span>
                <span className="text-[var(--text-secondary)]">{project.businessUnit}</span>
                <span className="text-[var(--border-strong)]">|</span>
                <span className="text-[var(--text-secondary)]">Owner: {project.owner}</span>
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{project.summary}</p>

              <div className="border-t border-[var(--border-subtle)] pt-4">
                <h3 className="font-semibold text-[var(--text-primary)] mb-3">FinOps & Earned Value Ledger</h3>
                <div className="grid grid-cols-2 gap-y-3 gap-x-6 font-mono tabular-nums">
                  <div className="flex justify-between">
                    <span className="font-sans text-[var(--text-muted)]">Baseline (BAC)</span>
                    <span className="font-semibold text-[var(--text-primary)]">₹{project.baselineBudgetL.toFixed(1)}L</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-[var(--text-muted)]">Actual Paid (AC)</span>
                    <span className="font-semibold text-[var(--text-primary)]">₹{project.actualCostL.toFixed(1)}L</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-[var(--text-muted)]">Open POs</span>
                    <span className="font-semibold text-[var(--text-primary)]">₹{project.committedPoL.toFixed(1)}L</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-[var(--text-muted)]">Total Obligation</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      ₹{(project.actualCostL + project.committedPoL).toFixed(1)}L
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-[var(--text-muted)]">ETC</span>
                    <span className="font-semibold text-[var(--text-primary)]">₹{project.etcL.toFixed(1)}L</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-[var(--text-muted)]">EAC</span>
                    <span className="font-semibold text-[var(--rag-amber)]">₹{project.eacL.toFixed(1)}L</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-[var(--text-muted)]">CPI (EV÷AC)</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {(project.earnedValueL / project.actualCostL).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-sans text-[var(--text-muted)]">SPI (EV÷PV)</span>
                    <span className="font-semibold text-[var(--text-primary)]">
                      {(project.earnedValueL / project.plannedValueL).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[var(--border-subtle)] pt-4">
                <h3 className="font-semibold text-[var(--text-primary)] mb-3">Payback & Governance Signals</h3>
                <div className="space-y-2.5">
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Simple Payback (Gross, capacity only)</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {((project.baselineBudgetL / project.annualGrossBenefitL) * 12).toFixed(1)} mo
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Simple Payback (Net, after ₹{project.annualRunCostL.toFixed(1)}L/yr run cost)</span>
                    <span className="font-mono font-semibold text-[var(--rag-amber)] tabular-nums">
                      {((project.baselineBudgetL / (project.annualGrossBenefitL - project.annualRunCostL)) * 12).toFixed(1)} mo
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">Open Blockers</span>
                    <span className="font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                      {project.openS1Count} S1 · {project.openS2Count} S2
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[var(--text-muted)]">AI Maturity Level</span>
                    <span className="font-medium text-[var(--accent-primary)]">{project.aiMaturityLabel}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {formula && (
            <div className="mt-5 space-y-5 text-xs">
              <div>
                <div className="text-[var(--text-muted)] font-semibold mb-1.5">Exact Formula / Logic Rule</div>
                <div className="bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-4 font-mono text-[var(--text-primary)] leading-relaxed">
                  {formula.formula}
                </div>
              </div>
              {formula.excelFormula && (
                <div>
                  <div className="text-[var(--text-muted)] font-semibold mb-1.5">Excel / Google Sheets Syntax</div>
                  <div className="bg-[var(--bg-subtle)] border border-[var(--border-subtle)] p-3 font-mono text-[11px] text-[var(--accent-primary)] break-all leading-relaxed">
                    {formula.excelFormula}
                  </div>
                </div>
              )}
              <div className="grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-4">
                <div>
                  <div className="text-[var(--text-muted)]">Authoritative Data Source</div>
                  <div className="mt-1 font-medium text-[var(--text-primary)]">{formula.source}</div>
                </div>
                <div className="flex justify-between gap-4">
                  <div>
                    <div className="text-[var(--text-muted)]">Refresh Cadence</div>
                    <div className="mt-1 font-medium text-[var(--text-primary)]">{formula.cadence}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[var(--text-muted)]">Target Threshold</div>
                    <div className="mt-1 font-mono font-semibold text-[var(--rag-green)]">
                      {formula.targetThreshold}
                    </div>
                  </div>
                </div>
                {(formula.redThreshold || formula.amberThreshold) && (
                  <div className="flex justify-between gap-4 border-t border-[var(--border-subtle)] pt-3 font-mono tabular-nums">
                    <div>
                      <span className="font-sans text-[var(--text-muted)]">Red Trigger: </span>
                      <span className="font-semibold text-[var(--rag-red)]">{formula.redThreshold || '—'}</span>
                    </div>
                    <div>
                      <span className="font-sans text-[var(--text-muted)]">Amber Trigger: </span>
                      <span className="font-semibold text-[var(--rag-amber)]">{formula.amberThreshold || '—'}</span>
                    </div>
                  </div>
                )}
                {(formula.owner || formula.version) && (
                  <div className="flex justify-between gap-4 text-[11px] text-[var(--text-muted)]">
                    <span>Owner: {formula.owner || 'PMO'}</span>
                    <span className="font-mono">Version: {formula.version || 'v1.0'}</span>
                  </div>
                )}
                {formula.notes && (
                  <div className="pt-3 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-secondary)] leading-relaxed">
                    {formula.notes}
                  </div>
                )}
              </div>
              <div className="pt-2 text-[11px] font-mono text-[var(--text-muted)]">
                Source: /data/formula/kpi_formula_engine.csv (editable in Data tab)
              </div>
            </div>
          )}
        </div>

        <div className="mt-8 pt-4 border-t border-[var(--border-subtle)] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-medium bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};
