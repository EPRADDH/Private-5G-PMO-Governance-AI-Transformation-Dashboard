import React from 'react';
import { AlertTriangle, Check, XCircle } from 'lucide-react';
import type { RagStatus } from '../data/pmoData';

interface RagLabelProps {
  status: RagStatus;
  label?: string;
}

export const RagLabel: React.FC<RagLabelProps> = ({ status, label }) => {
  const display = label ?? status;
  if (status === 'Green') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--rag-green)] whitespace-nowrap">
        <Check className="w-3.5 h-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />
        <span>{display}</span>
      </span>
    );
  }
  if (status === 'Amber') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--rag-amber)] whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
        <span>{display}</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--rag-red)] whitespace-nowrap">
      <XCircle className="w-3.5 h-3.5 shrink-0" strokeWidth={2.2} aria-hidden="true" />
      <span>{display}</span>
    </span>
  );
};
