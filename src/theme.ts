export type ThemeId = 'noc-dark' | 'boardroom-light' | 'industrial-hybrid';

export interface ThemeMeta {
  id: ThemeId;
  shortLabel: string;
  label: string;
  description: string;
  swatchPrimary: string;
  swatchBg: string;
  isDark: boolean;
}

export interface ChartPalette {
  grid: string;
  tick: string;
  legend: string;
  tooltipBg: string;
  tooltipText: string;
  primary: string;
  primaryFill: string;
  secondary: string;
  mutedLine: string;
  dashedLine: string;
  ragGreen: string;
  ragAmber: string;
  ragRed: string;
}

export const THEME_STORAGE_KEY = 'pmo-dashboard-theme';

export const THEMES: ThemeMeta[] = [
  {
    id: 'noc-dark',
    shortLabel: 'NOC Dark',
    label: 'Option 1: Executive NOC Dark',
    description: 'High-contrast control-room palette for live Telecom & AIOps',
    swatchPrimary: '#06B6D4',
    swatchBg: '#0B1120',
    isDark: true,
  },
  {
    id: 'boardroom-light',
    shortLabel: 'Light',
    label: 'Option 2: Boardroom Light',
    description: 'Crisp executive theme for SteerCo reports & PDF exports',
    swatchPrimary: '#1E3A8A',
    swatchBg: '#F4F6F9',
    isDark: false,
  },
  {
    id: 'industrial-hybrid',
    shortLabel: 'Hybrid',
    label: 'Option 3: Industrial Hybrid',
    description: 'Smart Mine dark-slate & safety amber signature palette',
    swatchPrimary: '#3B82F6',
    swatchBg: '#111315',
    isDark: true,
  },
];

export const CHART_PALETTES: Record<ThemeId, ChartPalette> = {
  'noc-dark': {
    grid: '#243247',
    tick: '#94A3B8',
    legend: '#CBD5E1',
    tooltipBg: '#070B14',
    tooltipText: '#F8FAFC',
    primary: '#06B6D4',
    primaryFill: 'rgba(6, 182, 212, 0.14)',
    secondary: '#6366F1',
    mutedLine: '#64748B',
    dashedLine: '#94A3B8',
    ragGreen: '#10B981',
    ragAmber: '#F59E0B',
    ragRed: '#F43F5E',
  },
  'boardroom-light': {
    grid: '#E2E8F0',
    tick: '#64748B',
    legend: '#334155',
    tooltipBg: '#0F172A',
    tooltipText: '#F8FAFC',
    primary: '#1E3A8A',
    primaryFill: 'rgba(30, 58, 138, 0.09)',
    secondary: '#0D9488',
    mutedLine: '#94A3B8',
    dashedLine: '#64748B',
    ragGreen: '#059669',
    ragAmber: '#D97706',
    ragRed: '#DC2626',
  },
  'industrial-hybrid': {
    grid: '#2C3138',
    tick: '#9CA3AF',
    legend: '#D1D5DB',
    tooltipBg: '#0C0E10',
    tooltipText: '#F3F4F6',
    primary: '#3B82F6',
    primaryFill: 'rgba(59, 130, 246, 0.15)',
    secondary: '#F59E0B',
    mutedLine: '#6B7280',
    dashedLine: '#9CA3AF',
    ragGreen: '#22C55E',
    ragAmber: '#EAB308',
    ragRed: '#EF4444',
  },
};

export function loadSavedTheme(): ThemeId {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'noc-dark' || saved === 'boardroom-light' || saved === 'industrial-hybrid') {
      return saved;
    }
  } catch {
    // ignore storage failures
  }
  return 'boardroom-light';
}

export function applyThemeToDom(theme: ThemeId) {
  const meta = THEMES.find((t) => t.id === theme) || THEMES[1];
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  if (meta.isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // ignore storage failures
  }
}
