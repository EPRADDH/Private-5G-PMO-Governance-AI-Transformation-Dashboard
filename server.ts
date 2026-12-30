import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import * as XLSX from 'xlsx';
import 'dotenv/config';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT_DIR = __dirname.endsWith('dist') ? path.resolve(__dirname, '..') : __dirname;
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const SEED_DIR = path.resolve(DATA_DIR, 'seed');
const XLSX_DIR = path.resolve(DATA_DIR, 'xlsx');
const FORMULA_DIR = path.resolve(DATA_DIR, 'formula');
const FORMULA_SEED_DIR = path.resolve(FORMULA_DIR, 'seed');
const FORMULA_CSV_PATH = path.resolve(FORMULA_DIR, 'kpi_formula_engine.csv');
const FORMULA_XLSX_PATH = path.resolve(FORMULA_DIR, 'kpi_formula_engine.xlsx');
const FORMULA_SEED_PATH = path.resolve(FORMULA_SEED_DIR, 'kpi_formula_engine.csv');
const ARTIFACTS_DIR = path.resolve(ROOT_DIR, 'artifacts');
const SCHEMA_PATH = path.resolve(DATA_DIR, 'schema.json');
const COMBINED_WORKBOOK_PATH = path.resolve(XLSX_DIR, 'private_5g_pmo_workbook.xlsx');

const FORMULA_TABLE_SCHEMA: SchemaTable = {
  key: 'kpi_formula_engine',
  file: 'kpi_formula_engine.csv',
  sheet_name: '00_KPI_Formula_Engine',
  label: 'KPI Formula & Logic Engine',
  primary_key: 'formula_id',
  foreign_keys: [],
  cadence_hours: 720,
  cadence_label: 'Monthly / Gate Review',
  source: '/data/formula/kpi_formula_engine.csv',
  columns: [
    { name: 'formula_id', type: 'string', required: true },
    {
      name: 'dashboard_zone',
      type: 'enum',
      values: [
        'Executive Health & Gate RAG',
        'Schedule & Critical Path',
        'Financial & FinOps Control',
        'AI & Data Readiness',
        'NOC & Benefits Realisation',
      ],
      required: true,
    },
    { name: 'metric_name', type: 'string', required: true },
    { name: 'formula_expression', type: 'string', required: true },
    { name: 'excel_sheets_formula', type: 'string', required: false },
    { name: 'authoritative_source', type: 'string', required: true },
    { name: 'refresh_cadence', type: 'string', required: true },
    { name: 'expected_cadence_hours', type: 'number', required: true },
    { name: 'target_threshold', type: 'string', required: true },
    { name: 'red_threshold', type: 'string', required: false },
    { name: 'amber_threshold', type: 'string', required: false },
    { name: 'unit', type: 'string', required: false },
    { name: 'owner', type: 'string', required: true },
    { name: 'version', type: 'string', required: true },
    { name: 'notes', type: 'string', required: false },
  ],
};

interface SchemaColumn {
  name: string;
  type: 'string' | 'number' | 'boolean' | 'enum';
  required?: boolean;
  values?: string[];
}

interface SchemaTable {
  key: string;
  file: string;
  sheet_name: string;
  label: string;
  primary_key: string;
  foreign_keys: string[];
  cadence_hours: number;
  cadence_label: string;
  source: string;
  columns: SchemaColumn[];
}

interface SchemaDefinition {
  schema_version: string;
  title: string;
  compatible_with: string[];
  tables: SchemaTable[];
}

const schema: SchemaDefinition = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf-8'));
const TABLE_MAP = new Map<string, SchemaTable>(schema.tables.map((t) => [t.key, t]));

// Ensure directories exist and capture immutable seed snapshots on first boot
function bootstrapDirectories() {
  fs.mkdirSync(SEED_DIR, { recursive: true });
  fs.mkdirSync(XLSX_DIR, { recursive: true });
  fs.mkdirSync(FORMULA_SEED_DIR, { recursive: true });

  for (const table of schema.tables) {
    const csvPath = path.resolve(DATA_DIR, table.file);
    const seedPath = path.resolve(SEED_DIR, table.file);
    if (fs.existsSync(csvPath) && !fs.existsSync(seedPath)) {
      fs.copyFileSync(csvPath, seedPath);
    }
    if (fs.existsSync(csvPath)) {
      writeSingleXlsx(table);
    }
  }

  if (fs.existsSync(FORMULA_CSV_PATH) && !fs.existsSync(FORMULA_SEED_PATH)) {
    fs.copyFileSync(FORMULA_CSV_PATH, FORMULA_SEED_PATH);
  }
  if (fs.existsSync(FORMULA_CSV_PATH)) {
    writeFormulaXlsx();
  }

  rebuildCombinedWorkbook();
}

