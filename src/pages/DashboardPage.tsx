import React from 'react';
import {
  Award,
  BookOpen,
  Bookmark,
  ChevronRight,
  Clock,
  Cloud,
  CloudOff,
  FileSpreadsheet,
  HardDrive,
  LogIn,
  LogOut,
  RefreshCw,
  Users,
  Volume2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { AppDatabase, AppTheme, NavTab, ScheduleItem } from '../types';
import { CloudSyncState } from '../utils/cloudSync';
import { DAY_NAMES, getTodayDayOfWeek } from '../data/defaultData';
import { formatIndonesianDate, formatTodayIndonesian } from '../utils/exportOfficial';
import { BrandLogo } from '../components/BrandLogo';
import { NarutoHeroOverlay } from '../components/NarutoThemeFX';
import { ThemePicker } from '../components/ThemePicker';

interface DashboardPageProps {
  db: AppDatabase;
  onNavigate: (tab: NavTab) => void;
  onTriggerAlarmPreview: (schedule: ScheduleItem) => void;
  onOpenProfile: () => void;
  onSelectTheme?: (theme: AppTheme) => void;
  authUser?: User | null;
  offlineGuestMode?: boolean;
  cloudSyncStatus?: CloudSyncState;
  cloudSyncError?: string | null;
  lastCloudSyncAt?: string | null;
  isNewAccountCreated?: boolean;
  onDismissNewAccount?: () => void;
  onSyncCloud?: () => void;
  onSwitchAccount?: () => void;
  onLoginGoogle?: () => void;
}

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 11) return 'Selamat pagi,';
  if (hour < 15) return 'Selamat siang,';
  if (hour < 18) return 'Selamat sore,';
  return 'Selamat malam,';
}

