import { AppTheme } from '../types';

export interface ThemeOption {
  id: AppTheme;
  label: string;
  shortLabel: string;
  desc: string;
  swatchColor: string;
  previewFrom: string;
  previewTo: string;
  themeColorMeta: string;
  isAnimated?: boolean;
}

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'default',
    label: 'Default (Hijau)',
    shortLabel: 'Hijau',
    desc: 'Hijau zamrud klasik yang teduh untuk membaca mushaf',
    swatchColor: '#065F46',
    previewFrom: '#064E3B',
    previewTo: '#047857',
    themeColorMeta: '#065F46',
  },
  {
    id: 'biru',
    label: 'Biru',
    shortLabel: 'Biru',
    desc: 'Biru samudra sejuk dengan kontras bersih & fokus',
    swatchColor: '#1D4ED8',
    previewFrom: '#1E3A8A',
    previewTo: '#2563EB',
    themeColorMeta: '#1E40AF',
  },
  {
    id: 'ungu',
    label: 'Ungu',
    shortLabel: 'Ungu',
    desc: 'Ungu royal elegan dengan aksen lembut',
    swatchColor: '#6D28D9',
    previewFrom: '#4C1D95',
    previewTo: '#7C3AED',
    themeColorMeta: '#5B21B6',
  },
  {
    id: 'naruto',
    label: 'Animasi Naruto',
    shortLabel: 'Naruto',
    desc: 'Oranye Konoha dengan animasi pusaran chakra & shuriken',
    swatchColor: '#EA580C',
    previewFrom: '#9A3412',
    previewTo: '#EA580C',
    themeColorMeta: '#C2410C',
    isAnimated: true,
  },
];

const THEME_STORAGE_KEY = 'santri_ngaji_theme_v1';

export function normalizeAppTheme(value: unknown): AppTheme {
  if (value === 'biru' || value === 'ungu' || value === 'naruto' || value === 'default') {
    return value;
  }
  return 'default';
}

export function getStoredAppTheme(): AppTheme {
  if (typeof window === 'undefined') return 'default';
  try {
    return normalizeAppTheme(localStorage.getItem(THEME_STORAGE_KEY));
  } catch {
    return 'default';
  }
}

export function applyThemeToDocument(theme?: AppTheme): AppTheme {
  const normalized = normalizeAppTheme(theme);
  if (typeof document === 'undefined') return normalized;

  document.documentElement.setAttribute('data-theme', normalized);

  const metaOption = THEME_OPTIONS.find((t) => t.id === normalized) || THEME_OPTIONS[0];
  let themeMeta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (!themeMeta) {
    themeMeta = document.createElement('meta');
    themeMeta.name = 'theme-color';
    document.head.appendChild(themeMeta);
  }
  themeMeta.content = metaOption.themeColorMeta;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, normalized);
  } catch {
    // ignore storage errors
  }

  return normalized;
}
