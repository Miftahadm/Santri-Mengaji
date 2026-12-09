import { AppDatabase, ScheduleItem, ScheduleType } from '../types';
import {
  CURRENT_APP_VERSION,
  CURRENT_SCHEMA_VERSION,
  createInitialDatabase,
} from '../data/defaultData';
import { normalizeQoriId } from '../data/qoriData';

const LS_KEY = 'santri_ngaji_db_v1';
const LEGACY_LS_KEYS = [
  'santri_ngaji_db_v1',
  'adm_guru_trubus_iman_db_v2',
  'adm_guru_trubus_iman_db_v1',
  'adm_guru_trubus_iman_db',
];
const IDB_NAME = 'SantriNgajiDB';
const LEGACY_IDB_NAME = 'AdmGuruTrubusImanDB';
const IDB_STORE = 'app_state';
const IDB_RECORD_KEY = 'primary_database';

function openIDB(dbName = IDB_NAME): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const request = indexedDB.open(dbName, 2);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function resolveStorageKeys(scopeKey?: string) {
  if (!scopeKey) {
    return {
      lsKey: LS_KEY,
      idbKey: IDB_RECORD_KEY,
    };
  }
  const safeScope = scopeKey.replace(/[^a-zA-Z0-9_-]/g, '_');
  return {
    lsKey: `${LS_KEY}_uid_${safeScope}`,
    idbKey: `${IDB_RECORD_KEY}_uid_${safeScope}`,
  };
}

async function readFromIDB(idbKey = IDB_RECORD_KEY, dbName = IDB_NAME): Promise<Partial<AppDatabase> | null> {
  const db = await openIDB(dbName);
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        resolve(null);
        return;
      }
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(idbKey);
      req.onsuccess = () => resolve((req.result as Partial<AppDatabase>) || null);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeToIDB(data: AppDatabase, idbKey = IDB_RECORD_KEY): Promise<void> {
  const db = await openIDB(IDB_NAME);
  if (!db) return;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(data, idbKey);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

function readFromAnyLocalStorageKey(scopeKey?: string): Partial<AppDatabase> | null {
  try {
    if (scopeKey) {
      const safeScope = scopeKey.replace(/[^a-zA-Z0-9_-]/g, '_');
      for (const prefix of LEGACY_LS_KEYS) {
        const raw = localStorage.getItem(`${prefix}_uid_${safeScope}`);
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<AppDatabase>;
          if (parsed && typeof parsed === 'object' && parsed.profile) {
            return parsed;
          }
        }
      }
      return null;
    }

    for (const key of LEGACY_LS_KEYS) {
      const lsRaw = localStorage.getItem(key);
      if (lsRaw) {
        const parsed = JSON.parse(lsRaw) as Partial<AppDatabase>;
        if (parsed && typeof parsed === 'object' && parsed.profile) {
          return parsed;
        }
      }
    }
  } catch {
    // Ignore storage read error
  }
  return null;
}

export async function readRawDatabaseForScope(scopeKey?: string): Promise<Partial<AppDatabase> | null> {
  const { idbKey } = resolveStorageKeys(scopeKey);
  const legacyIdbKey = scopeKey
    ? `primary_database_uid_${scopeKey.replace(/[^a-zA-Z0-9_-]/g, '_')}`
    : 'primary_database';

  const idbRaw = (await readFromIDB(idbKey, IDB_NAME)) || (await readFromIDB(legacyIdbKey, LEGACY_IDB_NAME));
  const lsRaw = readFromAnyLocalStorageKey(scopeKey);

  if (!idbRaw && !lsRaw) return null;
  if (idbRaw && lsRaw) {
    return {
      ...lsRaw,
      ...idbRaw,
      profile: {
        ...lsRaw.profile!,
        ...idbRaw.profile!,
        photoDataUrl: idbRaw.profile?.photoDataUrl || lsRaw.profile?.photoDataUrl || null,
      },
      branding: {
        ...lsRaw.branding!,
        ...idbRaw.branding!,
        logoDataUrl: idbRaw.branding?.logoDataUrl || lsRaw.branding?.logoDataUrl || null,
      },
    };
  }
  return idbRaw || lsRaw;
}

