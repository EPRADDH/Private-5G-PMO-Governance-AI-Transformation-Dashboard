import React, { useMemo, useRef, useState } from 'react';
import {
  Download,
  Edit3,
  Link2,
  Plus,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { DatasetPayload } from '../data/dataEngine';
import { formatIst } from '../data/pmoData';

interface FormulaEngineEditorProps {
  formulaDataset: DatasetPayload;
  onRefresh: () => Promise<void>;
}

export const FormulaEngineEditor: React.FC<FormulaEngineEditorProps> = ({
  formulaDataset,
  onRefresh,
}) => {
  const [zoneFilter, setZoneFilter] = useState<string>('All');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [addingNew, setAddingNew] = useState(false);
  const [draftRow, setDraftRow] = useState<Record<string, string | number | boolean>>({});
  const [showGoogleSync, setShowGoogleSync] = useState(false);
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const zones = [
    'All',
    'Executive Health & Gate RAG',
    'Schedule & Critical Path',
    'Financial & FinOps Control',
    'AI & Data Readiness',
    'NOC & Benefits Realisation',
  ];

  const indexedRows = useMemo(() => {
    return formulaDataset.rows
      .map((row, origIndex) => ({ row, origIndex }))
      .filter(({ row }) =>
        zoneFilter === 'All' ? true : String(row.dashboard_zone) === zoneFilter
      );
  }, [formulaDataset.rows, zoneFilter]);

  const notify = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const handleStartAdd = () => {
    const blank: Record<string, string | number | boolean> = {};
    for (const col of formulaDataset.columns) {
      if (col.type === 'number') blank[col.name] = 168;
      else if (col.type === 'enum' && col.values?.[0]) blank[col.name] = col.values[0];
      else if (col.name === 'version') blank[col.name] = 'v1.0';
      else blank[col.name] = '';
    }
    setDraftRow(blank);
    setEditingIndex(null);
    setAddingNew(true);
  };

  const handleStartEdit = (origIndex: number, row: Record<string, string | number | boolean>) => {
    setDraftRow({ ...row });
    setEditingIndex(origIndex);
    setAddingNew(false);
  };

  const handleCancel = () => {
    setAddingNew(false);
    setEditingIndex(null);
    setDraftRow({});
  };

  const handleSave = async () => {
    setBusy(true);
    try {
      const url = addingNew
        ? '/api/formulas/rows'
        : `/api/formulas/rows/${editingIndex}`;
      const method = addingNew ? 'POST' : 'PATCH';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ row: draftRow }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify('err', json.error || 'Failed to save formula row.');
      } else {
        await onRefresh();
        handleCancel();
        notify(
          'ok',
          addingNew
            ? 'New formula added to /data/formula/kpi_formula_engine.csv and .xlsx mirror rebuilt.'
            : 'Formula updated in /data/formula/kpi_formula_engine.csv. Live thresholds & drawers updated.'
        );
      }
    } catch {
      notify('err', 'Network error saving formula row.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async (origIndex: number) => {
    setBusy(true);
    try {
      const res = await fetch(`/api/formulas/rows/${origIndex}`, { method: 'DELETE' });
      const json = await res.json();
      if (!res.ok) {
        notify('err', json.error || 'Failed to delete formula row.');
      } else {
        await onRefresh();
        notify('ok', 'Formula removed from /data/formula/kpi_formula_engine.csv.');
      }
    } catch {
      notify('err', 'Network error deleting formula row.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
      const base64 = btoa(binary);
      const res = await fetch('/api/formulas/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64, filename: file.name }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify('err', json.error || 'Upload rejected by formula schema check.');
      } else {
        await onRefresh();
        notify(
          'ok',
          `Replaced /data/formula/kpi_formula_engine.csv from ${file.name} (${json.rowCount} formulas).`
        );
      }
    } catch {
      notify('err', 'Failed to read uploaded formula spreadsheet.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGoogleSync = async () => {
    if (!googleSheetUrl.trim()) return;
    setBusy(true);
    try {
      const res = await fetch('/api/formulas/sync-google-sheet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: googleSheetUrl.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify('err', json.error || 'Google Sheets sync failed.');
      } else {
        await onRefresh();
        setShowGoogleSync(false);
        setGoogleSheetUrl('');
        notify('ok', `Synced ${json.rowCount} formulas from published Google Sheet.`);
      }
    } catch {
      notify('err', 'Network error syncing Google Sheet.');
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    try {
      const res = await fetch('/api/formulas/reset', { method: 'POST' });
      if (!res.ok) {
        notify('err', 'Failed to reset formula engine.');
      } else {
        await onRefresh();
        handleCancel();
        notify('ok', 'Restored /data/formula/kpi_formula_engine.csv to baseline v1.0.');
      }
    } catch {
      notify('err', 'Network error resetting formulas.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
        <div>
          <div className="text-xs font-mono text-[var(--accent-primary)] font-semibold">
            /data/formula/kpi_formula_engine.csv · Mirror: .xlsx · {formulaDataset.rowCount} KPI rules
          </div>
          <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
            KPI Formula &amp; Logic Engine (Single Source of Truth)
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)] max-w-3xl">
            Edit formulas, Excel/Google Sheets syntax, owners, refresh cadences, or numeric{' '}
            <span className="font-mono text-[var(--text-secondary)]">red_threshold</span> /{' '}
            <span className="font-mono text-[var(--text-secondary)]">amber_threshold</span> values directly.
            Changes persist to disk and dynamically update RAG thresholds (F6 SPI, F11 CPI) and Formula drawers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleStartAdd}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)] cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Formula</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={handleUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={busy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>Upload CSV / XLSX</span>
          </button>

          <button
            type="button"
            onClick={() => setShowGoogleSync((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-hover)] cursor-pointer whitespace-nowrap"
          >
            <Link2 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>Google Sheet Link</span>
          </button>

          <a
            href="/api/formulas/download?format=csv"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
          >
            <Download className="w-3 h-3" />
            <span>.csv</span>
          </a>
          <a
            href="/api/formulas/download?format=xlsx"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] whitespace-nowrap"
          >
            <Download className="w-3 h-3" />
            <span>.xlsx</span>
          </a>

          <button
            type="button"
            onClick={handleReset}
            disabled={busy}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[var(--rag-amber)] hover:underline cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {notice && (
        <div
          className={`px-4 py-2.5 border text-xs font-medium flex items-center justify-between gap-4 ${
            notice.type === 'ok'
              ? 'bg-[var(--alert-ok-bg)] border-[var(--alert-ok-border)] text-[var(--alert-ok-text)]'
              : 'bg-[var(--alert-err-bg)] border-[var(--alert-err-border)] text-[var(--alert-err-text)]'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="cursor-pointer opacity-75 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {showGoogleSync && (
        <div className="p-4 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-end gap-3">
          <div className="flex-1">
            <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
              Published Google Sheet CSV URL for kpi_formula_engine
            </label>
            <input
              type="url"
              value={googleSheetUrl}
              onChange={(e) => setGoogleSheetUrl(e.target.value)}
              placeholder="https://docs.google.com/spreadsheets/d/e/.../pub?output=csv"
              className="w-full px-3 py-1.5 text-xs border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-[var(--text-primary)]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleGoogleSync}
              disabled={busy || !googleSheetUrl.trim()}
              className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] cursor-pointer disabled:opacity-50"
            >
              Pull Live CSV
            </button>
            <button
              type="button"
              onClick={() => setShowGoogleSync(false)}
              className="px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {(addingNew || editingIndex !== null) && (
        <div className="p-5 bg-[var(--bg-subtle)] border border-[var(--border-strong)]">
          <div className="flex items-center justify-between gap-4 mb-4">
            <h3 className="text-sm font-bold text-[var(--text-primary)]">
              {addingNew
                ? 'Add KPI Formula Rule'
                : `Edit Formula ${String(draftRow.formula_id || '')} — ${String(
                    draftRow.metric_name || ''
                  )}`}
            </h3>
            <button
              type="button"
              onClick={handleCancel}
              className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {formulaDataset.columns.map((col) => {
              const isWide =
                col.name === 'formula_expression' ||
                col.name === 'excel_sheets_formula' ||
                col.name === 'notes';
              return (
                <div key={col.name} className={isWide ? 'sm:col-span-2 lg:col-span-3' : ''}>
                  <label className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1">
                    {col.name}
                    {col.required ? <span className="text-[var(--rag-red)]"> *</span> : null}
                  </label>
                  {col.type === 'enum' && col.values ? (
                    <select
                      value={String(draftRow[col.name] ?? '')}
                      onChange={(e) =>
                        setDraftRow((prev) => ({ ...prev, [col.name]: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                    >
                      {col.values.map((v) => (
                        <option key={v} value={v}>
                          {v}
                        </option>
                      ))}
                    </select>
                  ) : isWide ? (
                    <textarea
                      rows={2}
                      value={String(draftRow[col.name] ?? '')}
                      onChange={(e) =>
                        setDraftRow((prev) => ({ ...prev, [col.name]: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-[var(--text-primary)]"
                    />
                  ) : (
                    <input
                      type={col.type === 'number' ? 'number' : 'text'}
                      step={col.type === 'number' ? 'any' : undefined}
                      value={String(draftRow[col.name] ?? '')}
                      onChange={(e) =>
                        setDraftRow((prev) => ({ ...prev, [col.name]: e.target.value }))
                      }
                      className="w-full px-2.5 py-1.5 text-xs border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-[var(--text-primary)]"
                    />
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={busy}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{addingNew ? 'Append Formula' : 'Save & Apply Live'}</span>
            </button>
          </div>
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <select
          value={zoneFilter}
          onChange={(e) => setZoneFilter(e.target.value)}
          aria-label="Filter formula zone"
          className="border border-[var(--border-strong)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] px-3 py-1.5"
        >
          {zones.map((z) => (
            <option key={z} value={z}>
              {z === 'All' ? `All Dashboard Zones (${formulaDataset.rowCount} rules)` : z}
            </option>
          ))}
        </select>
        <div className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
          Last modified: {formatIst(formulaDataset.lastModifiedUtc)}
        </div>
      </div>

      {/* Live Formula Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-left text-[var(--text-muted)]">
              <th className="py-2.5 px-3 font-semibold whitespace-nowrap">Actions</th>
              <th className="py-2.5 px-3 font-mono font-semibold whitespace-nowrap">ID</th>
              <th className="py-2.5 px-3 font-semibold">Metric &amp; Zone</th>
              <th className="py-2.5 px-3 font-semibold">Formula Expression</th>
              <th className="py-2.5 px-3 font-semibold">Excel / Sheets Formula</th>
              <th className="py-2.5 px-3 font-semibold text-right">Red / Amber</th>
              <th className="py-2.5 px-3 font-semibold">Target</th>
              <th className="py-2.5 px-3 font-semibold">Owner · Ver</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {indexedRows.map(({ row, origIndex }) => (
              <tr key={`${String(row.formula_id)}-${origIndex}`} className="hover:bg-[var(--bg-hover)] align-top">
                <td className="py-3 px-3 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleStartEdit(origIndex, row)}
                      aria-label={`Edit formula ${String(row.formula_id)}`}
                      className="text-[var(--accent-primary)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(origIndex)}
                      aria-label={`Delete formula ${String(row.formula_id)}`}
                      className="text-[var(--text-muted)] hover:text-[var(--rag-red)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
                <td className="py-3 px-3 font-mono font-bold text-[var(--accent-primary)] whitespace-nowrap">
                  {String(row.formula_id)}
                </td>
                <td className="py-3 px-3 min-w-[180px]">
                  <div className="font-semibold text-[var(--text-primary)]">
                    {String(row.metric_name)}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)] mt-0.5">
                    {String(row.dashboard_zone)}
                  </div>
                </td>
                <td className="py-3 px-3 font-mono text-[11px] text-[var(--text-secondary)] max-w-sm leading-relaxed">
                  {String(row.formula_expression)}
                </td>
                <td className="py-3 px-3 font-mono text-[11px] text-[var(--accent-primary)] max-w-xs break-all leading-relaxed">
                  {String(row.excel_sheets_formula || '—')}
                </td>
                <td className="py-3 px-3 font-mono text-[11px] tabular-nums text-right whitespace-nowrap">
                  <span className="text-[var(--rag-red)] font-semibold">
                    {String(row.red_threshold || '—')}
                  </span>
                  <span className="text-[var(--text-muted)]"> / </span>
                  <span className="text-[var(--rag-amber)] font-semibold">
                    {String(row.amber_threshold || '—')}
                  </span>
                </td>
                <td className="py-3 px-3 font-mono text-[11px] text-[var(--rag-green)] whitespace-nowrap">
                  {String(row.target_threshold)}
                </td>
                <td className="py-3 px-3 text-[11px] text-[var(--text-muted)] whitespace-nowrap">
                  {String(row.owner)} · <span className="font-mono">{String(row.version)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};