function readFormulaRows(): Record<string, string | number | boolean>[] {
  if (!fs.existsSync(FORMULA_CSV_PATH)) return [];
  const csvContent = fs.readFileSync(FORMULA_CSV_PATH, 'utf-8');
  const wb = XLSX.read(csvContent, { type: 'string', raw: true });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  return rawRows.map((r) => sanitizeRow(r, FORMULA_TABLE_SCHEMA));
}

function writeFormulaXlsx(preloadedRows?: Record<string, string | number | boolean>[]) {
  const rows = preloadedRows ?? readFormulaRows();
  const headers = FORMULA_TABLE_SCHEMA.columns.map((c) => c.name);
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers });
  XLSX.utils.book_append_sheet(wb, ws, FORMULA_TABLE_SCHEMA.sheet_name);
  XLSX.writeFile(wb, FORMULA_XLSX_PATH);
}

function writeFormulaCsvAndXlsx(rows: Record<string, unknown>[]) {
  const cleanRows = rows.map((r) => sanitizeRow(r, FORMULA_TABLE_SCHEMA));
  const headers = FORMULA_TABLE_SCHEMA.columns.map((c) => c.name);
  const ws = XLSX.utils.json_to_sheet(cleanRows, { header: headers });
  const csv = XLSX.utils.sheet_to_csv(ws, { blankrows: false });
  fs.writeFileSync(FORMULA_CSV_PATH, csv + '\n', 'utf-8');
  writeFormulaXlsx(cleanRows);
  rebuildCombinedWorkbook();
  return cleanRows;
}

function getFormulaPayload() {
  const stats = fs.existsSync(FORMULA_CSV_PATH) ? fs.statSync(FORMULA_CSV_PATH) : null;
  const rows = readFormulaRows();
  return {
    key: FORMULA_TABLE_SCHEMA.key,
    file: 'formula/kpi_formula_engine.csv',
    xlsxFile: 'formula/kpi_formula_engine.xlsx',
    sheetName: FORMULA_TABLE_SCHEMA.sheet_name,
    label: FORMULA_TABLE_SCHEMA.label,
    primaryKey: FORMULA_TABLE_SCHEMA.primary_key,
    foreignKeys: [],
    cadenceHours: FORMULA_TABLE_SCHEMA.cadence_hours,
    cadenceLabel: FORMULA_TABLE_SCHEMA.cadence_label,
    source: FORMULA_TABLE_SCHEMA.source,
    columns: FORMULA_TABLE_SCHEMA.columns,
    rowCount: rows.length,
    lastModifiedUtc: stats ? stats.mtime.toISOString() : new Date().toISOString(),
    rows,
  };
}

function coerceValue(raw: unknown, col: SchemaColumn): string | number | boolean {
  if (col.type === 'number') {
    const num = Number(raw);
    return Number.isFinite(num) ? num : 0;
  }
  if (col.type === 'boolean') {
    if (typeof raw === 'boolean') return raw;
    const str = String(raw ?? '').trim().toLowerCase();
    return str === 'true' || str === '1' || str === 'yes';
  }
  return String(raw ?? '').trim();
}

function sanitizeRow(input: Record<string, unknown>, table: SchemaTable): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {};
  for (const col of table.columns) {
    out[col.name] = coerceValue(input[col.name], col);
  }
  return out;
}

function readCsvRows(table: SchemaTable): Record<string, string | number | boolean>[] {
  const csvPath = path.resolve(DATA_DIR, table.file);
  if (!fs.existsSync(csvPath)) return [];
  const csvContent = fs.readFileSync(csvPath, 'utf-8');
  const wb = XLSX.read(csvContent, { type: 'string', raw: true });
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
  return rawRows.map((r) => sanitizeRow(r, table));
}