function normalizeScheduleType(rawType: string | undefined): ScheduleType {
  if (rawType === 'murajaah' || rawType === 'istirahat' || rawType === 'pulang' || rawType === 'mengaji') {
    return rawType;
  }
  return 'mengaji';
}

function normalizeSchedules(rawSchedules: unknown): ScheduleItem[] {
  if (!Array.isArray(rawSchedules)) return [];
  return rawSchedules
    .filter((item): item is ScheduleItem & { type?: string } => Boolean(item && typeof item === 'object'))
    .map((item) => ({
      id: item.id,
      dayOfWeek: item.dayOfWeek,
      type: normalizeScheduleType(item.type),
      startTime: item.startTime,
      endTime: item.endTime,
      classId: item.classId,
      className: item.className,
      subject: item.subject,
      alarmLeadMinutes: item.alarmLeadMinutes ?? 5,
      active: item.active ?? true,
      notes: item.notes,
    }));
}

export function normalizeAndReconcileDatabase(raw: Partial<AppDatabase>): {
  database: AppDatabase;
  upgradedFrom: string | null;
} {
  const defaults = createInitialDatabase();
  const previousVersion = raw.installedAppVersion || null;
  const upgradedFrom =
    previousVersion && previousVersion !== CURRENT_APP_VERSION ? previousVersion : null;

  const rawProfile = { ...defaults.profile, ...(raw.profile || {}) };
  if (
    !rawProfile.schoolName ||
    rawProfile.schoolName === 'Sekolah Terpadu Pesantren Trubus Iman'
  ) {
    rawProfile.schoolName = defaults.profile.schoolName;
  }
  if (!rawProfile.fullName || rawProfile.fullName === 'Miftahur Rosyidin, S.Sy, S.H.I') {
    rawProfile.fullName = defaults.profile.fullName;
  }
  if (!rawProfile.nickName || rawProfile.nickName === 'Ustadz Miftah') {
    rawProfile.nickName = defaults.profile.nickName;
  }
  if (
    rawProfile.theme !== 'default' &&
    rawProfile.theme !== 'biru' &&
    rawProfile.theme !== 'ungu' &&
    rawProfile.theme !== 'naruto'
  ) {
    rawProfile.theme = 'default';
  }
  rawProfile.qoriId = normalizeQoriId(rawProfile.qoriId);

  const rawBranding = { ...defaults.branding, ...(raw.branding || {}) };
  if (rawBranding.foundationName === 'YAYASAN SOSIAL DAN PENDIDIKAN ISLAM TRUBUS IMAN') {
    rawBranding.foundationName = defaults.branding.foundationName;
  }
  if (rawBranding.institutionName === 'SEKOLAH TERPADU PONDOK PESANTREN TRUBUS IMAN') {
    rawBranding.institutionName = defaults.branding.institutionName;
  }
  if (rawBranding.address === 'Jl. Padang Pangrapat, Kec. Tanah Grogot, Kab. Paser, Kalimantan Timur') {
    rawBranding.address = defaults.branding.address;
  }
  if (rawBranding.contactInfo === 'Telp. (0543) 21000 · Website: trubusiman.ponpes.id · Email: admin@trubusiman.ponpes.id') {
    rawBranding.contactInfo = defaults.branding.contactInfo;
  }
  if (rawBranding.principalName === 'KH. Pimpinan Pesantren Trubus Iman') {
    rawBranding.principalName = defaults.branding.principalName;
  }
  if (rawBranding.principalTitle === 'Pimpinan / Kepala Sekolah Terpadu') {
    rawBranding.principalTitle = defaults.branding.principalTitle;
  }
  if (rawBranding.city === 'Tanah Grogot') {
    rawBranding.city = defaults.branding.city;
  }

  const database: AppDatabase = {
    schemaVersion: CURRENT_SCHEMA_VERSION,
    installedAppVersion: CURRENT_APP_VERSION,
    lastBackupAt: raw.lastBackupAt ?? null,
    profile: rawProfile,
    classes: Array.isArray(raw.classes) ? raw.classes : defaults.classes,
    students: Array.isArray(raw.students) ? raw.students : defaults.students,
    schedules: Array.isArray(raw.schedules) ? normalizeSchedules(raw.schedules) : defaults.schedules,
    hafalanRecords:
      Array.isArray(raw.hafalanRecords) && raw.hafalanRecords.length > 0
        ? raw.hafalanRecords.map((rec) =>
            rec.musyrifName === 'Miftahur Rosyidin, S.Sy, S.H.I'
              ? { ...rec, musyrifName: 'Nama Anda' }
              : rec
          )
        : defaults.hafalanRecords,
    quranBookmark:
      raw.quranBookmark && typeof raw.quranBookmark === 'object'
        ? raw.quranBookmark
        : defaults.quranBookmark,
    quranBookmarks:
      Array.isArray(raw.quranBookmarks) && raw.quranBookmarks.length > 0
        ? raw.quranBookmarks
        : defaults.quranBookmarks,
    branding: {
      ...rawBranding,
      appName:
        !raw.branding?.appName || raw.branding.appName === 'Adm Guru Pesantren Trubus Iman'
          ? 'Santri Ngaji'
          : raw.branding.appName,
    },
  };

  return { database, upgradedFrom };
}