export const DashboardPage: React.FC<DashboardPageProps> = ({
  db,
  onNavigate,
  onTriggerAlarmPreview,
  onOpenProfile,
  onSelectTheme,
  authUser,
  offlineGuestMode,
  cloudSyncStatus = 'idle',
  cloudSyncError,
  lastCloudSyncAt,
  isNewAccountCreated,
  onDismissNewAccount,
  onSyncCloud,
  onSwitchAccount,
  onLoginGoogle,
}) => {
  const todayDow = getTodayDayOfWeek();
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  const todaySchedules = db.schedules
    .filter((s) => s.dayOfWeek === todayDow && s.active)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const nextSchedule =
    todaySchedules.find((s) => {
      const [h, m] = s.startTime.split(':').map(Number);
      return h * 60 + m >= nowMinutes;
    }) || todaySchedules[0];

  const mengajiTodayCount = todaySchedules.filter(
    (s) => s.type === 'mengaji' || s.type === 'murajaah'
  ).length;

  const hafalanList = db.hafalanRecords || [];
  const totalAyahs = hafalanList.reduce(
    (sum, r) => sum + Math.max(1, r.ayahEnd - r.ayahStart + 1),
    0
  );
  const uniqueJuzCount = new Set(hafalanList.map((r) => r.juz)).size;
  const recentHafalan = [...hafalanList]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 3);

  const backupSummary = db.lastBackupAt
    ? `Cadangan terakhir ${new Date(db.lastBackupAt).toLocaleDateString('id-ID')}`
    : 'Data tersimpan lokal · belum dicadangkan';

  const getScheduleTitle = (sch: ScheduleItem) => {
    if (sch.type === 'istirahat') return 'Waktu Istirahat & Dhuha';
    if (sch.type === 'pulang') return "Selesai Mengaji Al-Qur'an";
    const typeLabel = sch.type === 'murajaah' ? "Muraja'ah" : 'Mengaji';
    return `${sch.className || 'Halaqah'} · ${sch.subject || typeLabel}`;
  };

  return (
    <div className="space-y-6">
      {/* Hero Greeting Card */}
      <section className="rounded-3xl bg-hero-theme relative overflow-hidden text-white p-6 sm:p-7 shadow-sm">
        {db.profile.theme === 'naruto' && <NarutoHeroOverlay />}
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-start gap-4">
            {db.profile.photoDataUrl ? (
              <div className="flex flex-col items-center gap-2 shrink-0">
                <BrandLogo
                  logoDataUrl={db.branding.logoDataUrl}
                  size="md"
                  className="ring-2 ring-white/25 shadow-xs"
                />
                <img
                  src={db.profile.photoDataUrl}
                  alt={db.profile.fullName}
                  className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover ring-2 ring-white/30 shadow-sm bg-white"
                />
              </div>
            ) : (
              <BrandLogo
                logoDataUrl={db.branding.logoDataUrl}
                size="lg"
                className="ring-2 ring-white/20"
              />
            )}
            <div>
              <div className="flex items-center gap-2 text-xs text-emerald-200">
                <HardDrive className="w-3.5 h-3.5 shrink-0" />
                <span>{backupSummary}</span>
              </div>
              <p className="mt-2 text-sm text-emerald-100">{getTimeGreeting()}</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
                {db.profile.nickName || db.profile.fullName}
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-emerald-100/90">
                {db.profile.schoolName} · {DAY_NAMES[todayDow]}, {formatTodayIndonesian()}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onOpenProfile}
              className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0"
            >
              Edit Biodata
            </button>
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              Ekspor Resmi
            </button>
          </div>
        </div>

        {/* Next Mengaji Schedule Highlight */}
        {nextSchedule ? (
          <div className="relative z-10 mt-6 rounded-2xl bg-white text-slate-900 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div className="flex items-center gap-4 min-w-0">
              <div className="rounded-xl bg-emerald-50 border border-emerald-200/80 px-3.5 py-2.5 text-center shrink-0 min-w-[74px]">
                <p className="text-[10px] font-semibold text-emerald-800">Jadwal</p>
                <p className="font-mono text-lg font-bold text-emerald-950 tabular-nums leading-tight">
                  {nextSchedule.startTime}
                </p>
              </div>
              <div className="min-w-0">
                <p className="text-base font-bold text-slate-900 truncate">
                  {getScheduleTitle(nextSchedule)}
                </p>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                  {nextSchedule.startTime}–{nextSchedule.endTime} ·{' '}
                  {nextSchedule.alarmLeadMinutes === 0
                    ? 'Alarm tepat waktu'
                    : `Alarm ${nextSchedule.alarmLeadMinutes} menit sebelumnya`}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onTriggerAlarmPreview(nextSchedule)}
                className="min-h-[44px] px-3.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
              >
                <Volume2 className="w-4 h-4" />
                Uji Alarm Suara
              </button>
              <button
                type="button"
                onClick={() => onNavigate('schedule')}
                className="min-h-[44px] px-3 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
              >
                Semua Jadwal
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 mt-6 rounded-2xl bg-white/10 border border-white/15 p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <Clock className="w-5 h-5 text-emerald-200 shrink-0" />
              <p className="text-sm text-emerald-50">
                Belum ada jadwal mengaji aktif untuk hari {DAY_NAMES[todayDow]}.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="min-h-[42px] px-4 rounded-xl bg-white text-emerald-950 text-xs font-semibold whitespace-nowrap shrink-0"
            >
              Atur Jadwal
            </button>
          </div>
        )}
      </section>

      {/* Theme Picker Bar */}
      {onSelectTheme && (
        <section className="rounded-2xl bg-white border border-slate-200/90 p-3.5 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs sm:text-sm font-bold text-slate-900">Tema Tampilan Aplikasi</p>
            <p className="text-xs text-slate-500">
              Pilih Hijau (Default), Biru, Ungu, atau Animasi Naruto
            </p>
          </div>
          <div className="w-full sm:w-auto sm:min-w-[300px]">
            <ThemePicker
              currentTheme={db.profile.theme}
              onSelectTheme={onSelectTheme}
              variant="compact"
            />
          </div>
        </section>
      )}

      {/* Google Cloud Sync Bar */}
      {authUser ? (
        <section className="rounded-2xl bg-white border border-emerald-200/90 p-4 sm:p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              {authUser.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={authUser.displayName || authUser.email || 'Akun'}
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-emerald-300 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-emerald-800 text-white font-bold text-sm flex items-center justify-center shrink-0">
                  {(authUser.displayName || authUser.email || 'S')[0].toUpperCase()}
                </div>
              )}
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900 truncate">
                  {authUser.email} ·{' '}
                  <span className="font-medium text-emerald-800">
                    {cloudSyncStatus === 'syncing'
                      ? 'Menyinkronkan Cloud...'
                      : cloudSyncStatus === 'offline'
                        ? 'Offline (Disimpan Lokal)'
                        : cloudSyncStatus === 'error'
                          ? 'Perlu Sinkron Ulang'
                          : 'Cloud Tersinkron'}
                  </span>
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Capaian hafalan &amp; penanda mushaf tersinkron otomatis lintas perangkat.
                  {lastCloudSyncAt && (
                    <span className="text-slate-400 tabular-nums">
                      {' · '}
                      {new Date(lastCloudSyncAt).toLocaleTimeString('id-ID')}
                    </span>
                  )}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {onSyncCloud && (
                <button
                  type="button"
                  onClick={onSyncCloud}
                  disabled={cloudSyncStatus === 'syncing'}
                  className="min-h-[40px] px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`}
                  />
                  Sinkron Cloud
                </button>
              )}
              {onSwitchAccount && (
                <button
                  type="button"
                  onClick={onSwitchAccount}
                  className="min-h-[40px] px-3 rounded-xl border border-slate-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Ganti Akun
                </button>
              )}
            </div>
          </div>

          {isNewAccountCreated && (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 flex items-center justify-between gap-3 text-xs text-emerald-950">
              <span>
                Selamat datang! Ruang data Santri Ngaji Anda siap digunakan dan otomatis tersinkron
                dengan akun Google ini.
              </span>
              {onDismissNewAccount && (
                <button
                  type="button"
                  onClick={onDismissNewAccount}
                  className="text-emerald-800 font-semibold hover:underline shrink-0"
                >
                  Tutup
                </button>
              )}
            </div>
          )}

          {cloudSyncError && (
            <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {cloudSyncError}
            </p>
          )}
        </section>
      ) : (
        offlineGuestMode &&
        onLoginGoogle && (
          <section className="rounded-2xl bg-amber-50/90 border border-amber-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-amber-950">
                  Mode Offline Perangkat (Belum Masuk Akun Google)
                </p>
                <p className="text-xs text-amber-900/80 mt-0.5">
                  Masuk dengan akun Google agar data hafalan &amp; penanda Al-Qur&apos;an tersimpan
                  di cloud lintas perangkat.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onLoginGoogle}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <LogIn className="w-4 h-4" />
              Masuk Akun Google
            </button>
          </section>
        )
      )}

      {/* Two-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Core 4 Feature Cards */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">
              Menu Utama Santri Ngaji · Sekolah/Bimbel Terpadu Anda
            </h2>
            <span className="text-xs font-medium text-emerald-800">Offline-First PWA</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('quran')}
              className="text-left rounded-2xl bg-hero-card-theme relative overflow-hidden text-white p-5 hover:shadow-md transition-all border border-emerald-700"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/20 text-amber-300 flex items-center justify-center">
                  <BookOpen className="w-5 h-5" />
                </div>
                <span className="font-arabic text-xl text-amber-300" dir="rtl" lang="ar">
                  القرآن الكريم
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-white">
                Al-Qur&apos;an Naskh Utsmani
              </h3>
              <p className="mt-1 text-xs text-emerald-100/90 leading-relaxed">
                Mushaf 114 Surah · Transliterasi Latin, Terjemahan Indonesia &amp; Mode Uji Hafalan
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('hafalan')}
              className="text-left rounded-2xl bg-white border border-slate-200/90 p-5 hover:border-emerald-400 hover:shadow-xs transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-emerald-800">Ziyadah &amp; Muraja&apos;ah</span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">Data Capaian Hafalan</h3>
              <p className="mt-1 text-xs text-slate-600 tabular-nums leading-relaxed">
                {hafalanList.length} setoran tercatat · {uniqueJuzCount} dari 30 Juz · Nilai Tajwid
                &amp; Kelancaran
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('schedule')}
              className="text-left rounded-2xl bg-white border border-slate-200/90 p-5 hover:border-emerald-400 hover:shadow-xs transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center">
                  <Volume2 className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-amber-800">Alarm Suara TTS</span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">Jadwal &amp; Alarm Suara</h3>
              <p className="mt-1 text-xs text-slate-600 tabular-nums leading-relaxed">
                {mengajiTodayCount} sesi mengaji hari ini · Pengingat suara Bahasa Indonesia otomatis
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="text-left rounded-2xl bg-white border border-slate-200/90 p-5 hover:border-emerald-400 hover:shadow-xs transition-all"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="w-11 h-11 rounded-xl bg-teal-50 text-teal-800 flex items-center justify-center">
                  <FileSpreadsheet className="w-5 h-5" />
                </div>
                <span className="text-xs font-medium text-teal-800">PDF &amp; Excel (.xlsx)</span>
              </div>
              <h3 className="mt-4 text-base font-bold text-slate-900">
                Ekspor PDF &amp; Excel Resmi
              </h3>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                Kop Surat Sekolah/Bimbel Terpadu · Laporan Capaian Hafalan, Jadwal Mengaji &amp;
                Data Santri
              </p>
            </button>
          </div>

          {/* Data Santri Halaqah Card */}
          <button
            type="button"
            onClick={() => onNavigate('students')}
            className="w-full text-left rounded-2xl bg-white border border-slate-200/90 p-4 sm:p-5 hover:border-emerald-400 transition-colors flex items-center justify-between gap-4"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-bold text-slate-900">
                  Data Santri Ngaji &amp; Halaqah
                </h3>
                <p className="text-xs text-slate-500 mt-0.5 tabular-nums truncate">
                  {db.students.length} santri terdaftar di {db.classes.length} halaqah/kelas · Impor
                  Excel &amp; ekspor resmi
                </p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 shrink-0" />
          </button>
        </div>

        {/* Right: Bookmark & Recent Hafalan Summary */}
        <div className="lg:col-span-4 space-y-5">
          {/* Last Read Bookmark Card */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                <Bookmark className="w-4 h-4 text-amber-500" />
                <span>Batas Bacaan Terakhir</span>
              </div>
              <span className="text-xs text-slate-400">Rasm Utsmani</span>
            </div>

            {db.quranBookmark ? (
              <div className="space-y-3">
                <div>
                  <p className="text-lg font-bold text-slate-900">
                    QS. {db.quranBookmark.surahName}
                  </p>
                  <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                    Ayat {db.quranBookmark.ayahNumber} · Juz {db.quranBookmark.juz}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('quran')}
                  className="w-full min-h-[44px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors"
                >
                  Lanjutkan Membaca Mushaf
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-xs text-slate-500">
                  Belum ada ayat yang ditandai. Tandai ayat terakhir Anda di Al-Qur&apos;an Naskh
                  Utsmani.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('quran')}
                  className="w-full min-h-[44px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors"
                >
                  Buka Al-Qur&apos;an Sekarang
                </button>
              </div>
            )}
          </div>

          {/* Hafalan Summary & Recent Logs */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">Ringkasan Hafalan</h3>
              <button
                type="button"
                onClick={() => onNavigate('hafalan')}
                className="text-xs font-semibold text-emerald-800 hover:underline whitespace-nowrap"
              >
                Lihat Semua
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                <p className="text-base font-bold font-mono text-slate-900 tabular-nums">
                  {hafalanList.length}
                </p>
                <p className="text-[11px] text-slate-500">Setoran</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                <p className="text-base font-bold font-mono text-emerald-800 tabular-nums">
                  {totalAyahs}
                </p>
                <p className="text-[11px] text-slate-500">Ayat</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-2.5 border border-slate-100">
                <p className="text-base font-bold font-mono text-amber-700 tabular-nums">
                  {uniqueJuzCount}
                </p>
                <p className="text-[11px] text-slate-500">Juz</p>
              </div>
            </div>

            {recentHafalan.length > 0 && (
              <div className="divide-y divide-slate-100">
                {recentHafalan.map((rec) => (
                  <div key={rec.id} className="py-2.5 first:pt-1 last:pb-0">
                    <p className="text-xs font-bold text-slate-900 truncate">{rec.studentName}</p>
                    <p className="text-[11px] text-emerald-800 mt-0.5">
                      QS. {rec.surahName} : {rec.ayahStart}–{rec.ayahEnd} · {rec.predikat}
                    </p>
                    <p className="text-[11px] text-slate-400 tabular-nums">
                      {formatIndonesianDate(rec.date)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