function writeCsvAndXlsx(table: SchemaTable, rows: Record<string, unknown>[]) {
  const cleanRows = rows.map((r) => sanitizeRow(r, table));
  const headers = table.columns.map((c) => c.name);
  const ws = XLSX.utils.json_to_sheet(cleanRows, { header: headers });
  const csv = XLSX.utils.sheet_to_csv(ws, { blankrows: false });
  const csvPath = path.resolve(DATA_DIR, table.file);
  fs.writeFileSync(csvPath, csv + '\n', 'utf-8');

  writeSingleXlsx(table, cleanRows);
  rebuildCombinedWorkbook();
  return cleanRows;
}

function writeSingleXlsx(table: SchemaTable, preloadedRows?: Record<string, string | number | boolean>[]) {
  const rows = preloadedRows ?? readCsvRows(table);
  const headers = table.columns.map((c) => c.name);
  const wb = XLSX.utils.book_new();
  const ws = XLSX.utils.json_to_sheet(rows, { header: headers });
  XLSX.utils.book_append_sheet(wb, ws, table.sheet_name.slice(0, 31));
  const outPath = path.resolve(XLSX_DIR, table.file.replace(/\.csv$/, '.xlsx'));
  XLSX.writeFile(wb, outPath);
}

function rebuildCombinedWorkbook() {
  const wb = XLSX.utils.book_new();

  // Tab 00: Schema guide for Google Sheets / Excel users
  const guideRows = schema.tables.flatMap((t) =>
    t.columns.map((col) => ({
      table_key: t.key,
      sheet_name: t.sheet_name,
      csv_file: t.file,
      primary_key: t.primary_key,
      foreign_keys: t.foreign_keys.join('; ') || 'None',
      column_name: col.name,
      data_type: col.type,
      required: col.required ? 'Yes' : 'No',
      allowed_values: col.values ? col.values.join(' | ') : 'Free text / numeric',
      refresh_cadence: t.cadence_label,
      authoritative_source: t.source,
    }))
  );
  const guideSheet = XLSX.utils.json_to_sheet(guideRows);
  XLSX.utils.book_append_sheet(wb, guideSheet, '00_Schema_Guide');

  if (fs.existsSync(FORMULA_CSV_PATH)) {
    const fRows = readFormulaRows();
    const fHeaders = FORMULA_TABLE_SCHEMA.columns.map((c) => c.name);
    const fSheet = XLSX.utils.json_to_sheet(fRows, { header: fHeaders });
    XLSX.utils.book_append_sheet(wb, fSheet, '00_KPI_Formula_Engine');
  }

  for (const table of schema.tables) {
    const rows = readCsvRows(table);
    const headers = table.columns.map((c) => c.name);
    const ws = XLSX.utils.json_to_sheet(rows, { header: headers });
    XLSX.utils.book_append_sheet(wb, ws, table.sheet_name.slice(0, 31));
  }
  XLSX.writeFile(wb, COMBINED_WORKBOOK_PATH);
}

function getTablePayload(table: SchemaTable) {
  const csvPath = path.resolve(DATA_DIR, table.file);
  const stats = fs.existsSync(csvPath) ? fs.statSync(csvPath) : null;
  const rows = readCsvRows(table);
  return {
    key: table.key,
    file: table.file,
    sheetName: table.sheet_name,
    label: table.label,
    primaryKey: table.primary_key,
    foreignKeys: table.foreign_keys,
    cadenceHours: table.cadence_hours,
    cadenceLabel: table.cadence_label,
    source: table.source,
    columns: table.columns,
    rowCount: rows.length,
    lastModifiedUtc: stats ? stats.mtime.toISOString() : new Date().toISOString(),
    rows,
  };
}

function isAllowedGoogleSheetsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return (
      parsed.protocol === 'https:' &&
      parsed.hostname === 'docs.google.com' &&
      parsed.pathname.startsWith('/spreadsheets/')
    );
  } catch {
    return false;
  }
}