export async function loadDatabase(scopeKey?: string): Promise<{
  database: AppDatabase;
  upgradedFrom: string | null;
}> {
  const raw = await readRawDatabaseForScope(scopeKey);

  if (!raw || typeof raw !== 'object' || !raw.profile) {
    const initial = createInitialDatabase();
    await saveDatabase(initial, scopeKey);
    return { database: initial, upgradedFrom: null };
  }

  const normalized = normalizeAndReconcileDatabase(raw);
  await saveDatabase(normalized.database, scopeKey);
  return normalized;
}

export async function saveDatabase(data: AppDatabase, scopeKey?: string): Promise<void> {
  const { lsKey, idbKey } = resolveStorageKeys(scopeKey);
  await writeToIDB(data, idbKey);
  try {
    localStorage.setItem(lsKey, JSON.stringify(data));
  } catch {
    try {
      const lightCopy: AppDatabase = {
        ...data,
        profile: {
          ...data.profile,
          photoDataUrl: null,
        },
        branding: {
          ...data.branding,
          logoDataUrl: null,
        },
      };
      localStorage.setItem(lsKey, JSON.stringify(lightCopy));
    } catch {
      // IndexedDB already holds the full authoritative copy
    }
  }
}

export function downloadBackupFile(data: AppDatabase): string {
  const now = new Date();
  const stamp = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(
    2,
    '0'
  )}`;
  const payload = {
    app: 'Santri Ngaji',
    exportedAt: now.toISOString(),
    appVersion: data.installedAppVersion,
    data,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const filename = `cadangan_santri_ngaji_${stamp}.santringaji.json`;
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return filename;
}

export async function parseBackupFile(file: File): Promise<AppDatabase> {
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('File cadangan rusak atau bukan format JSON yang valid.');
  }

  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Struktur file cadangan tidak dikenali.');
  }

  const candidate =
    'data' in parsed && parsed.data && typeof parsed.data === 'object'
      ? (parsed.data as Partial<AppDatabase>)
      : (parsed as Partial<AppDatabase>);

  if (!candidate.profile || !Array.isArray(candidate.classes)) {
    throw new Error('File bukan cadangan resmi Santri Ngaji.');
  }

  return normalizeAndReconcileDatabase(candidate).database;
}

export function applyBrandingToDocument(branding: AppDatabase['branding']): void {
  if (typeof document === 'undefined') return;

  if (branding.appName) {
    document.title = branding.appName;
  }

  const iconHref = branding.logoDataUrl || '/logo-masjid-aqsha.jpg';
  let favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  if (!favicon) {
    favicon = document.createElement('link');
    favicon.rel = 'icon';
    document.head.appendChild(favicon);
  }
  favicon.href = iconHref;
}
