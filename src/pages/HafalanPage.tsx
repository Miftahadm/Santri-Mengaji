import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  FileSpreadsheet,
  FileText,
  Plus,
  Search,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  AppDatabase,
  HafalanPredikat,
  HafalanRecord,
  HafalanType,
} from '../types';
import { formatLocalDateISO } from '../data/defaultData';
import { SURAH_CATALOG } from '../data/quranUthmaniData';
import { exportHafalanOfficial, formatIndonesianDate } from '../utils/exportOfficial';
import { NarutoHeroOverlay } from '../components/NarutoThemeFX';

interface HafalanPageProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  initialSurahNumber?: number | null;
  initialAyahNumber?: number | null;
  onOpenSurahInQuran?: (surahNumber: number) => void;
}

const HAFALAN_TYPE_LABELS: Record<HafalanType, string> = {
  ziyadah: 'Ziyadah (Hafalan Baru)',
  murajaah: "Muraja'ah (Ulang Hafalan)",
  tasmi: "Tasmi' (Ujian 1 Juz/Surah)",
  tilawah: 'Tilawah / Tahsin Utsmani',
};

function computePredikat(score: number): HafalanPredikat {
  if (score >= 90) return 'Mumtaz (A)';
  if (score >= 82) return 'Jayyid Jiddan (B+)';
  if (score >= 75) return 'Jayyid (B)';
  if (score >= 65) return 'Maqbul (C)';
  return 'Perlu Mengulang';
}

