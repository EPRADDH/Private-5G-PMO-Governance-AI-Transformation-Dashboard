/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Download,
  RotateCcw,
  Printer,
  FileSpreadsheet,
  FileJson,
  Info,
} from 'lucide-react';
import {
  BusinessUnit,
  FORMULA_SPECS,
  ProjectRecord,
  ProjectTier,
  Quarter,
  RagStatus,
  SNAPSHOT_UTC,
  computeProjectRag,
  formatIst,
} from './data/pmoData';
import {
  AllDatasetsResponse,
  DatasetPayload,
  deriveDashboardFromDatasets,
} from './data/dataEngine';
import { ExecutiveOverview } from './components/ExecutiveOverview';
import { GovernanceHealth } from './components/GovernanceHealth';
import { RaidEscalation } from './components/RaidEscalation';
import { AiTransformation } from './components/AiTransformation';
import { DataManager } from './components/DataManager';
import { LiveFormulaView, SlideOverDrawer } from './components/SlideOverDrawer';
import { RagLabel } from './components/RagLabel';
import { ThemeSwitcher } from './components/ThemeSwitcher';
import { ProfileMasthead } from './components/ProfileMasthead';
import { ThemeId, applyThemeToDom, loadSavedTheme } from './theme';

type ActiveTab = 'overview' | 'governance' | 'raid' | 'ai' | 'data';

