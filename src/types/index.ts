/**
 * Core Domain Types for Santri Ngaji PWA (Offline-First)
 * Fokus: Al-Qur'an Naskh Utsmani, Jadwal Mengaji & Alarm Suara,
 * Data Capaian Hafalan, Data Santri Halaqah, serta Ekspor PDF & Excel Resmi.
 */

export type Gender = 'L' | 'P';

export type DayOfWeek = 1 | 2 | 3 | 4 | 5 | 6 | 7; // 1 = Senin ... 7 = Ahad

export type NavTab =
  | 'dashboard'
  | 'quran'
  | 'hafalan'
  | 'schedule'
  | 'students'
  | 'reports'
  | 'backup'
  | 'more';

export type AppTheme = 'default' | 'biru' | 'ungu' | 'naruto';

export type QoriId =
  | 'sudais'
  | 'alafasy'
  | 'maher'
  | 'dosari'
  | 'ghamdi'
  | 'abdulbasit'
  | 'husary'
  | 'minshawi';

export interface TeacherProfile {
  fullName: string;
  nickName: string; // Dipakai pada sapaan beranda & alarm suara TTS
  gender: Gender;
  nipNiy: string;
  schoolName: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  photoDataUrl?: string | null;
  onboardingCompleted: boolean;
  alarmSoundEnabled: boolean;
  alarmVolume: number; // 0 to 1
  voiceRate: number; // 0.7 to 1.3
  notificationPermission: 'default' | 'granted' | 'denied';
  theme?: AppTheme;
  qoriId?: QoriId;
}

export interface ClassRoom {
  id: string;
  level: string; // e.g., "Halaqah 7", "Kelas 7"
  rombel: string; // e.g., "A", "B", or ""
  name: string; // e.g., "Kelas 7A"
  subjects: string[]; // Bidang mengaji / tahfidz di kelas/halaqah ini
}

export interface Student {
  id: string;
  classId: string;
  nis: string;
  name: string;
  gender: Gender;
}

export type ScheduleType = 'mengaji' | 'murajaah' | 'istirahat' | 'pulang';

export interface ScheduleItem {
  id: string;
  dayOfWeek: DayOfWeek;
  type: ScheduleType;
  startTime: string; // "HH:mm"
  endTime: string; // "HH:mm"
  classId?: string;
  className?: string;
  subject?: string;
  alarmLeadMinutes: 0 | 5 | 10 | 15;
  active: boolean;
  notes?: string;
}

/**
 * Identitas Kop Surat resmi & logo lembaga untuk header ekspor PDF & Excel.
 */
export interface AdminBranding {
  appName: string;
  logoDataUrl: string | null;
  foundationName: string; // Kop Surat baris 1
  institutionName: string; // Kop Surat baris 2
  institutionSubtitle: string; // Kop Surat baris 3
  address: string;
  contactInfo: string;
  principalName: string;
  principalTitle: string;
  principalNip: string;
  city: string;
  updatedAt: string;
}

export type HafalanType = 'ziyadah' | 'murajaah' | 'tasmi' | 'tilawah';
export type HafalanPredikat =
  | 'Mumtaz (A)'
  | 'Jayyid Jiddan (B+)'
  | 'Jayyid (B)'
  | 'Maqbul (C)'
  | 'Perlu Mengulang';

export interface HafalanRecord {
  id: string;
  date: string; // "YYYY-MM-DD"
  studentId: string;
  studentName: string;
  classId: string;
  className: string;
  type: HafalanType;
  juz: number; // 1 - 30
  surahNumber: number; // 1 - 114
  surahName: string;
  ayahStart: number;
  ayahEnd: number;
  pageCount: number;
  tajwidScore: number; // 0 - 100
  kelancaranScore: number; // 0 - 100
  fashahahScore: number; // 0 - 100
  finalScore: number; // 0 - 100
  predikat: HafalanPredikat;
  musyrifName: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuranBookmark {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  juz: number;
  note?: string;
  updatedAt: string;
}

export interface AppDatabase {
  schemaVersion: number;
  installedAppVersion: string;
  lastBackupAt: string | null;
  profile: TeacherProfile;
  classes: ClassRoom[];
  students: Student[];
  schedules: ScheduleItem[];
  hafalanRecords: HafalanRecord[];
  quranBookmark: QuranBookmark | null;
  quranBookmarks: QuranBookmark[];
  branding: AdminBranding;
}

export type PaperSize = 'a4' | 'f4';
export type PageOrientation = 'portrait' | 'landscape';

export interface ExportOptions {
  paperSize: PaperSize;
  orientation: PageOrientation;
  includeSignature?: boolean;
}