export const HafalanPage: React.FC<HafalanPageProps> = ({
  db,
  onUpdateDb,
  initialSurahNumber,
  initialAyahNumber,
  onOpenSurahInQuran,
}) => {
  const todayISO = formatLocalDateISO();
  const records = db.hafalanRecords || [];

  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<'ALL' | HafalanType>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Form states for adding a new Hafalan achievement record
  const defaultClass = db.classes[0];
  const defaultStudent = db.students.find((s) => s.classId === defaultClass?.id) || db.students[0];
  const defaultSurah =
    SURAH_CATALOG.find((s) => s.number === (initialSurahNumber || 78)) || SURAH_CATALOG[77];

  const [formDate, setFormDate] = useState(todayISO);
  const [formClassId, setFormClassId] = useState(defaultClass?.id || '');
  const [formStudentId, setFormStudentId] = useState(defaultStudent?.id || '');
  const [formType, setFormType] = useState<HafalanType>('ziyadah');
  const [formSurahNumber, setFormSurahNumber] = useState<number>(defaultSurah.number);
  const [formAyahStart, setFormAyahStart] = useState<number>(1);
  const [formAyahEnd, setFormAyahEnd] = useState<number>(
    initialAyahNumber || Math.min(15, defaultSurah.ayahCount)
  );
  const [formPageCount, setFormPageCount] = useState<number>(1);
  const [formTajwid, setFormTajwid] = useState<number>(92);
  const [formKelancaran, setFormKelancaran] = useState<number>(90);
  const [formFashahah, setFormFashahah] = useState<number>(91);
  const [formNotes, setFormNotes] = useState<string>(
    'Makhraj huruf dan mad thabi\'i sesuai kaidah Rasm Utsmani, bacaan tartil dan lancar.'
  );
  const [feedback, setFeedback] = useState<string | null>(null);

  const selectedFormSurah = useMemo(
    () => SURAH_CATALOG.find((s) => s.number === formSurahNumber) || SURAH_CATALOG[0],
    [formSurahNumber]
  );

  const formClassStudents = useMemo(
    () =>
      db.students
        .filter((s) => !formClassId || s.classId === formClassId)
        .sort((a, b) => a.name.localeCompare(b.name)),
    [db.students, formClassId]
  );

  const computedFinalScore = useMemo(() => {
    return Math.round(((formTajwid + formKelancaran + formFashahah) / 3) * 10) / 10;
  }, [formTajwid, formKelancaran, formFashahah]);

  const computedPredikat = useMemo(
    () => computePredikat(computedFinalScore),
    [computedFinalScore]
  );

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records
      .filter((r) => {
        if (selectedClassId !== 'ALL' && r.classId !== selectedClassId) return false;
        if (selectedTypeFilter !== 'ALL' && r.type !== selectedTypeFilter) return false;
        if (!q) return true;
        return (
          r.studentName.toLowerCase().includes(q) ||
          r.surahName.toLowerCase().includes(q) ||
          r.notes.toLowerCase().includes(q) ||
          `juz ${r.juz}`.includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));
  }, [records, selectedClassId, selectedTypeFilter, searchQuery]);

  // Summary KPIs
  const stats = useMemo(() => {
    const uniqueJuz = new Set(records.map((r) => r.juz));
    const totalAyahs = records.reduce(
      (sum, r) => sum + Math.max(1, r.ayahEnd - r.ayahStart + 1),
      0
    );
    const avgScore =
      records.length > 0
        ? (records.reduce((s, r) => s + r.finalScore, 0) / records.length).toFixed(1)
        : '0.0';
    const mumtazCount = records.filter((r) => r.predikat === 'Mumtaz (A)').length;
    return {
      totalSetoran: records.length,
      juzCount: uniqueJuz.size,
      totalAyahs,
      avgScore,
      mumtazCount,
    };
  }, [records]);

  const handleAddRecord = (e: React.FormEvent) => {
    e.preventDefault();
    const stu =
      db.students.find((s) => s.id === formStudentId) || formClassStudents[0] || db.students[0];
    const cls = db.classes.find((c) => c.id === (stu?.classId || formClassId)) || db.classes[0];
    const nowIso = new Date().toISOString();

    const newRecord: HafalanRecord = {
      id: `haf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      date: formDate || todayISO,
      studentId: stu?.id || 'stu_default',
      studentName: stu?.name || 'Santri Ngaji',
      classId: cls?.id || 'cls_default',
      className: cls?.name || 'Kelas 7A',
      type: formType,
      juz: selectedFormSurah.juzStart,
      surahNumber: selectedFormSurah.number,
      surahName: selectedFormSurah.nameLatin,
      ayahStart: Math.max(1, formAyahStart),
      ayahEnd: Math.max(formAyahStart, Math.min(selectedFormSurah.ayahCount, formAyahEnd)),
      pageCount: Math.max(0.5, formPageCount),
      tajwidScore: formTajwid,
      kelancaranScore: formKelancaran,
      fashahahScore: formFashahah,
      finalScore: computedFinalScore,
      predikat: computedPredikat,
      musyrifName: db.profile.fullName,
      notes: formNotes.trim() || 'Setoran hafalan lancar sesuai kaidah tajwid.',
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    onUpdateDb((prev) => ({
      ...prev,
      hafalanRecords: [newRecord, ...(prev.hafalanRecords || [])],
      quranBookmark: {
        surahNumber: newRecord.surahNumber,
        surahName: newRecord.surahName,
        ayahNumber: newRecord.ayahEnd,
        juz: newRecord.juz,
        updatedAt: nowIso,
      },
    }));

    setFeedback(
      `Data capaian hafalan ${newRecord.studentName} (QS. ${newRecord.surahName} ayat ${newRecord.ayahStart}–${newRecord.ayahEnd}) berhasil disimpan.`
    );
    window.setTimeout(() => setFeedback(null), 4000);
  };

  const handleDeleteRecord = (id: string) => {
    onUpdateDb((prev) => ({
      ...prev,
      hafalanRecords: (prev.hafalanRecords || []).filter((r) => r.id !== id),
    }));
  };

  const handleExport = (format: 'pdf' | 'excel') => {
    const activeCls =
      selectedClassId === 'ALL'
        ? null
        : db.classes.find((c) => c.id === selectedClassId) || null;
    exportHafalanOfficial({
      format,
      branding: db.branding,
      profile: db.profile,
      classRoom: activeCls,
      records: filteredRecords,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl bg-hero-theme relative overflow-hidden text-white p-6 shadow-sm">
        {db.profile.theme === 'naruto' && <NarutoHeroOverlay />}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-emerald-200">
              <Award className="w-4 h-4 shrink-0" />
              <span>Buku Mutaba&apos;ah Tahfidz · Ziyadah, Muraja&apos;ah, Tasmi&apos; &amp; Tilawah</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Data Capaian Hafalan Al-Qur&apos;an
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl">
              Rekam setoran hafalan santri/murid Sekolah/Bimbel Terpadu lengkap dengan penilaian
              Tajwid, Kelancaran, Fashahah, predikat otomatis, serta ekspor buku laporan PDF &amp;
              Excel resmi.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleExport('pdf')}
              className="min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <FileText className="w-4 h-4" />
              Unduh PDF Resmi
            </button>
            <button
              type="button"
              onClick={() => handleExport('excel')}
              className="min-h-[44px] px-4 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 text-white text-xs font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Unduh Excel (.xlsx)
            </button>
          </div>
        </div>

        {/* 4-Column KPI Summary Strip */}
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
            <p className="text-xs text-emerald-200">Total Setoran Tercatat</p>
            <p className="text-2xl font-bold font-mono text-white tabular-nums mt-1">
              {stats.totalSetoran} Sesi
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
            <p className="text-xs text-emerald-200">Total Ayat Dihafal / Disetor</p>
            <p className="text-2xl font-bold font-mono text-amber-300 tabular-nums mt-1">
              {stats.totalAyahs} Ayat
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
            <p className="text-xs text-emerald-200">Cakupan Juz Al-Qur&apos;an</p>
            <p className="text-2xl font-bold font-mono text-white tabular-nums mt-1">
              {stats.juzCount} / 30 Juz
            </p>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3.5">
            <p className="text-xs text-emerald-200">Rata-rata Nilai Tahfidz</p>
            <p className="text-2xl font-bold font-mono text-emerald-200 tabular-nums mt-1">
              {stats.avgScore} ({stats.mumtazCount} Mumtaz)
            </p>
          </div>
        </div>
      </section>

      {feedback && (
        <div className="rounded-2xl bg-emerald-900 text-white px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{feedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-emerald-200 hover:text-white"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Input Form Capaian Hafalan */}
        <form
          onSubmit={handleAddRecord}
          className="lg:col-span-5 rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">
              Input Setoran &amp; Capaian Hafalan
            </h2>
            <span className="text-xs text-emerald-800 font-semibold">
              Juz {selectedFormSurah.juzStart}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Tanggal Setoran
              </label>
              <input
                type="date"
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Jenis Setoran
              </label>
              <select
                value={formType}
                onChange={(e) => setFormType(e.target.value as HafalanType)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-2.5 text-xs bg-white font-semibold"
              >
                <option value="ziyadah">Ziyadah (Hafalan Baru)</option>
                <option value="murajaah">Muraja&apos;ah (Ulang Hafalan)</option>
                <option value="tasmi">Tasmi&apos; (Ujian 1 Juz/Surah)</option>
                <option value="tilawah">Tilawah / Tahsin Utsmani</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Kelas / Rombel
              </label>
              <select
                value={formClassId}
                onChange={(e) => {
                  const cid = e.target.value;
                  setFormClassId(cid);
                  const firstStu = db.students.find((s) => s.classId === cid);
                  if (firstStu) setFormStudentId(firstStu.id);
                }}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs bg-white"
              >
                {db.classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Murid / Santri
              </label>
              <select
                value={formStudentId}
                onChange={(e) => setFormStudentId(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs bg-white font-semibold"
              >
                {formClassStudents.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.nis})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Surah Al-Qur&apos;an (1–114)
            </label>
            <select
              value={formSurahNumber}
              onChange={(e) => {
                const num = Number(e.target.value);
                setFormSurahNumber(num);
                const meta = SURAH_CATALOG.find((s) => s.number === num);
                if (meta) {
                  setFormAyahStart(1);
                  setFormAyahEnd(meta.ayahCount);
                }
              }}
              className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs bg-white font-semibold"
            >
              {SURAH_CATALOG.map((s) => (
                <option key={s.number} value={s.number}>
                  {s.number}. QS. {s.nameLatin} ({s.nameArabic}) — {s.ayahCount} Ayat · Juz{' '}
                  {s.juzStart}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Dari Ayat
              </label>
              <input
                type="number"
                min={1}
                max={selectedFormSurah.ayahCount}
                value={formAyahStart}
                onChange={(e) => setFormAyahStart(Number(e.target.value) || 1)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Sampai Ayat
              </label>
              <input
                type="number"
                min={formAyahStart}
                max={selectedFormSurah.ayahCount}
                value={formAyahEnd}
                onChange={(e) => setFormAyahEnd(Number(e.target.value) || formAyahStart)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Jml Halaman
              </label>
              <input
                type="number"
                step="0.5"
                min={0.5}
                max={20}
                value={formPageCount}
                onChange={(e) => setFormPageCount(Number(e.target.value) || 1)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs font-mono tabular-nums"
              />
            </div>
          </div>

          {/* Penilaian Tajwid, Kelancaran, Fashahah */}
          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800">
                Penilaian Kualitas Bacaan (0–100)
              </span>
              <span className="text-xs font-bold text-emerald-900 font-mono tabular-nums">
                Rata-rata: {computedFinalScore} · {computedPredikat}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Tajwid &amp; Makhraj
                </label>
                <input
                  type="number"
                  min={50}
                  max={100}
                  value={formTajwid}
                  onChange={(e) => setFormTajwid(Number(e.target.value) || 80)}
                  className="w-full min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Kelancaran Hifdz
                </label>
                <input
                  type="number"
                  min={50}
                  max={100}
                  value={formKelancaran}
                  onChange={(e) => setFormKelancaran(Number(e.target.value) || 80)}
                  className="w-full min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-mono font-bold tabular-nums"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                  Fashahah &amp; Tartil
                </label>
                <input
                  type="number"
                  min={50}
                  max={100}
                  value={formFashahah}
                  onChange={(e) => setFormFashahah(Number(e.target.value) || 80)}
                  className="w-full min-h-[38px] rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-mono font-bold tabular-nums"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Catatan Evaluasi Musyrif / Guru Tahfidz
            </label>
            <textarea
              rows={2}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Catatan makhraj, hukum tajwid, atau target setoran berikutnya..."
              className="w-full rounded-xl border border-slate-200 p-3 text-xs"
            />
          </div>

          <button
            type="submit"
            className="w-full min-h-[46px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Simpan Capaian Hafalan
          </button>
        </form>

        {/* Right: Juz 1-30 Progress Tracker & Hafalan Log Table */}
        <div className="lg:col-span-7 space-y-5">
          {/* Peta Capaian 30 Juz Al-Qur'an */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Peta Capaian 30 Juz Al-Qur&apos;an
                </h2>
                <p className="text-xs text-slate-500">
                  Status Juz yang sudah memiliki riwayat setoran hafalan / muraja&apos;ah
                </p>
              </div>
              <span className="text-xs font-semibold text-emerald-800 tabular-nums">
                {stats.juzCount} dari 30 Juz Tercatat
              </span>
            </div>

            <div className="grid grid-cols-6 sm:grid-cols-10 gap-1.5">
              {Array.from({ length: 30 }, (_, idx) => idx + 1).map((juzNum) => {
                const juzRecords = records.filter((r) => r.juz === juzNum);
                const hasRecord = juzRecords.length > 0;
                return (
                  <button
                    key={juzNum}
                    type="button"
                    onClick={() => setSearchQuery(hasRecord ? `juz ${juzNum}` : '')}
                    className={`min-h-[38px] rounded-xl border text-xs font-mono font-bold flex flex-col items-center justify-center transition-colors tabular-nums ${
                      hasRecord
                        ? 'bg-emerald-800 border-emerald-900 text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
                    }`}
                    title={
                      hasRecord
                        ? `Juz ${juzNum}: ${juzRecords.length} setoran tercatat`
                        : `Juz ${juzNum}: Belum ada setoran`
                    }
                  >
                    <span>Juz {juzNum}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filter & Daftar Riwayat Setoran Hafalan */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-base font-bold text-slate-900">
                Riwayat Setoran &amp; Capaian Hafalan ({filteredRecords.length})
              </h2>

              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama santri, surah, juz..."
                  className="w-full min-h-[38px] pl-9 pr-3 rounded-xl border border-slate-200 text-xs"
                />
              </div>
            </div>

            {/* Interactive Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedClassId('ALL')}
                className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                  selectedClassId === 'ALL'
                    ? 'bg-emerald-800 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Semua Kelas
              </button>
              {db.classes.map((cls) => (
                <button
                  key={cls.id}
                  type="button"
                  onClick={() => setSelectedClassId(cls.id)}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold transition-colors ${
                    selectedClassId === cls.id
                      ? 'bg-emerald-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {cls.name}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100">
              {(
                [
                  { id: 'ALL', label: 'Semua Jenis' },
                  { id: 'ziyadah', label: 'Ziyadah' },
                  { id: 'murajaah', label: "Muraja'ah" },
                  { id: 'tasmi', label: "Tasmi'" },
                  { id: 'tilawah', label: 'Tilawah' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedTypeFilter(tab.id)}
                  className={`min-h-[32px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectedTypeFilter === tab.id
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Records List */}
            {filteredRecords.length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                <Sparkles className="w-6 h-6 text-emerald-700 mx-auto" />
                <p className="text-sm font-semibold text-slate-800">
                  Belum ada catatan setoran hafalan pada filter ini
                </p>
                <p className="text-xs text-slate-500">
                  Silakan tambahkan setoran hafalan baru melalui formulir di sebelah kiri.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredRecords.map((rec) => (
                  <div
                    key={rec.id}
                    className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
                        <UserCheck className="w-3.5 h-3.5 text-emerald-800 shrink-0" />
                        <span className="font-bold text-slate-900">{rec.studentName}</span>
                        <span aria-hidden="true">·</span>
                        <span>{rec.className}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatIndonesianDate(rec.date)}</span>
                      </div>

                      <p className="text-sm font-bold text-emerald-950">
                        QS. {rec.surahName} ({rec.surahNumber}) : Ayat {rec.ayahStart}–{rec.ayahEnd}{' '}
                        · Juz {rec.juz}
                      </p>

                      <p className="text-xs text-slate-600">
                        {HAFALAN_TYPE_LABELS[rec.type]} · Tajwid{' '}
                        <strong className="font-mono tabular-nums">{rec.tajwidScore}</strong> /
                        Kelancaran{' '}
                        <strong className="font-mono tabular-nums">{rec.kelancaranScore}</strong> /
                        Fashahah{' '}
                        <strong className="font-mono tabular-nums">{rec.fashahahScore}</strong> ·
                        Nilai Akhir{' '}
                        <strong className="font-mono text-emerald-900 tabular-nums">
                          {rec.finalScore} ({rec.predikat})
                        </strong>
                      </p>

                      {rec.notes && (
                        <p className="text-xs text-slate-500 leading-relaxed">{rec.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {onOpenSurahInQuran && (
                        <button
                          type="button"
                          onClick={() => onOpenSurahInQuran(rec.surahNumber)}
                          className="min-h-[36px] px-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                        >
                          <BookOpen className="w-3.5 h-3.5" />
                          Buka Mushaf
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteRecord(rec.id)}
                        className="min-h-[36px] px-2.5 rounded-xl border border-slate-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-700 text-slate-500 text-xs inline-flex items-center justify-center"
                        title="Hapus catatan setoran"
                        aria-label="Hapus catatan setoran"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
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