const NAV_TABS: { id: ActiveTab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'governance', label: 'Governance' },
  { id: 'raid', label: 'RAID' },
  { id: 'ai', label: 'AI Ops' },
  { id: 'data', label: 'Data' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('overview');
  const [theme, setTheme] = useState<ThemeId>(() => loadSavedTheme());
  const [buFilter, setBuFilter] = useState<'All' | BusinessUnit>('All');
  const [quarterFilter, setQuarterFilter] = useState<'All' | Quarter>('All');
  const [tierFilter, setTierFilter] = useState<'All' | ProjectTier>('All');
  const [ragFilter, setRagFilter] = useState<'All' | RagStatus>('All');
  const [datasets, setDatasets] = useState<DatasetPayload[]>([]);
  const [formulaDataset, setFormulaDataset] = useState<DatasetPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] = useState<ProjectRecord | null>(null);
  const [selectedFormula, setSelectedFormula] = useState<LiveFormulaView | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [snapshotInfoOpen, setSnapshotInfoOpen] = useState(false);
  const exportRef = useRef<HTMLDivElement | null>(null);
  const snapshotInfoRef = useRef<HTMLDivElement | null>(null);

  const loadDatasets = useCallback(async (isInitial = false) => {
    if (isInitial) setLoading(true);
    else setIsSyncing(true);
    setLoadError(null);
    try {
      const [dsRes, fRes] = await Promise.all([
        fetch('/api/datasets', { cache: 'no-store' }),
        fetch('/api/formulas', { cache: 'no-store' }),
      ]);
      if (!dsRes.ok) {
        throw new Error(`HTTP ${dsRes.status}`);
      }
      const data = (await dsRes.json()) as AllDatasetsResponse;
      setDatasets(data.datasets || []);
      if (fRes.ok) {
        const fData = (await fRes.json()) as DatasetPayload;
        setFormulaDataset(fData);
      }
    } catch (err) {
      console.error('Failed to load /data/ spreadsheets:', err);
      setLoadError('Unable to load /data/ spreadsheets from the backend server.');
    } finally {
      setLoading(false);
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    void loadDatasets(true);
  }, [loadDatasets]);

  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (exportRef.current && !exportRef.current.contains(e.target as Node)) {
        setExportOpen(false);
      }
      if (snapshotInfoRef.current && !snapshotInfoRef.current.contains(e.target as Node)) {
        setSnapshotInfoOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExportOpen(false);
        setSnapshotInfoOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Latest file-modified timestamp across all 6 /data/ spreadsheets + /data/formula/kpi_formula_engine.csv
  const latestModified = useMemo(() => {
    const allSources = formulaDataset ? [...datasets, formulaDataset] : [...datasets];
    if (allSources.length === 0) {
      return {
        iso: SNAPSHOT_UTC,
        file: '/data/ (baseline)',
        count: 0,
      };
    }
    let newest = allSources[0];
    let newestTime = new Date(newest.lastModifiedUtc).getTime();
    for (const ds of allSources.slice(1)) {
      const t = new Date(ds.lastModifiedUtc).getTime();
      if (Number.isFinite(t) && t > newestTime) {
        newest = ds;
        newestTime = t;
      }
    }
    return {
      iso: newest.lastModifiedUtc,
      file: `/data/${newest.file}`,
      count: allSources.length,
    };
  }, [datasets, formulaDataset]);

  // Derive entire dashboard state live from the 6 relational CSV/XLSX tables
  const derived = useMemo(() => deriveDashboardFromDatasets(datasets), [datasets]);

  const filteredProjects = useMemo(() => {
    return derived.projects.filter((p) => {
      if (buFilter !== 'All' && p.businessUnit !== buFilter) return false;
      if (quarterFilter !== 'All' && p.quarter !== quarterFilter) return false;
      if (tierFilter !== 'All' && p.tier !== tierFilter) return false;
      if (ragFilter !== 'All' && computeProjectRag(p) !== ragFilter) return false;
      return true;
    });
  }, [derived.projects, buFilter, quarterFilter, tierFilter, ragFilter]);

  const hasActiveFilters =
    buFilter !== 'All' || quarterFilter !== 'All' || tierFilter !== 'All' || ragFilter !== 'All';

  const resetFilters = () => {
    setBuFilter('All');
    setQuarterFilter('All');
    setTierFilter('All');
    setRagFilter('All');
  };

  // Persist RAID status toggles directly back to /data/04_raid_register.csv
  const handleToggleRaidStatus = async (raidId: string) => {
    const raidDs = datasets.find((d) => d.key === 'raid_register');
    if (!raidDs) return;
    const rowIdx = raidDs.rows.findIndex((r) => String(r.raid_id) === raidId);
    if (rowIdx < 0) return;
    const currentStatus = String(raidDs.rows[rowIdx].status);
    const nextStatus = currentStatus === 'Closed' ? 'Open' : 'Closed';
    try {
      const res = await fetch(`/api/datasets/raid_register/rows/${rowIdx}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ row: { status: nextStatus } }),
      });
      if (res.ok) await loadDatasets(false);
    } catch (err) {
      console.error('Failed to persist RAID status toggle:', err);
    }
  };

  // Persist Stage-Gate exit artefact toggles directly back to /data/02_stage_gates_artefacts.csv
  const handleToggleGateArtefact = async (artefactId: string, nextComplete: boolean) => {
    const gateDs = datasets.find((d) => d.key === 'stage_gates');
    if (!gateDs) return;
    const rowIdx = gateDs.rows.findIndex((r) => String(r.artefact_id) === artefactId);
    if (rowIdx < 0) return;
    try {
      const res = await fetch(`/api/datasets/stage_gates/rows/${rowIdx}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ row: { complete: nextComplete } }),
      });
      if (res.ok) await loadDatasets(false);
    } catch (err) {
      console.error('Failed to persist gate artefact toggle:', err);
    }
  };

  // Live Formula & Logic Registry mapped from /data/formula/kpi_formula_engine.csv
  const liveFormulas = useMemo<LiveFormulaView[]>(() => {
    if (!formulaDataset || formulaDataset.rows.length === 0) {
      return FORMULA_SPECS.map((f) => ({
        id: f.id,
        zone: f.zone,
        metric: f.metric,
        formula: f.formula,
        source: f.source,
        cadence: f.cadence,
        targetThreshold: f.targetThreshold,
        liveValue: f.liveValue,
      }));
    }
    return formulaDataset.rows.map((r) => ({
      id: String(r.formula_id),
      zone: String(r.dashboard_zone),
      metric: String(r.metric_name),
      formula: String(r.formula_expression),
      excelFormula: String(r.excel_sheets_formula || ''),
      source: String(r.authoritative_source),
      cadence: String(r.refresh_cadence),
      targetThreshold: String(r.target_threshold),
      redThreshold: String(r.red_threshold || ''),
      amberThreshold: String(r.amber_threshold || ''),
      owner: String(r.owner || ''),
      version: String(r.version || ''),
      notes: String(r.notes || ''),
    }));
  }, [formulaDataset]);

  const handleOpenFormula = (formulaId: string) => {
    const found = liveFormulas.find((f) => f.id === formulaId) || null;
    setSelectedProject(null);
    setSelectedFormula(found);
  };

  // Dynamic RAG threshold lookup straight from kpi_formula_engine.csv (F6 SPI / F11 CPI)
  const thresholds = useMemo(() => {
    const spiRow = liveFormulas.find((f) => f.id === 'F6');
    const cpiRow = liveFormulas.find((f) => f.id === 'F11');
    const parseOr = (val: string | undefined, fallback: number) => {
      const n = Number(val);
      return Number.isFinite(n) && n > 0 ? n : fallback;
    };
    return {
      spiRed: parseOr(spiRow?.redThreshold, 0.9),
      spiAmber: parseOr(spiRow?.amberThreshold, 0.95),
      cpiRed: parseOr(cpiRow?.redThreshold, 0.9),
      cpiAmber: parseOr(cpiRow?.amberThreshold, 0.95),
    };
  }, [liveFormulas]);

  const handleSelectProject = (project: ProjectRecord) => {
    setSelectedFormula(null);
    setSelectedProject(project);
  };

  const contingencyRemainingL = Math.max(
    0,
    derived.contingencyReserveL - derived.contingencyReleasedL
  );
  const totalAiHoursSaved = derived.aiUseCases.reduce((s, u) => s + u.hoursSavedPerMonth, 0);

  // Portfolio Health At-a-Glance computed dynamically from live spreadsheets
  const kpiSummary = useMemo(() => {
    const count = filteredProjects.length;
    if (count === 0) {
      return {
        rag: 'Green' as RagStatus,
        ragReason: 'No projects in selection',
        totalBudget: 0,
        totalEac: 0,
        totalCommitted: 0,
        variancePct: 0,
        cpi: 0,
        spi: 0,
        avgOnTime: 0,
        openS1: 0,
        openS2: 0,
        grossPayback: 0,
        netPayback: 0,
        pendingDecisions: 0,
      };
    }

    const totalBudget = filteredProjects.reduce((s, p) => s + p.baselineBudgetL, 0);
    const totalActual = filteredProjects.reduce((s, p) => s + p.actualCostL, 0);
    const totalCommitted = filteredProjects.reduce((s, p) => s + p.committedPoL, 0);
    const totalEac = filteredProjects.reduce((s, p) => s + p.eacL, 0);
    const totalPv = filteredProjects.reduce((s, p) => s + p.plannedValueL, 0);
    const totalEv = filteredProjects.reduce((s, p) => s + p.earnedValueL, 0);
    const totalGrossBenefit = filteredProjects.reduce((s, p) => s + p.annualGrossBenefitL, 0);
    const totalRunCost = filteredProjects.reduce((s, p) => s + p.annualRunCostL, 0);
    const avgOnTime = filteredProjects.reduce((s, p) => s + p.onTimePct, 0) / count;
    const openS1 = filteredProjects.reduce((s, p) => s + p.openS1Count, 0);
    const openS2 = filteredProjects.reduce((s, p) => s + p.openS2Count, 0);
    const maxSlip = Math.max(...filteredProjects.map((p) => p.gateSlipDays));

    const cpi = totalActual > 0 ? totalEv / totalActual : 1;
    const spi = totalPv > 0 ? totalEv / totalPv : 1;
    const variancePct = totalBudget > 0 ? ((totalEac - totalBudget) / totalBudget) * 100 : 0;
    const grossPayback = totalGrossBenefit > 0 ? (totalBudget / totalGrossBenefit) * 12 : 0;
    const netBenefit = totalGrossBenefit - totalRunCost;
    const netPayback = netBenefit > 0 ? (totalBudget / netBenefit) * 12 : 0;
    const pendingDecisions = derived.executiveDecisions.filter((d) => d.status === 'Pending').length;

    let rag: RagStatus = 'Green';
    let ragReason = 'All worst-of thresholds nominal';
    if (
      openS1 > 0 ||
      cpi < thresholds.cpiRed ||
      spi < thresholds.spiRed ||
      maxSlip > 5
    ) {
      rag = 'Red';
      if (openS1 > 0) ragReason = `Worst-of rule: ${openS1} open S1 blocker`;
      else if (spi < thresholds.spiRed)
        ragReason = `F6 rule: SPI ${spi.toFixed(2)} < ${thresholds.spiRed.toFixed(2)}`;
      else if (cpi < thresholds.cpiRed)
        ragReason = `F11 rule: CPI ${cpi.toFixed(2)} < ${thresholds.cpiRed.toFixed(2)}`;
      else ragReason = `Worst-of rule: Gate slip ${maxSlip}d > 5d`;
    } else if (
      openS2 > 0 ||
      cpi < thresholds.cpiAmber ||
      spi < thresholds.spiAmber ||
      maxSlip >= 1
    ) {
      rag = 'Amber';
      if (openS2 > 0) ragReason = `Worst-of rule: ${openS2} open S2 watcher${openS2 > 1 ? 's' : ''}`;
      else if (spi < thresholds.spiAmber)
        ragReason = `F6 rule: SPI ${spi.toFixed(2)} < ${thresholds.spiAmber.toFixed(2)}`;
      else if (cpi < thresholds.cpiAmber)
        ragReason = `F11 rule: CPI ${cpi.toFixed(2)} < ${thresholds.cpiAmber.toFixed(2)}`;
      else ragReason = `Worst-of rule: Gate slip 1–5 working days`;
    }

    return {
      rag,
      ragReason,
      totalBudget,
      totalEac,
      totalCommitted,
      variancePct,
      cpi,
      spi,
      avgOnTime,
      openS1,
      openS2,
      grossPayback,
      netPayback,
      pendingDecisions,
    };
  }, [filteredProjects, derived.executiveDecisions, thresholds]);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-app)] text-[var(--text-primary)]">
      {/* Executive Profile Masthead (scrolls cleanly away above sticky nav header) */}
      <ProfileMasthead onOpenPortfolio={() => setActiveTab('data')} />

      {/* Strict 3-zone Top Bar Contract */}
      <header className="bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] sticky top-0 z-30">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Private 5G PMO
          </button>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            aria-label="Primary dashboard views"
            className="hidden md:flex items-center gap-6 text-sm font-medium h-full"
          >
            {NAV_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-full inline-flex items-center border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-[var(--accent-primary)] text-[var(--text-primary)] font-semibold'
                      : 'border-transparent text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Theme Switcher + 1 primary action */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:block">
              <ThemeSwitcher theme={theme} onChange={setTheme} />
            </div>
            <div className="relative shrink-0" ref={exportRef}>
              <button
                type="button"
                onClick={() => setExportOpen((prev) => !prev)}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-[var(--accent-ink)] bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export</span>
              </button>

            {exportOpen && (
              <div className="absolute right-0 mt-2 w-60 bg-[var(--bg-surface)] border border-[var(--border-subtle)] py-1.5 z-40">
                <a
                  href="/api/workbook/download"
                  onClick={() => setExportOpen(false)}
                  className="w-full px-3.5 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] flex items-center gap-2.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--rag-green)]" />
                  <span>Full 7-Tab Excel (.xlsx)</span>
                </a>
                <a
                  href="/api/datasets/projects_finops/download?format=csv"
                  onClick={() => setExportOpen(false)}
                  className="w-full px-3.5 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] flex items-center gap-2.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Projects FinOps (.csv)</span>
                </a>
                <a
                  href="/api/datasets/raid_register/download?format=csv"
                  onClick={() => setExportOpen(false)}
                  className="w-full px-3.5 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] flex items-center gap-2.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>RAID Register (.csv)</span>
                </a>
                <a
                  href="/api/formulas/download?format=xlsx"
                  onClick={() => setExportOpen(false)}
                  className="w-full px-3.5 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-hover)] flex items-center gap-2.5"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
                  <span>KPI Formula Engine (.xlsx)</span>
                </a>
                <a
                  href="/api/schema"
                  onClick={() => setExportOpen(false)}
                  className="w-full px-3.5 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] flex items-center gap-2.5"
                >
                  <FileJson className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Google Sheets Schema (.json)</span>
                </a>
                <div className="my-1 border-t border-[var(--border-subtle)]" />
                <button
                  type="button"
                  onClick={() => {
                    setExportOpen(false);
                    window.print();
                  }}
                  className="w-full px-3.5 py-2 text-left text-xs text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] flex items-center gap-2.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5 text-[var(--text-muted)]" />
                  <span>Print Executive Brief</span>
                </button>
              </div>
            )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Tab + Theme Strip */}
      <div className="md:hidden bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] overflow-x-auto no-print">
        <div className="flex items-center justify-between px-4 gap-4 min-w-max">
          <div className="flex gap-5 text-xs font-medium">
          {NAV_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`py-3 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-[var(--accent-primary)] text-[var(--text-primary)] font-semibold'
                    : 'border-transparent text-[var(--text-muted)]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
          </div>
          <div className="sm:hidden py-1.5">
            <ThemeSwitcher theme={theme} onChange={setTheme} />
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Executive Positioning */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-2">
          <div className="max-w-3xl">
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] text-balance leading-tight">
              Turning complex Private 5G &amp; enterprise IT transformation into predictable, auditable outcomes.
            </h1>
            <p className="mt-2 text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] max-w-2xl">
              An executive portfolio command center backed live by 6 editable relational spreadsheets in{' '}
              <span className="font-mono text-xs text-[var(--accent-primary)]">/data/</span>—edit any row in Excel,
              Google Sheets, or the Data tab and every KPI, RAG status, and chart recalculates automatically.
            </p>
          </div>
          <div className="relative text-xs text-[var(--text-muted)] shrink-0 lg:text-right" ref={snapshotInfoRef}>
            <div className="inline-flex items-center gap-1.5 justify-end">
              <span className="font-mono tabular-nums">
                Snapshot · {formatIst(latestModified.iso)}
              </span>
              <button
                type="button"
                onClick={() => setSnapshotInfoOpen((prev) => !prev)}
                onMouseEnter={() => setSnapshotInfoOpen(true)}
                onMouseLeave={() => setSnapshotInfoOpen(false)}
                aria-label="About Snapshot timestamp"
                aria-expanded={snapshotInfoOpen}
                className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] transition-colors cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-0.5">
              Live source: {latestModified.count || datasets.length} spreadsheets synced
              {isSyncing ? ' · Refreshing…' : ''}
            </div>

            {snapshotInfoOpen && (
              <div
                role="tooltip"
                className="absolute right-0 mt-2 w-72 bg-[var(--bg-surface)] border border-[var(--border-strong)] p-3.5 text-left z-40 text-xs"
              >
                <div className="font-semibold text-[var(--text-primary)]">
                  Latest File-Modified Timestamp
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                  Displays the newest save time across all 6 relational spreadsheets in{' '}
                  <span className="font-mono text-[var(--accent-primary)]">/data/</span> and the
                  editable{' '}
                  <span className="font-mono text-[var(--accent-primary)]">
                    /data/formula/kpi_formula_engine.csv
                  </span>
                  . Updates automatically whenever a row is added, edited, uploaded, or synced.
                </p>
                <div className="mt-2.5 pt-2 border-t border-[var(--border-subtle)] text-[11px] text-[var(--text-muted)]">
                  Most recent file:{' '}
                  <span className="font-mono text-[var(--text-primary)] break-all">
                    {latestModified.file}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>

        {loadError && (
          <div className="bg-[var(--alert-err-bg)] border border-[var(--alert-err-border)] text-[var(--rag-red-text)] px-4 py-3 text-xs flex items-center justify-between gap-4">
            <span>{loadError}</span>
            <button
              type="button"
              onClick={() => void loadDatasets(true)}
              className="underline font-semibold cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* Interactive Filter Bar */}
        <section
          aria-label="Portfolio filters"
          className="no-print flex flex-wrap items-center justify-between gap-3 py-3 px-4 bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
        >
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="font-semibold text-[var(--text-secondary)]">Filter Portfolio</span>
            <select
              value={buFilter}
              onChange={(e) => setBuFilter(e.target.value as 'All' | BusinessUnit)}
              aria-label="Filter by business unit"
              className="border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] px-2.5 py-1.5 text-xs cursor-pointer"
            >
              <option value="All">All Business Units</option>
              <option value="Mining Ops">Mining Ops</option>
              <option value="Enterprise Network">Enterprise Network</option>
              <option value="Core IT">Core IT</option>
              <option value="Digital Ops">Digital Ops</option>
            </select>

            <select
              value={quarterFilter}
              onChange={(e) => setQuarterFilter(e.target.value as 'All' | Quarter)}
              aria-label="Filter by quarter"
              className="border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] px-2.5 py-1.5 text-xs cursor-pointer"
            >
              <option value="All">All Quarters</option>
              <option value="Q1 FY26">Q1 FY26</option>
              <option value="Q2 FY26">Q2 FY26</option>
              <option value="Q3 FY26">Q3 FY26</option>
              <option value="Q4 FY26">Q4 FY26</option>
            </select>

            <select
              value={tierFilter}
              onChange={(e) => setTierFilter(e.target.value as 'All' | ProjectTier)}
              aria-label="Filter by project tier"
              className="border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] px-2.5 py-1.5 text-xs cursor-pointer"
            >
              <option value="All">All Tiers</option>
              <option value="Tier 1">Tier 1</option>
              <option value="Tier 2">Tier 2</option>
              <option value="Tier 3">Tier 3</option>
            </select>

            <div className="flex items-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5">
              {(['All', 'Green', 'Amber', 'Red'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setRagFilter(status)}
                  className={`px-2.5 py-1 text-xs font-medium whitespace-nowrap cursor-pointer transition-colors ${
                    ragFilter === status
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {status === 'All' ? 'All RAG' : status}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs">
            <span className="text-[var(--text-muted)] font-mono tabular-nums">
              Showing {filteredProjects.length} of {derived.projects.length} programmes
            </span>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1 text-[var(--accent-primary)] font-semibold hover:underline cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            )}
          </div>
        </section>

        {/* Portfolio Health At-a-Glance Hero Bar */}
        <section
          aria-label="Portfolio health at a glance"
          className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]"
        >
          <div className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">Overall Portfolio RAG</span>
              <button
                type="button"
                onClick={() => handleOpenFormula('F2')}
                aria-label="Inspect Overall RAG formula"
                className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-2.5 flex items-baseline justify-between gap-2">
              <span className="font-display text-2xl font-bold text-[var(--text-primary)]">
                {kpiSummary.rag}
              </span>
              <RagLabel status={kpiSummary.rag} label={`${kpiSummary.openS1} S1 · ${kpiSummary.openS2} S2`} />
            </div>
            <div className="mt-2 text-[11px] text-[var(--text-muted)]">{kpiSummary.ragReason}</div>
          </div>

          <div className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">Schedule Health &amp; SPI</span>
              <button
                type="button"
                onClick={() => handleOpenFormula('F6')}
                aria-label="Inspect SPI formula"
                className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2.5 font-mono tabular-nums">
              <span className="text-2xl font-bold text-[var(--text-primary)]">
                {kpiSummary.spi.toFixed(2)}
              </span>
              <span
                className={`text-xs font-semibold ${
                  kpiSummary.spi >= 0.95
                    ? 'text-[var(--rag-green)]'
                    : kpiSummary.spi >= 0.9
                      ? 'text-[var(--rag-amber)]'
                      : 'text-[var(--rag-red)]'
                }`}
              >
                {kpiSummary.avgOnTime.toFixed(0)}% OTD
              </span>
            </div>
            <div className="mt-2 text-[11px] text-[var(--text-muted)]">
              Target SPI ≥ 0.95 · W17–W19 buffer 80% intact
            </div>
          </div>

          <div className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">FinOps EAC &amp; CPI</span>
              <button
                type="button"
                onClick={() => handleOpenFormula('F11')}
                aria-label="Inspect CPI formula"
                className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2.5 font-mono tabular-nums">
              <span className="text-2xl font-bold text-[var(--text-primary)]">
                ₹{kpiSummary.totalEac.toFixed(0)}L
              </span>
              <span
                className={`text-xs font-semibold ${
                  kpiSummary.variancePct > 5
                    ? 'text-[var(--rag-red)]'
                    : kpiSummary.variancePct > 0
                      ? 'text-[var(--rag-amber)]'
                      : 'text-[var(--rag-green)]'
                }`}
              >
                {kpiSummary.variancePct >= 0 ? '+' : ''}
                {kpiSummary.variancePct.toFixed(1)}% vs ₹{kpiSummary.totalBudget.toFixed(0)}L
              </span>
            </div>
            <div className="mt-2 text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
              CPI {kpiSummary.cpi.toFixed(2)} · Open PO ₹{kpiSummary.totalCommitted.toFixed(1)}L
            </div>
          </div>

          <div className="p-5 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[var(--text-muted)]">Simple Payback (Net / Gross)</span>
              <button
                type="button"
                onClick={() => handleOpenFormula('F13')}
                aria-label="Inspect Simple Payback formula"
                className="text-[var(--text-muted)] hover:text-[var(--accent-primary)] cursor-pointer"
              >
                <Info className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="mt-2.5 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-2xl font-bold text-[var(--text-primary)]">
                {kpiSummary.netPayback.toFixed(1)}m
              </span>
              <span className="text-xs font-medium text-[var(--text-muted)]">
                / {kpiSummary.grossPayback.toFixed(1)}m gross
              </span>
            </div>
            <div className="mt-2 text-[11px] text-[var(--text-muted)]">
              {kpiSummary.pendingDecisions} decisions due in 14d · {totalAiHoursSaved} AI hrs/mo
            </div>
          </div>
        </section>

        {/* Active View Content */}
        {loading ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] p-12 text-center text-sm text-[var(--text-muted)]">
            Loading relational spreadsheets from /data/…
          </div>
        ) : (
          <div className="pt-1">
            {activeTab === 'overview' && (
              <ExecutiveOverview
                theme={theme}
                filteredProjects={filteredProjects}
                stageGates={derived.stageGates}
                contingencyRemainingL={contingencyRemainingL}
                contingencyReserveL={derived.contingencyReserveL}
                onOpenFormula={handleOpenFormula}
                onSelectProject={handleSelectProject}
                onNavigateTab={setActiveTab}
              />
            )}
            {activeTab === 'governance' && (
              <GovernanceHealth
                filteredProjects={filteredProjects}
                stageGates={derived.stageGates}
                vendorDependencies={derived.vendorDependencies}
                onToggleGateArtefact={handleToggleGateArtefact}
                onOpenFormula={handleOpenFormula}
              />
            )}
            {activeTab === 'raid' && (
              <RaidEscalation
                raidItems={derived.raidItems}
                changeRequests={derived.changeRequests}
                executiveDecisions={derived.executiveDecisions}
                contingencyRemainingL={contingencyRemainingL}
                contingencyReserveL={derived.contingencyReserveL}
                contingencyReleasedL={derived.contingencyReleasedL}
                onToggleRaidStatus={handleToggleRaidStatus}
                onOpenFormula={handleOpenFormula}
              />
            )}
            {activeTab === 'ai' && (
              <AiTransformation
                theme={theme}
                aiUseCases={derived.aiUseCases}
                onOpenFormula={handleOpenFormula}
              />
            )}
            {activeTab === 'data' && (
              <DataManager
                datasets={datasets}
                formulaDataset={formulaDataset}
                liveFormulas={liveFormulas}
                filteredProjects={filteredProjects}
                onRefresh={() => loadDatasets(false)}
                onSelectProject={handleSelectProject}
                isSyncing={isSyncing}
              />
            )}
          </div>
        )}
      </main>

      <footer className="mt-12 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
          <div>
            Private 5G PMO Governance &amp; AI Transformation Showcase · Backed by live /data/ CSV &amp; XLSX spreadsheets.
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setActiveTab('data')}
              className="text-[var(--accent-primary)] hover:underline font-medium cursor-pointer"
            >
              Manage /data/ Spreadsheets
            </button>
            <span aria-hidden="true">·</span>
            <a
              href="/api/workbook/download"
              className="text-[var(--accent-primary)] hover:underline font-medium"
            >
              Download Workbook
            </a>
          </div>
        </div>
      </footer>

      <SlideOverDrawer
        project={selectedProject}
        formula={selectedFormula}
        onClose={() => {
          setSelectedProject(null);
          setSelectedFormula(null);
        }}
      />
    </div>
  );
}
