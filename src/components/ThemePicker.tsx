import React from 'react';
import { Check, Flame, Palette } from 'lucide-react';
import { AppTheme } from '../types';
import { normalizeAppTheme, THEME_OPTIONS } from '../utils/theme';

interface ThemePickerProps {
  currentTheme?: AppTheme;
  onSelectTheme: (theme: AppTheme) => void;
  variant?: 'compact' | 'cards';
}

export const ThemePicker: React.FC<ThemePickerProps> = ({
  currentTheme,
  onSelectTheme,
  variant = 'compact',
}) => {
  const activeId = normalizeAppTheme(currentTheme);

  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {THEME_OPTIONS.map((theme) => {
          const active = activeId === theme.id;
          return (
            <button
              key={theme.id}
              type="button"
              onClick={() => onSelectTheme(theme.id)}
              aria-pressed={active}
              className={`min-h-[76px] p-3.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${
                active
                  ? 'border-emerald-700 bg-emerald-50/70 ring-2 ring-emerald-600/25 shadow-xs'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className="relative w-11 h-11 rounded-xl shrink-0 flex items-center justify-center shadow-xs overflow-hidden"
                  style={{
                    background: `linear-gradient(135deg, ${theme.previewFrom}, ${theme.previewTo})`,
                  }}
                >
                  {theme.isAnimated ? (
                    <Flame className="w-5 h-5 text-amber-200 naruto-aura-pulse" />
                  ) : (
                    <Palette className="w-5 h-5 text-white/90" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 truncate">{theme.label}</p>
                  <p className="text-xs text-slate-500 mt-0.5 leading-snug">{theme.desc}</p>
                </div>
              </div>
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 border ${
                  active
                    ? 'bg-emerald-800 border-emerald-800 text-white'
                    : 'border-slate-300 bg-white text-transparent'
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Pilih tema tampilan"
      className="grid grid-cols-4 gap-1.5"
    >
      {THEME_OPTIONS.map((theme) => {
        const active = activeId === theme.id;
        return (
          <button
            key={theme.id}
            type="button"
            onClick={() => onSelectTheme(theme.id)}
            aria-pressed={active}
            title={theme.label}
            className={`min-h-[38px] px-2 py-1.5 rounded-xl border text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap shrink-0 ${
              active
                ? 'border-emerald-700 bg-emerald-800 text-white shadow-xs'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <span
              className={`w-3 h-3 rounded-full shrink-0 border border-white/60 ${
                theme.isAnimated ? 'naruto-aura-pulse' : ''
              }`}
              style={{
                background: `linear-gradient(135deg, ${theme.previewFrom}, ${theme.previewTo})`,
              }}
            />
            <span className="truncate">{theme.shortLabel}</span>
          </button>
        );
      })}
    </div>
  );
};
