import React, { useEffect, useMemo, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  DownloadCloud,
  Eye,
  EyeOff,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { AppDatabase, QuranBookmark } from '../types';
import {
  BISMILLAH_UTHMANI,
  BUNDLED_UTHMANI_SURAHS,
  loadSurahUthmaniOfflineFirst,
  QuranAyah,
  SURAH_CATALOG,
  toArabicIndicNumber,
} from '../data/quranUthmaniData';
import { speakIndonesian } from '../utils/audioAlarm';

interface QuranUthmaniPageProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  onRecordHafalanFromSurah?: (surahNumber: number, ayahNumber: number) => void;
}

export const QuranUthmaniPage: React.FC<QuranUthmaniPageProps> = ({
  db,
  onUpdateDb,
  onRecordHafalanFromSurah,
}) => {
  const initialSurah = db.quranBookmark?.surahNumber || 1;
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number>(initialSurah);
  const [searchQuery, setSearchQuery] = useState('');
  const [juzFilter, setJuzFilter] = useState<number | 'all' | 'bundled'>('all');
  const [ayahs, setAyahs] = useState<QuranAyah[]>(BUNDLED_UTHMANI_SURAHS[initialSurah] || []);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [dataSource, setDataSource] = useState<'bundled_offline' | 'cached_offline' | 'network_cached'>('bundled_offline');
  const [fontSizeLevel, setFontSizeLevel] = useState<'md' | 'lg' | 'xl'>('lg');
  const [showLatin, setShowLatin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [hafalanBlurMode, setHafalanBlurMode] = useState(false);
  const [revealedAyahs, setRevealedAyahs] = useState<Record<number, boolean>>({});
  const [bookmarkFeedback, setBookmarkFeedback] = useState<string | null>(null);

  const activeSurahMeta = useMemo(
    () => SURAH_CATALOG.find((s) => s.number === selectedSurahNumber) || SURAH_CATALOG[0],
    [selectedSurahNumber]
  );

  useEffect(() => {
    let cancelled = false;
    setLoadingSurah(true);
    setRevealedAyahs({});
    loadSurahUthmaniOfflineFirst(selectedSurahNumber)
      .then((res) => {
        if (cancelled) return;
        setAyahs(res.ayahs);
        setDataSource(res.source);
      })
      .finally(() => {
        if (!cancelled) setLoadingSurah(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedSurahNumber]);

  const filteredSurahs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return SURAH_CATALOG.filter((s) => {
      if (juzFilter === 'bundled' && !BUNDLED_UTHMANI_SURAHS[s.number]) return false;
      if (typeof juzFilter === 'number' && s.juzStart !== juzFilter) return false;
      if (!q) return true;
      return (
        s.nameLatin.toLowerCase().includes(q) ||
        s.meaningId.toLowerCase().includes(q) ||
        String(s.number) === q
      );
    });
  }, [searchQuery, juzFilter]);

  const handleSaveBookmark = (ayahNumber: number) => {
    const newBookmark: QuranBookmark = {
      surahNumber: activeSurahMeta.number,
      surahName: activeSurahMeta.nameLatin,
      ayahNumber,
      juz: activeSurahMeta.juzStart,
      updatedAt: new Date().toISOString(),
    };
    onUpdateDb((prev) => {
      const existingList = prev.quranBookmarks || [];
      const filtered = existingList.filter(
        (b) => !(b.surahNumber === newBookmark.surahNumber && b.ayahNumber === newBookmark.ayahNumber)
      );
      return {
        ...prev,
        quranBookmark: newBookmark,
        quranBookmarks: [newBookmark, ...filtered].slice(0, 12),
      };
    });
    setBookmarkFeedback(
      `Batas bacaan disimpan: QS. ${activeSurahMeta.nameLatin} (${activeSurahMeta.number}) Ayat ${ayahNumber}`
    );
    window.setTimeout(() => setBookmarkFeedback(null), 3500);
  };

  const handleReadTranslationVoice = (ayah: QuranAyah) => {
    speakIndonesian(
      `Quran Surah ${activeSurahMeta.nameLatin} ayat ${ayah.numberInSurah}. ${ayah.translationId}`,
      db.profile.alarmVolume,
      db.profile.voiceRate
    );
  };

  const arabicSizeClass =
    fontSizeLevel === 'xl'
      ? 'text-3xl sm:text-4xl'
      : fontSizeLevel === 'lg'
        ? 'text-2xl sm:text-3xl'
        : 'text-xl sm:text-2xl';

  return (
    <div className="space-y-6">
      {/* Header Mushaf Al-Qur'an Naskh Utsmani */}
      <section className="rounded-3xl bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] text-white p-6 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-emerald-200">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Mushaf Al-Qur&apos;an Standar Rasm Naskh Utsmani · 100% Offline-First</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Al-Qur&apos;an Naskh Utsmani — Santri Ngaji
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl">
              Dilengkapi khat Naskh Utsmani, transliterasi Latin, terjemahan Bahasa Indonesia, fitur{' '}
              <strong>Uji Hafalan Mandiri (Tutup Ayat)</strong>, serta penanda batas bacaan terakhir murid Sekolah Terpadu.
            </p>
          </div>

          {/* Last Read Bookmark Card */}
          {db.quranBookmark && (
            <div className="rounded-2xl bg-white/10 border border-white/20 p-4 flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[11px] font-medium text-amber-300">Batas Bacaan / Hafalan Terakhir</p>
                <p className="text-sm font-bold text-white mt-0.5">
                  QS. {db.quranBookmark.surahName} : Ayat {db.quranBookmark.ayahNumber}
                </p>
                <p className="text-[11px] text-emerald-100">
                  Juz {db.quranBookmark.juz} · Tersimpan di Perangkat
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSurahNumber(db.quranBookmark!.surahNumber)}
                className="min-h-[40px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap"
              >
                Lanjutkan
              </button>
            </div>
          )}
        </div>
      </section>

      {bookmarkFeedback && (
        <div className="rounded-2xl bg-emerald-900 text-white px-4 py-3 text-xs font-semibold flex items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-amber-300 shrink-0" />
            <span>{bookmarkFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setBookmarkFeedback(null)}
            className="text-emerald-200 hover:text-white"
          >
            Tutup
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: 114 Surah Selector & Filter */}
        <aside className="lg:col-span-4 rounded-2xl bg-white border border-slate-200/90 p-4 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-900">Daftar 114 Surah</h2>
            <span className="text-xs text-slate-500 tabular-nums">
              {filteredSurahs.length} surah
            </span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama surah atau nomor..."
              className="w-full min-h-[42px] pl-9 pr-3 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-emerald-700"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setJuzFilter('all')}
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                juzFilter === 'all'
                  ? 'bg-emerald-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Semua (114)
            </button>
            <button
              type="button"
              onClick={() => setJuzFilter(30)}
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                juzFilter === 30
                  ? 'bg-emerald-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Juz 30 (Juz &apos;Amma)
            </button>
            <button
              type="button"
              onClick={() => setJuzFilter(29)}
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                juzFilter === 29
                  ? 'bg-emerald-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Juz 29 (Tabarak)
            </button>
            <button
              type="button"
              onClick={() => setJuzFilter('bundled')}
              className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors ${
                juzFilter === 'bundled'
                  ? 'bg-emerald-800 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Siap Offline Instan
            </button>
          </div>

          <div className="max-h-[540px] overflow-y-auto divide-y divide-slate-100 pr-1">
            {filteredSurahs.map((surah) => {
              const active = surah.number === selectedSurahNumber;
              const isBundled = Boolean(BUNDLED_UTHMANI_SURAHS[surah.number]);
              return (
                <button
                  key={surah.number}
                  type="button"
                  onClick={() => setSelectedSurahNumber(surah.number)}
                  className={`w-full py-2.5 px-2.5 flex items-center justify-between gap-3 text-left rounded-xl transition-colors ${
                    active
                      ? 'bg-emerald-800 text-white'
                      : 'hover:bg-slate-50 text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 tabular-nums ${
                        active
                          ? 'bg-white/15 text-white'
                          : 'bg-emerald-50 text-emerald-900'
                      }`}
                    >
                      {surah.number}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold truncate">
                        {surah.nameLatin}
                      </p>
                      <p
                        className={`text-[11px] truncate ${
                          active ? 'text-emerald-100' : 'text-slate-500'
                        }`}
                      >
                        {surah.meaningId} · {surah.ayahCount} Ayat · Juz {surah.juzStart}
                        {isBundled ? ' · Offline' : ''}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-arabic text-lg shrink-0 ${
                      active ? 'text-amber-300' : 'text-emerald-900'
                    }`}
                  >
                    {surah.nameArabic}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Column: Uthmani Mushaf Reader */}
        <div className="lg:col-span-8 space-y-4">
          {/* Reader Toolbar */}
          <div className="rounded-2xl bg-white border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={selectedSurahNumber <= 1}
                onClick={() => setSelectedSurahNumber((n) => Math.max(1, n - 1))}
                className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1"
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={selectedSurahNumber >= 114}
                onClick={() => setSelectedSurahNumber((n) => Math.min(114, n + 1))}
                className="min-h-[38px] px-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1"
              >
                Berikutnya
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {/* Mode Uji Hafalan (Blur Ayat) */}
              <button
                type="button"
                onClick={() => {
                  setHafalanBlurMode((v) => !v);
                  setRevealedAyahs({});
                }}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors ${
                  hafalanBlurMode
                    ? 'bg-amber-500 border-amber-600 text-slate-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {hafalanBlurMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {hafalanBlurMode ? 'Mode Uji Hafalan Aktif' : 'Mode Uji Hafalan'}
              </button>

              {/* Toggle Latin & Terjemahan */}
              <button
                type="button"
                onClick={() => setShowLatin((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  showLatin
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Latin
              </button>
              <button
                type="button"
                onClick={() => setShowTranslation((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl text-xs font-semibold border transition-colors ${
                  showTranslation
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                Terjemahan
              </button>

              {/* Ukuran Khat */}
              <div className="inline-flex items-center rounded-xl border border-slate-200 p-0.5 bg-slate-50">
                {(['md', 'lg', 'xl'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontSizeLevel(sz)}
                    className={`min-h-[32px] px-2.5 rounded-lg text-xs font-bold ${
                      fontSizeLevel === sz
                        ? 'bg-emerald-800 text-white'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {sz === 'md' ? 'A' : sz === 'lg' ? 'A+' : 'A++'}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Surah Banner Card */}
          <div className="rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-xs">
            <div className="bg-gradient-to-r from-emerald-900 via-emerald-800 to-teal-900 text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-xs text-emerald-200">
                  Surah Ke-{activeSurahMeta.number} · {activeSurahMeta.revelationType} ·{' '}
                  {activeSurahMeta.ayahCount} Ayat · Juz {activeSurahMeta.juzStart}
                </p>
                <h2 className="text-xl sm:text-2xl font-bold text-white mt-0.5">
                  QS. {activeSurahMeta.nameLatin} ({activeSurahMeta.meaningId})
                </h2>
                <p className="text-[11px] text-emerald-200 mt-1 inline-flex items-center gap-1.5">
                  <DownloadCloud className="w-3.5 h-3.5 text-amber-300" />
                  {dataSource === 'bundled_offline'
                    ? 'Tersedia 100% Offline Bawaan Aplikasi'
                    : dataSource === 'cached_offline'
                      ? 'Tersimpan di Memori Offline Perangkat'
                      : 'Tersinkron & Disimpan ke Memori Offline Perangkat'}
                </p>
              </div>
              <div className="text-right">
                <p className="font-arabic text-3xl sm:text-4xl text-amber-300">
                  {activeSurahMeta.nameArabic}
                </p>
              </div>
            </div>

            {/* Bismillah Header (except Al-Fatihah where it's Ayah 1, and At-Taubah #9) */}
            {activeSurahMeta.number !== 1 && activeSurahMeta.number !== 9 && (
              <div className="py-5 px-6 bg-[#FAF9F5] border-b border-emerald-100 text-center">
                <p className="font-arabic text-2xl sm:text-3xl text-emerald-950">
                  {BISMILLAH_UTHMANI}
                </p>
              </div>
            )}

            {/* Ayah List */}
            {loadingSurah ? (
              <div className="p-10 text-center space-y-2">
                <div className="w-8 h-8 rounded-full border-2 border-emerald-800 border-t-transparent animate-spin mx-auto" />
                <p className="text-xs font-semibold text-slate-600">
                  Memuat khat Naskh Utsmani QS. {activeSurahMeta.nameLatin}...
                </p>
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {ayahs.map((ayah) => {
                  const isBookmarked =
                    db.quranBookmark?.surahNumber === activeSurahMeta.number &&
                    db.quranBookmark?.ayahNumber === ayah.numberInSurah;
                  const isBlurred = hafalanBlurMode && !revealedAyahs[ayah.numberInSurah];

                  return (
                    <div
                      key={ayah.numberInSurah}
                      className={`p-5 sm:p-6 transition-colors ${
                        isBookmarked ? 'bg-amber-50/50' : 'bg-white hover:bg-slate-50/60'
                      }`}
                    >
                      {/* Ayah Action Bar */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="w-7 h-7 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900 font-mono font-bold flex items-center justify-center tabular-nums">
                            {ayah.numberInSurah}
                          </span>
                          <span>
                            QS. {activeSurahMeta.nameLatin} : {ayah.numberInSurah}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>Juz {ayah.juz}</span>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {hafalanBlurMode && (
                            <button
                              type="button"
                              onClick={() =>
                                setRevealedAyahs((prev) => ({
                                  ...prev,
                                  [ayah.numberInSurah]: !prev[ayah.numberInSurah],
                                }))
                              }
                              className="min-h-[34px] px-2.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-semibold inline-flex items-center gap-1"
                            >
                              {isBlurred ? (
                                <>
                                  <Eye className="w-3.5 h-3.5" /> Intip Ayat
                                </>
                              ) : (
                                <>
                                  <EyeOff className="w-3.5 h-3.5" /> Sembunyikan
                                </>
                              )}
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleReadTranslationVoice(ayah)}
                            className="min-h-[34px] px-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1"
                            title="Dengarkan pembacaan arti Bahasa Indonesia"
                          >
                            <Volume2 className="w-3.5 h-3.5 text-emerald-800" />
                            Suara Arti
                          </button>

                          <button
                            type="button"
                            onClick={() => handleSaveBookmark(ayah.numberInSurah)}
                            className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border transition-colors ${
                              isBookmarked
                                ? 'bg-amber-400 border-amber-500 text-slate-950'
                                : 'border-slate-200 hover:bg-slate-100 text-slate-700'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                            {isBookmarked ? 'Batas Bacaan' : 'Tandai'}
                          </button>

                          {onRecordHafalanFromSurah && (
                            <button
                              type="button"
                              onClick={() =>
                                onRecordHafalanFromSurah(
                                  activeSurahMeta.number,
                                  ayah.numberInSurah
                                )
                              }
                              className="min-h-[34px] px-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                              Catat Setoran
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Arabic Naskh Uthmani Script */}
                      <div
                        onClick={() => {
                          if (hafalanBlurMode) {
                            setRevealedAyahs((prev) => ({
                              ...prev,
                              [ayah.numberInSurah]: !prev[ayah.numberInSurah],
                            }));
                          }
                        }}
                        className={`font-arabic ${arabicSizeClass} text-right text-slate-900 leading-[2.35] py-2 select-text transition-all ${
                          isBlurred ? 'blur-md cursor-pointer select-none' : ''
                        }`}
                      >
                        <span>{ayah.arabic}</span>{' '}
                        <span className="inline-flex items-center justify-center px-2 py-0.5 mx-1 rounded-full bg-emerald-50 border border-emerald-300 text-emerald-900 text-base font-bold align-middle">
                          ﴿{toArabicIndicNumber(ayah.numberInSurah)}﴾
                        </span>
                      </div>

                      {/* Latin Transliteration */}
                      {showLatin && ayah.latin && (
                        <p
                          className={`mt-2 text-xs sm:text-sm italic text-emerald-900/90 leading-relaxed ${
                            isBlurred ? 'blur-sm select-none' : ''
                          }`}
                        >
                          {ayah.latin}
                        </p>
                      )}

                      {/* Indonesian Translation */}
                      {showTranslation && ayah.translationId && (
                        <p className="mt-1.5 text-xs sm:text-sm text-slate-700 leading-relaxed">
                          {ayah.translationId}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
