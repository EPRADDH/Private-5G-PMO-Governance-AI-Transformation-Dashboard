import React, { useRef, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  Link2,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  Trash2,
  Upload,
  X,
  Edit3,
  FileJson,
} from 'lucide-react';
import type { DatasetPayload } from '../data/dataEngine';
import { ProjectRecord, formatIst } from '../data/pmoData';
import { PortfolioMatrix } from './PortfolioMatrix';
import { FormulaEngineEditor } from './FormulaEngineEditor';
import { ArtifactsPanel } from './ArtifactsPanel';
import type { LiveFormulaView } from './SlideOverDrawer';

interface DataManagerProps {
  datasets: DatasetPayload[];
  formulaDataset: DatasetPayload | null;
  liveFormulas: LiveFormulaView[];
  filteredProjects: ProjectRecord[];
  onRefresh: () => Promise<void>;
  onSelectProject: (project: ProjectRecord) => void;
  isSyncing: boolean;
}

export const DataManager: React.FC<DataManagerProps> = ({
  datasets,
  formulaDataset,
  liveFormulas,
  filteredProjects,
  onRefresh,
  onSelectProject,
  isSyncing,
}) => {
  const [subView, setSubView] = useState<'spreadsheets' | 'formulas' | 'portfolio' | 'artifacts'>(
    'spreadsheets'
  );
  const [selectedKey, setSelectedKey] = useState<string>(datasets[0]?.key || 'projects_finops');
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [draftRow, setDraftRow] = useState<Record<string, string | number | boolean>>({});
  const [addingNew, setAddingNew] = useState(false);
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [showGoogleSync, setShowGoogleSync] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null
  );
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const activeDataset = datasets.find((d) => d.key === selectedKey) || datasets[0];

  const notify = (type: 'ok' | 'err', text: string) => {
    setStatusMessage({ type, text });
    window.setTimeout(() => {
      setStatusMessage((curr) => (curr?.text === text ? null : curr));
    }, 5000);
  };

  const handleStartAdd = () => {
    if (!activeDataset) return;
    const blank: Record<string, string | number | boolean> = {};
    for (const col of activeDataset.columns) {
      if (col.type === 'number') blank[col.name] = 0;
      else if (col.type === 'boolean') blank[col.name] = false;
      else if (col.type === 'enum' && col.values?.[0]) blank[col.name] = col.values[0];
      else blank[col.name] = '';
    }
    setDraftRow(blank);
    setEditingIndex(null);
    setAddingNew(true);
  };

  const handleStartEdit = (idx: number, row: Record<string, string | number | boolean>) => {
    setDraftRow({ ...row });
    setEditingIndex(idx);
    setAddingNew(false);
  };

  const handleCancelEdit = () => {
    setAddingNew(false);
    setEditingIndex(null);
    setDraftRow({});
  };

  const handleSaveRow = async () => {
    if (!activeDataset) return;
    setBusy(true);
    try {
      const url = addingNew
        ? `/api/datasets/${activeDataset.key}/rows`
        : `/api/datasets/${activeDataset.key}/rows/${editingIndex}`;
      const method = addingNew ? 'POST' : 'PATCH';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ row: draftRow }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify('err', json.error || 'Failed to save spreadsheet row.');
      } else {
        await onRefresh();
        notify(
          'ok',
          addingNew
            ? `Row appended to /data/${activeDataset.file} and XLSX mirror rebuilt. Dashboard KPIs updated.`
            : `Row updated in /data/${activeDataset.file}. Dashboard KPIs and charts recalculated.`
        );
        handleCancelEdit();
      }
    } catch {
      notify('err', 'Network error while saving row.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteRow = async (idx: number) => {
    if (!activeDataset) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/datasets/${activeDataset.key}/rows/${idx}`, {
        method: 'DELETE',
      });
      const json = await res.json();
      if (!res.ok) {
        notify('err', json.error || 'Failed to delete row.');
      } else {
        await onRefresh();
        notify('ok', `Row removed from /data/${activeDataset.file}. Dashboard recalculated.`);
      }
    } catch {
      notify('err', 'Network error while deleting row.');
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeDataset) return;
    setBusy(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      let binary = '';
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binary);
      const res = await fetch(`/api/datasets/${activeDataset.key}/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64, filename: file.name }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify('err', json.error || 'Upload rejected by schema check.');
      } else {
        await onRefresh();
        notify(
          'ok',
          `Replaced /data/${activeDataset.file} from ${file.name} (${json.rowCount} rows). All KPIs refreshed.`
        );
      }
    } catch {
      notify('err', 'Failed to read uploaded spreadsheet.');
    } finally {
      setBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleGoogleSync = async () => {
    if (!activeDataset || !googleSheetUrl.trim()) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/datasets/${activeDataset.key}/sync-google-sheet`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: googleSheetUrl.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        notify('err', json.error || 'Google Sheets sync failed.');
      } else {
        await onRefresh();
        notify('ok', `Synced ${json.rowCount} rows from published Google Sheet into /data/${activeDataset.file}.`);
        setShowGoogleSync(false);
        setGoogleSheetUrl('');
      }
    } catch {
      notify('err', 'Network error contacting Google Sheets URL.');
    } finally {
      setBusy(false);
    }
  };

  const handleResetDataset = async () => {
    if (!activeDataset) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/datasets/${activeDataset.key}/reset`, {
        method: 'POST',
      });
      if (!res.ok) {
        notify('err', 'Failed to reset dataset.');
      } else {
        await onRefresh();
        handleCancelEdit();
        notify('ok', `Restored /data/${activeDataset.file} to canonical Private 5G pilot baseline.`);
      }
    } catch {
      notify('err', 'Network error resetting dataset.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5">
          <button
            type="button"
            onClick={() => setSubView('spreadsheets')}
            className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              subView === 'spreadsheets'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            /data/ Spreadsheets (6)
          </button>
          <button
            type="button"
            onClick={() => setSubView('formulas')}
            className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              subView === 'formulas'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            /data/formula/ Engine ({formulaDataset?.rowCount ?? 0})
          </button>
          <button
            type="button"
            onClick={() => setSubView('portfolio')}
            className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              subView === 'portfolio'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            Portfolio Matrix
          </button>
          <button
            type="button"
            onClick={() => setSubView('artifacts')}
            className={`px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors whitespace-nowrap ${
              subView === 'artifacts'
                ? 'bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
            }`}
          >
            /artifacts/ Pack
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/api/workbook/download"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)] whitespace-nowrap"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Download Full .xlsx Workbook</span>
          </a>
          <a
            href="/api/schema"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
          >
            <FileJson className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            <span>Schema JSON</span>
          </a>
          <button
            type="button"
            onClick={() => void onRefresh()}
            disabled={isSyncing || busy}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Reload from Disk</span>
          </button>
        </div>
      </div>

      {statusMessage && (
        <div
          className={`px-4 py-2.5 border text-xs font-medium flex items-center justify-between gap-4 ${
            statusMessage.type === 'ok'
              ? 'bg-[var(--alert-ok-bg)] border-[var(--alert-ok-border)] text-[var(--rag-green-text)]'
              : 'bg-[var(--alert-err-bg)] border-[var(--alert-err-border)] text-[var(--rag-red-text)]'
          }`}
        >
          <span>{statusMessage.text}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="cursor-pointer opacity-75 hover:opacity-100"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {subView === 'portfolio' ? (
        <PortfolioMatrix
          filteredProjects={filteredProjects}
          liveFormulas={liveFormulas}
          onSelectProject={onSelectProject}
        />
      ) : subView === 'artifacts' ? (
        <ArtifactsPanel />
      ) : subView === 'formulas' && formulaDataset ? (
        <FormulaEngineEditor formulaDataset={formulaDataset} onRefresh={onRefresh} />
      ) : (
        <>
          {/* 6 Relational Table Cards */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {datasets.map((ds) => {
              const active = ds.key === activeDataset?.key;
              return (
                <button
                  key={ds.key}
                  type="button"
                  onClick={() => {
                    setSelectedKey(ds.key);
                    handleCancelEdit();
                  }}
                  className={`text-left p-4 border transition-colors cursor-pointer ${
                    active
                      ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:bg-[var(--bg-subtle)]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold text-[var(--accent-primary)] truncate">
                      /data/{ds.file}
                    </span>
                    <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums shrink-0">
                      {ds.rowCount} rows
                    </span>
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-[var(--text-primary)]">{ds.label}</div>
                  <div className="mt-1.5 text-[11px] text-[var(--text-muted)] flex flex-wrap gap-x-2">
                    <span>PK: <span className="font-mono text-[var(--text-secondary)]">{ds.primaryKey}</span></span>
                    {ds.foreignKeys.length > 0 && (
                      <span>
                        · FK: <span className="font-mono text-[var(--text-secondary)]">project_id</span>
                      </span>
                    )}
                  </div>
                  <div className="mt-2 pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-[11px] text-[var(--text-muted)]">
                    <span>{ds.cadenceLabel}</span>
                    <span className="font-mono tabular-nums">
                      {formatIst(ds.lastModifiedUtc)}
                    </span>
                  </div>
                </button>
              );
            })}
          </section>

          {/* Active Table Live Spreadsheet Editor */}
          {activeDataset && (
            <section className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
                <div>
                  <div className="text-xs font-mono text-[var(--text-muted)]">
                    /data/{activeDataset.file} · Sheet: {activeDataset.sheetName} · {activeDataset.rowCount} rows
                  </div>
                  <h2 className="mt-1 font-display text-lg font-bold text-[var(--text-primary)]">
                    {activeDataset.label}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-muted)]">
                    Any row added, edited, deleted, uploaded, or synced writes directly to /data/ (.csv &amp; .xlsx) and updates all dashboard KPIs, RAG statuses, and charts immediately.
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
                    <span>Add Row</span>
                  </button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap"
                  >
                    <Upload className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>Upload CSV / XLSX</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowGoogleSync((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer whitespace-nowrap"
                  >
                    <Link2 className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                    <span>Google Sheet Link</span>
                  </button>

                  <a
                    href={`/api/datasets/${activeDataset.key}/download?format=csv`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    <span>.csv</span>
                  </a>
                  <a
                    href={`/api/datasets/${activeDataset.key}/download?format=xlsx`}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] whitespace-nowrap"
                  >
                    <Download className="w-3 h-3" />
                    <span>.xlsx</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleResetDataset}
                    disabled={busy}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-[var(--rag-amber)] hover:underline cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>
              </div>

              {/* Google Sheets CSV Sync Panel */}
              {showGoogleSync && (
                <div className="mt-4 p-4 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] flex flex-col sm:flex-row sm:items-end gap-3">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Published Google Sheet CSV URL (File → Share → Publish to web → CSV)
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
                      className="px-3.5 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)] cursor-pointer disabled:opacity-50"
                    >
                      Pull Live CSV
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowGoogleSync(false)}
                      className="px-3 py-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Row Add / Edit Form */}
              {(addingNew || editingIndex !== null) && (
                <div className="mt-5 p-5 bg-[var(--bg-subtle)] border border-[var(--border-strong)]">
                  <div className="flex items-center justify-between gap-4 mb-4">
                    <h3 className="text-sm font-bold text-[var(--text-primary)]">
                      {addingNew
                        ? `Add New Row to ${activeDataset.file}`
                        : `Edit Row #${editingIndex! + 1} (${String(
                            draftRow[activeDataset.primaryKey] || ''
                          )})`}
                    </h3>
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    {activeDataset.columns.map((col) => (
                      <div key={col.name}>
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
                        ) : col.type === 'boolean' ? (
                          <select
                            value={String(Boolean(draftRow[col.name]))}
                            onChange={(e) =>
                              setDraftRow((prev) => ({
                                ...prev,
                                [col.name]: e.target.value === 'true',
                              }))
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                          >
                            <option value="true">true</option>
                            <option value="false">false</option>
                          </select>
                        ) : (
                          <input
                            type={col.type === 'number' ? 'number' : 'text'}
                            step={col.type === 'number' ? 'any' : undefined}
                            value={String(draftRow[col.name] ?? '')}
                            onChange={(e) =>
                              setDraftRow((prev) => ({
                                ...prev,
                                [col.name]:
                                  col.type === 'number' ? e.target.value : e.target.value,
                              }))
                            }
                            className="w-full px-2.5 py-1.5 text-xs border border-[var(--border-strong)] bg-[var(--bg-surface)] font-mono text-[var(--text-primary)]"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="px-3 py-1.5 text-xs font-medium border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveRow}
                      disabled={busy}
                      className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold bg-[var(--accent-primary)] text-[var(--accent-ink)] hover:bg-[var(--accent-primary-hover)] cursor-pointer disabled:opacity-50"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>{addingNew ? 'Append & Persist' : 'Save & Recalculate'}</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Live Spreadsheet Grid */}
              <div className="mt-5 overflow-x-auto">
                <table className="w-full text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-subtle)] text-left text-[var(--text-muted)]">
                      <th className="py-2.5 px-3 font-semibold sticky left-0 bg-[var(--bg-subtle)] z-10 whitespace-nowrap">
                        Actions
                      </th>
                      {activeDataset.columns.map((col) => (
                        <th
                          key={col.name}
                          className="py-2.5 px-3 font-mono text-[11px] font-semibold whitespace-nowrap"
                        >
                          {col.name}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {activeDataset.rows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-[var(--bg-subtle)]">
                        <td className="py-2.5 px-3 sticky left-0 bg-[var(--bg-surface)] border-r border-[var(--border-subtle)] whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleStartEdit(idx, row)}
                              aria-label={`Edit row ${idx + 1}`}
                              className="text-[var(--accent-primary)] hover:text-[var(--text-primary)] cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteRow(idx)}
                              aria-label={`Delete row ${idx + 1}`}
                              className="text-[var(--text-muted)] hover:text-[var(--rag-red)] cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                        {activeDataset.columns.map((col) => {
                          const val = row[col.name];
                          return (
                            <td
                              key={col.name}
                              className={`py-2.5 px-3 max-w-[260px] truncate ${
                                col.type === 'number'
                                  ? 'font-mono tabular-nums text-right text-[var(--text-primary)]'
                                  : col.name === activeDataset.primaryKey
                                    ? 'font-mono font-semibold text-[var(--accent-primary)]'
                                    : 'text-[var(--text-secondary)]'
                              }`}
                              title={String(val ?? '')}
                            >
                              {String(val ?? '')}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
