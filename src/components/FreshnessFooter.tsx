import React from 'react';
import { Info } from 'lucide-react';
import { DataFeedMeta, getFeedFreshness } from '../data/pmoData';

interface FreshnessFooterProps {
  feed: DataFeedMeta;
  formulaId?: string;
  onOpenFormula?: (formulaId: string) => void;
}

export const FreshnessFooter: React.FC<FreshnessFooterProps> = ({
  feed,
  formulaId,
  onOpenFormula,
}) => {
  const { status, displayUtc, hoursOld } = getFeedFreshness(feed);
  return (
    <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
        <span className="font-mono tabular-nums">{displayUtc}</span>
        <span aria-hidden="true">·</span>
        <span>{feed.source}</span>
        <span aria-hidden="true">·</span>
        <span
          className={
            status === 'Degraded'
              ? 'font-semibold text-[var(--rag-amber)]'
              : 'font-medium text-[var(--rag-green)]'
          }
        >
          {status === 'Degraded'
            ? `Degraded (${hoursOld}h old > 2× ${feed.cadenceLabel})`
            : `Fresh (${feed.cadenceLabel})`}
        </span>
      </div>
      {formulaId && onOpenFormula && (
        <button
          type="button"
          onClick={() => onOpenFormula(formulaId)}
          className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline font-medium whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Info className="w-3 h-3" aria-hidden="true" />
          <span>Formula</span>
        </button>
      )}
    </div>
  );
};