async function startServer() {
  bootstrapDirectories();

  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // List all 6 relational datasets with schema + live rows + disk timestamps
  app.get('/api/datasets', (_req, res) => {
    try {
      const datasets = schema.tables.map((t) => getTablePayload(t));
      res.json({
        schemaVersion: schema.schema_version,
        title: schema.title,
        compatibleWith: schema.compatible_with,
        datasets,
      });
    } catch (err) {
      console.error('GET /api/datasets error:', err);
      res.status(500).json({ error: 'Failed to read spreadsheet datasets from /data/.' });
    }
  });

  // Google Sheets-compatible schema specification download
  app.get('/api/schema', (_req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', 'attachment; filename="private_5g_pmo_schema.json"');
    res.send(JSON.stringify(schema, null, 2));
  });

  // Combined multi-sheet Excel workbook download (6 tables + 00_Schema_Guide)
  app.get('/api/workbook/download', (_req, res) => {
    try {
      rebuildCombinedWorkbook();
      res.download(COMBINED_WORKBOOK_PATH, 'private_5g_pmo_workbook.xlsx');
    } catch (err) {
      console.error('Workbook download error:', err);
      res.status(500).json({ error: 'Failed to generate Excel workbook.' });
    }
  });

  // Single dataset fetch
  app.get('/api/datasets/:key', (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    res.json(getTablePayload(table));
  });

  // Download single dataset as CSV or XLSX
  app.get('/api/datasets/:key/download', (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    const format = req.query.format === 'xlsx' ? 'xlsx' : 'csv';
    if (format === 'xlsx') {
      writeSingleXlsx(table);
      const xlsxPath = path.resolve(XLSX_DIR, table.file.replace(/\.csv$/, '.xlsx'));
      return res.download(xlsxPath, table.file.replace(/\.csv$/, '.xlsx'));
    }
    const csvPath = path.resolve(DATA_DIR, table.file);
    return res.download(csvPath, table.file);
  });

  // Replace entire dataset rows
  app.put('/api/datasets/:key', (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    if (!Array.isArray(req.body?.rows)) {
      return res.status(400).json({ error: 'Body must contain a rows array.' });
    }
    writeCsvAndXlsx(table, req.body.rows);
    res.json(getTablePayload(table));
  });

  // Append a new row
  app.post('/api/datasets/:key/rows', (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    const row = req.body?.row;
    if (!row || typeof row !== 'object') {
      return res.status(400).json({ error: 'Body must contain a row object.' });
    }
    const pkVal = String(row[table.primary_key] ?? '').trim();
    if (!pkVal) {
      return res.status(400).json({ error: `Primary key "${table.primary_key}" is required.` });
    }
    const rows = readCsvRows(table);
    rows.push(sanitizeRow(row, table));
    writeCsvAndXlsx(table, rows);
    res.status(201).json(getTablePayload(table));
  });

  // Edit an existing row by index
  app.patch('/api/datasets/:key/rows/:index', (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    const idx = Number.parseInt(req.params.index, 10);
    const rows = readCsvRows(table);
    if (!Number.isInteger(idx) || idx < 0 || idx >= rows.length) {
      return res.status(404).json({ error: 'Row index out of range.' });
    }
    const merged = { ...rows[idx], ...(req.body?.row ?? {}) };
    rows[idx] = sanitizeRow(merged, table);
    writeCsvAndXlsx(table, rows);
    res.json(getTablePayload(table));
  });

  // Delete an existing row by index
  app.delete('/api/datasets/:key/rows/:index', (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    const idx = Number.parseInt(req.params.index, 10);
    const rows = readCsvRows(table);
    if (!Number.isInteger(idx) || idx < 0 || idx >= rows.length) {
      return res.status(404).json({ error: 'Row index out of range.' });
    }
    rows.splice(idx, 1);
    writeCsvAndXlsx(table, rows);
    res.json(getTablePayload(table));
  });

  // Upload CSV or XLSX (base64 encoded) to replace a dataset directly
  app.post('/api/datasets/:key/upload', (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    const { base64, filename } = req.body ?? {};
    if (typeof base64 !== 'string' || !base64.length) {
      return res.status(400).json({ error: 'Missing file payload.' });
    }
    try {
      const buffer = Buffer.from(base64, 'base64');
      const isCsv = typeof filename === 'string' && filename.toLowerCase().endsWith('.csv');
      const wb = isCsv
        ? XLSX.read(buffer.toString('utf-8'), { type: 'string', raw: true })
        : XLSX.read(buffer, { type: 'buffer', raw: true });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      if (rawRows.length === 0) {
        return res.status(400).json({ error: 'Uploaded spreadsheet contains no data rows.' });
      }
      // Validate primary key column presence
      if (!(table.primary_key in rawRows[0])) {
        return res.status(400).json({
          error: `Missing required primary key column "${table.primary_key}". Expected schema: ${table.columns.map((c) => c.name).join(', ')}`,
        });
      }
      writeCsvAndXlsx(table, rawRows);
      res.json(getTablePayload(table));
    } catch (err) {
      console.error('Upload parse error:', err);
      res.status(400).json({ error: 'Failed to parse uploaded CSV/XLSX file.' });
    }
  });

  // Live Google Sheets published CSV sync (strict docs.google.com allowlist)
  app.post('/api/datasets/:key/sync-google-sheet', async (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    const url = String(req.body?.url ?? '').trim();
    if (!isAllowedGoogleSheetsUrl(url)) {
      return res.status(400).json({
        error: 'URL must be an HTTPS published Google Sheets link (https://docs.google.com/spreadsheets/...).',
      });
    }
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) {
        return res.status(400).json({ error: `Google Sheets returned HTTP ${response.status}.` });
      }
      const csvText = await response.text();
      const wb = XLSX.read(csvText, { type: 'string', raw: true });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      if (rawRows.length === 0 || !(table.primary_key in rawRows[0])) {
        return res.status(400).json({
          error: `Published sheet must contain column "${table.primary_key}" and at least one data row.`,
        });
      }
      writeCsvAndXlsx(table, rawRows);
      res.json(getTablePayload(table));
    } catch (err) {
      console.error('Google Sheets sync error:', err);
      res.status(500).json({ error: 'Failed to fetch published Google Sheet CSV.' });
    }
  });

  // Reset single dataset back to baseline seed CSV
  app.post('/api/datasets/:key/reset', (req, res) => {
    const table = TABLE_MAP.get(req.params.key);
    if (!table) {
      return res.status(404).json({ error: 'Unknown dataset key.' });
    }
    const seedPath = path.resolve(SEED_DIR, table.file);
    const csvPath = path.resolve(DATA_DIR, table.file);
    if (fs.existsSync(seedPath)) {
      fs.copyFileSync(seedPath, csvPath);
      writeSingleXlsx(table);
      rebuildCombinedWorkbook();
    }
    res.json(getTablePayload(table));
  });

  // ===== Dedicated Editable Formula & Logic Engine (/data/formula/kpi_formula_engine.csv) =====
  app.get('/api/formulas', (_req, res) => {
    try {
      res.json(getFormulaPayload());
    } catch (err) {
      console.error('GET /api/formulas error:', err);
      res.status(500).json({ error: 'Failed to read /data/formula/kpi_formula_engine.csv.' });
    }
  });

  app.get('/api/formulas/download', (req, res) => {
    const format = req.query.format === 'xlsx' ? 'xlsx' : 'csv';
    if (format === 'xlsx') {
      writeFormulaXlsx();
      return res.download(FORMULA_XLSX_PATH, 'kpi_formula_engine.xlsx');
    }
    return res.download(FORMULA_CSV_PATH, 'kpi_formula_engine.csv');
  });

  app.post('/api/formulas/rows', (req, res) => {
    const row = req.body?.row;
    if (!row || typeof row !== 'object') {
      return res.status(400).json({ error: 'Body must contain a row object.' });
    }
    const pkVal = String(row.formula_id ?? '').trim();
    if (!pkVal) {
      return res.status(400).json({ error: 'Primary key "formula_id" is required.' });
    }
    const rows = readFormulaRows();
    rows.push(sanitizeRow(row, FORMULA_TABLE_SCHEMA));
    writeFormulaCsvAndXlsx(rows);
    res.status(201).json(getFormulaPayload());
  });

  app.patch('/api/formulas/rows/:index', (req, res) => {
    const idx = Number.parseInt(req.params.index, 10);
    const rows = readFormulaRows();
    if (!Number.isInteger(idx) || idx < 0 || idx >= rows.length) {
      return res.status(404).json({ error: 'Formula row index out of range.' });
    }
    const merged = { ...rows[idx], ...(req.body?.row ?? {}) };
    rows[idx] = sanitizeRow(merged, FORMULA_TABLE_SCHEMA);
    writeFormulaCsvAndXlsx(rows);
    res.json(getFormulaPayload());
  });

  app.delete('/api/formulas/rows/:index', (req, res) => {
    const idx = Number.parseInt(req.params.index, 10);
    const rows = readFormulaRows();
    if (!Number.isInteger(idx) || idx < 0 || idx >= rows.length) {
      return res.status(404).json({ error: 'Formula row index out of range.' });
    }
    rows.splice(idx, 1);
    writeFormulaCsvAndXlsx(rows);
    res.json(getFormulaPayload());
  });

  app.post('/api/formulas/upload', (req, res) => {
    const { base64, filename } = req.body ?? {};
    if (typeof base64 !== 'string' || !base64.length) {
      return res.status(400).json({ error: 'Missing file payload.' });
    }
    try {
      const buffer = Buffer.from(base64, 'base64');
      const isCsv = typeof filename === 'string' && filename.toLowerCase().endsWith('.csv');
      const wb = isCsv
        ? XLSX.read(buffer.toString('utf-8'), { type: 'string', raw: true })
        : XLSX.read(buffer, { type: 'buffer', raw: true });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      if (rawRows.length === 0 || !('formula_id' in rawRows[0])) {
        return res.status(400).json({
          error: 'Uploaded spreadsheet must contain "formula_id" column and at least one formula row.',
        });
      }
      writeFormulaCsvAndXlsx(rawRows);
      res.json(getFormulaPayload());
    } catch (err) {
      console.error('Formula upload error:', err);
      res.status(400).json({ error: 'Failed to parse uploaded CSV/XLSX formula file.' });
    }
  });

  app.post('/api/formulas/sync-google-sheet', async (req, res) => {
    const url = String(req.body?.url ?? '').trim();
    if (!isAllowedGoogleSheetsUrl(url)) {
      return res.status(400).json({
        error: 'URL must be an HTTPS published Google Sheets link (https://docs.google.com/spreadsheets/...).',
      });
    }
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (!response.ok) {
        return res.status(400).json({ error: `Google Sheets returned HTTP ${response.status}.` });
      }
      const csvText = await response.text();
      const wb = XLSX.read(csvText, { type: 'string', raw: true });
      const sheet = wb.Sheets[wb.SheetNames[0]];
      const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
      if (rawRows.length === 0 || !('formula_id' in rawRows[0])) {
        return res.status(400).json({
          error: 'Published sheet must contain "formula_id" column and at least one formula row.',
        });
      }
      writeFormulaCsvAndXlsx(rawRows);
      res.json(getFormulaPayload());
    } catch (err) {
      console.error('Formula Google Sheets sync error:', err);
      res.status(500).json({ error: 'Failed to fetch published Google Sheet CSV.' });
    }
  });

  app.post('/api/formulas/reset', (_req, res) => {
    if (fs.existsSync(FORMULA_SEED_PATH)) {
      fs.copyFileSync(FORMULA_SEED_PATH, FORMULA_CSV_PATH);
      writeFormulaXlsx();
      rebuildCombinedWorkbook();
    }
    res.json(getFormulaPayload());
  });

  // ===== Executive Governance Artifacts (/artifacts/*.md) =====
  app.get('/api/artifacts', (_req, res) => {
    try {
      if (!fs.existsSync(ARTIFACTS_DIR)) {
        return res.json({ artifacts: [] });
      }
      const files = fs
        .readdirSync(ARTIFACTS_DIR)
        .filter((f) => f.endsWith('.md'))
        .sort();
      const artifacts = files.map((filename) => {
        const fullPath = path.resolve(ARTIFACTS_DIR, path.basename(filename));
        const stats = fs.statSync(fullPath);
        const content = fs.readFileSync(fullPath, 'utf-8');
        const firstHeading = content
          .split('\n')
          .find((line) => line.startsWith('# '))
          ?.replace(/^#\s+/, '')
          .trim();
        return {
          filename,
          title: firstHeading || filename.replace(/\.md$/, '').replace(/_/g, ' '),
          sizeBytes: stats.size,
          lastModifiedUtc: stats.mtime.toISOString(),
          content,
        };
      });
      res.json({ artifacts });
    } catch (err) {
      console.error('GET /api/artifacts error:', err);
      res.status(500).json({ error: 'Failed to read /artifacts/ directory.' });
    }
  });

  app.get('/api/artifacts/:filename', (req, res) => {
    const safeName = path.basename(req.params.filename);
    if (!safeName.endsWith('.md')) {
      return res.status(400).json({ error: 'Only .md artifact downloads are allowed.' });
    }
    const fullPath = path.resolve(ARTIFACTS_DIR, safeName);
    if (!fullPath.startsWith(ARTIFACTS_DIR + path.sep) || !fs.existsSync(fullPath)) {
      return res.status(404).json({ error: 'Artifact not found.' });
    }
    return res.download(fullPath, safeName);
  });

  // Mount Vite middlewares in dev, serve dist in production
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Private 5G PMO Dashboard & Data Layer listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
