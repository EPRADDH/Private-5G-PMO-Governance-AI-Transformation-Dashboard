import React from 'react';
import { THEMES, ThemeId } from '../theme';

interface ThemeSwitcherProps {
  theme: ThemeId;
  onChange: (theme: ThemeId) => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ theme, onChange }) => {
  return (
    <div
      role="group"
      aria-label="Color theme switcher"
      className="inline-flex items-center border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-0.5 shrink-0"
    >
      {THEMES.map((item) => {
        const active = item.id === theme;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            title={`${item.label} — ${item.description}`}
            aria-label={item.label}
            aria-pressed={active}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              active
                ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-subtle)]'
                : 'text-[var(--text-muted)] hover:text-[var(--text-primary)] border border-transparent'
            }`}
          >
            <span
              className="w-2 h-2 shrink-0 border border-black/15"
              style={{ backgroundColor: item.swatchPrimary }}
              aria-hidden="true"
            />
            <span>{item.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
};
