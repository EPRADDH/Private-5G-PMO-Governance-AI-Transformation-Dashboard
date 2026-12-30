import React, { useMemo, useState } from 'react';
import {
  ChangeRequest,
  DATA_FEEDS,
  ExecutiveDecision,
  RaidItem,
  SeverityLevel,
} from '../data/pmoData';
import { FreshnessFooter } from './FreshnessFooter';
import { RagLabel } from './RagLabel';
import { ArrowUpDown, ChevronDown, ChevronUp } from 'lucide-react';

interface RaidEscalationProps {
  raidItems: RaidItem[];
  changeRequests: ChangeRequest[];
  executiveDecisions: ExecutiveDecision[];
  contingencyRemainingL: number;
  contingencyReserveL: number;
  contingencyReleasedL: number;
  onToggleRaidStatus: (id: string) => void;
  onOpenFormula: (formulaId: string) => void;
}

export const RaidEscalation: React.FC<RaidEscalationProps> = ({
  raidItems,
  changeRequests,
  executiveDecisions,
  contingencyRemainingL,
  contingencyReserveL,
  contingencyReleasedL,
  onToggleRaidStatus,
  onOpenFormula,
}) => {
  const [severityFilter, setSeverityFilter] = useState<'All' | SeverityLevel>('All');
  const [showClosed, setShowClosed] = useState(false);
  const [sortBy, setSortBy] = useState<'score' | 'age'>('score');
  const [expandedId, setExpandedId] = useState<string | null>('R1');

  const visibleRaid = useMemo(() => {
    return raidItems
      .filter((item) => (showClosed ? true : item.status !== 'Closed'))
      .filter((item) => (severityFilter === 'All' ? true : item.severity === severityFilter))
      .sort((a, b) => {
        if (sortBy === 'score') {
          if (b.score !== a.score) return b.score - a.score;
          return b.ageDays - a.ageDays;
        }
        return b.ageDays - a.ageDays;
      });
  }, [raidItems, severityFilter, showClosed, sortBy]);

  const severityToRag = (sev: SeverityLevel) =>
    sev === 'S1' ? 'Red' : sev === 'S2' ? 'Amber' : 'Green';

  return (
    <div className="space-y-8">
      {/* Showcase Risk R1 + Rejected CR-04 */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
        <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="text-xs font-semibold text-[var(--rag-red)]">
                Top Active Risk · R1 (Score 20 / 25 · S1 Critical)
              </div>
              <span className="font-mono text-xs text-[var(--text-muted)] tabular-nums">Age: 19 days</span>
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Delayed vendor EMS API credentials threatening G3 live ingest
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Mitigated via synthetic mock adapters so canonical pipeline QA stays unblocked, formal W3
              escalation to OEM VP Procurement, and re-sequenced ITSM contract tests ahead of live cutover.
            </p>
            <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] text-xs space-y-1.5">
              <div>
                <span className="font-semibold text-[var(--text-primary)]">AI Early Warning: </span>
                <span className="text-[var(--rag-amber)]">
                  Feed staleness exceeded 2× daily cadence (62h old). G3 slip probability elevated to 74%.
                </span>
              </div>
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Escalation Ladder: </span>
                <span className="text-[var(--text-secondary)]">
                  S1 · Sponsor + VP Procurement + OEM Account Director (daily stand-up).
                </span>
              </div>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between gap-3">
            <span className="text-xs text-[var(--text-muted)]">
              Single-A Owner: R. Deshmukh · Worst-of rule trigger
            </span>
            <button
              type="button"
              onClick={() => onToggleRaidStatus('R1')}
              className="px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {raidItems.find((i) => i.id === 'R1')?.status === 'Closed'
                ? 'Re-open R1'
                : 'Mark R1 Closed (Simulate)'}
            </button>
          </div>
        </article>

        <article className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="text-xs font-semibold text-[var(--accent-primary)]">
                Sample Rejected Change Request · CR-04
              </div>
              <span className="font-mono text-xs text-[var(--rag-red)] font-semibold">
                Rejected / Deferred
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Automated closed-loop radio power & remediation during pilot
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Requested ₹14.5L scope addition and +18 working days to permit autonomous gNodeB actuation.
              Deferred to post-pilot phase to preserve strict human-in-the-loop underground safety governance.
            </p>
            <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] text-xs space-y-1.5">
              <div>
                <span className="font-semibold text-[var(--text-primary)]">Required Before Re-submission: </span>
                <span className="text-[var(--text-secondary)]">
                  HAZOP safety clearance, 90-day shadow precision ≥90%, dual-key rollback certification, and ORR evidence.
                </span>
              </div>
            </div>
          </div>
          <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Decision Date: 2026-12-14 · CCB</span>
            <span className="font-mono font-semibold text-[var(--rag-green)] tabular-nums">
              ₹14.5L + 18d overrun avoided
            </span>
          </div>
        </article>
      </section>

      {/* Active RAID Register */}
      <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
              RAID & AI-Flagged Early Warning Command Center
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Scored Probability (1–5) × Impact (1–5) ordered descending, then Age (Days). Click any row to expand mitigation details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
              {(['All', 'S1', 'S2', 'S3', 'S4'] as const).map((sev) => (
                <button
                  key={sev}
                  type="button"
                  onClick={() => setSeverityFilter(sev)}
                  className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    severityFilter === sev
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {sev}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setSortBy((prev) => (prev === 'score' ? 'age' : 'score'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap cursor-pointer"
            >
              <ArrowUpDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sort: {sortBy === 'score' ? 'Risk Score' : 'Age Days'}</span>
            </button>

            <button
              type="button"
              onClick={() => setShowClosed((prev) => !prev)}
              className={`px-3 py-1.5 text-xs font-medium border whitespace-nowrap cursor-pointer ${
                showClosed
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
              }`}
            >
              {showClosed ? 'Hide Closed' : 'Show Closed'}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-left text-[var(--text-muted)]">
                <th className="py-2.5 px-3 font-semibold">ID / Type</th>
                <th className="py-2.5 px-3 font-semibold">Description & AI Signal</th>
                <th className="py-2.5 px-3 font-semibold">Severity</th>
                <th className="py-2.5 px-3 font-semibold text-right">P × I</th>
                <th className="py-2.5 px-3 font-semibold text-right">Age</th>
                <th className="py-2.5 px-3 font-semibold">Owner</th>
                <th className="py-2.5 px-3 font-semibold">Status</th>
                <th className="py-2.5 px-3 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {visibleRaid.map((item) => {
                const isExpanded = expandedId === item.id;
                return (
                  <React.Fragment key={item.id}>
                    <tr className="hover:bg-[var(--bg-subtle)]">
                      <td className="py-3 px-3 whitespace-nowrap">
                        <div className="font-mono font-bold text-[var(--text-primary)]">{item.id}</div>
                        <div className="text-[11px] text-[var(--text-muted)]">
                          {item.type} · {item.projectCode}
                        </div>
                      </td>
                      <td className="py-3 px-3 max-w-md">
                        <div className="font-medium text-[var(--text-primary)]">{item.title}</div>
                        <div className="mt-1 text-[11px] text-[var(--rag-amber)]">{item.aiEarlyWarning}</div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <RagLabel
                          status={severityToRag(item.severity)}
                          label={`${item.severity}`}
                        />
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-right whitespace-nowrap">
                        <span className="font-bold text-[var(--text-primary)]">{item.score}</span>
                        <span className="text-[var(--text-muted)]"> ({item.probability}×{item.impact})</span>
                      </td>
                      <td className="py-3 px-3 font-mono tabular-nums text-right text-[var(--text-secondary)] whitespace-nowrap">
                        {item.ageDays}d
                      </td>
                      <td className="py-3 px-3 text-[var(--text-secondary)] whitespace-nowrap">{item.owner}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span
                          className={`font-medium ${
                            item.status === 'Closed'
                              ? 'text-[var(--rag-green)]'
                              : item.status === 'Open'
                                ? 'text-[var(--rag-red)]'
                                : 'text-[var(--rag-amber)]'
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline font-medium cursor-pointer"
                        >
                          <span>{isExpanded ? 'Hide' : 'View'}</span>
                          {isExpanded ? (
                            <ChevronUp className="w-3.5 h-3.5" />
                          ) : (
                            <ChevronDown className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>
                    </tr>
                    {isExpanded && (
                      <tr className="bg-[var(--bg-subtle)]">
                        <td colSpan={8} className="px-4 py-4">
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
                            <div className="md:col-span-6">
                              <div className="font-semibold text-[var(--text-primary)]">Mitigation Plan</div>
                              <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">
                                {item.mitigationPlan}
                              </p>
                            </div>
                            <div className="md:col-span-4">
                              <div className="font-semibold text-[var(--text-primary)]">Escalation Path</div>
                              <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">
                                {item.escalationPath}
                              </p>
                            </div>
                            <div className="md:col-span-2 flex items-end justify-end">
                              <button
                                type="button"
                                onClick={() => onToggleRaidStatus(item.id)}
                                className="px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer whitespace-nowrap"
                              >
                                {item.status === 'Closed' ? 'Re-open' : 'Mark Closed'}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
              {visibleRaid.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-[var(--text-muted)]">
                    No RAID items match the selected filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <FreshnessFooter feed={DATA_FEEDS.raid} formulaId="F3" onOpenFormula={onOpenFormula} />
      </section>

      {/* Executive Decisions Due & Change Log */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Executive Decisions Due (Next 14 Days)
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)] mb-4">
            Keeps Steering Committee focused on critical-path unblockers rather than raw status noise.
          </p>

          <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
            {executiveDecisions.map((dec) => (
              <div key={dec.id} className="py-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-[var(--text-muted)]">
                    <span className="font-mono font-semibold text-[var(--text-primary)]">{dec.id}</span>
                    <span aria-hidden="true">·</span>
                    <span>{dec.forum}</span>
                    <span aria-hidden="true">·</span>
                    <span>Owner: {dec.owner}</span>
                  </div>
                  <div className="mt-1 text-xs font-semibold text-[var(--text-primary)]">{dec.title}</div>
                  <div className="mt-1 text-xs text-[var(--text-secondary)]">{dec.optionsSummary}</div>
                </div>
                <div className="text-left sm:text-right shrink-0">
                  <div
                    className={`font-mono text-xs font-semibold tabular-nums ${
                      dec.status !== 'Pending'
                        ? 'text-[var(--text-muted)]'
                        : dec.daysRemaining <= 5
                          ? 'text-[var(--rag-red)]'
                          : 'text-[var(--rag-amber)]'
                    }`}
                  >
                    {dec.status === 'Pending' ? `Due in ${dec.daysRemaining}d` : dec.status}
                  </div>
                  <div className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                    {dec.requiredBy}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <FreshnessFooter feed={DATA_FEEDS.raid} formulaId="F4" onOpenFormula={onOpenFormula} />
        </div>

        <div className="lg:col-span-5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
          <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
            Change Control Board (CCB) Log
          </h3>
          <p className="mt-1 text-xs text-[var(--text-muted)] mb-4">
            Contingency reserve: ₹{contingencyRemainingL.toFixed(1)}L remaining of ₹
            {contingencyReserveL.toFixed(1)}L baseline (₹{contingencyReleasedL.toFixed(1)}L released).
          </p>

          <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
            {changeRequests.map((cr) => (
              <div key={cr.id} className="py-3.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[var(--text-primary)]">
                    {cr.id} · {cr.type}
                  </span>
                  <span
                    className={`font-semibold ${
                      cr.status === 'Approved'
                        ? 'text-[var(--rag-green)]'
                        : cr.status === 'Rejected / Deferred'
                          ? 'text-[var(--rag-red)]'
                          : 'text-[var(--rag-amber)]'
                    }`}
                  >
                    {cr.status}
                  </span>
                </div>
                <div className="mt-1 font-medium text-[var(--text-primary)]">{cr.title}</div>
                <p className="mt-1 text-[var(--text-secondary)] leading-relaxed">{cr.rationale}</p>
                <div className="mt-2 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  Budget: {cr.status === 'Approved' ? `₹${cr.budgetImpactL.toFixed(1)}L` : `₹${cr.budgetImpactL.toFixed(1)}L avoided`}
                  {' · '}Schedule: +{cr.scheduleImpactDays}d
                </div>
              </div>
            ))}
          </div>

          <FreshnessFooter feed={DATA_FEEDS.evm} formulaId="F12" onOpenFormula={onOpenFormula} />
        </div>
      </section>
    </div>
  );
};
