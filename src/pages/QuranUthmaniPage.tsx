import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Bookmark,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  DownloadCloud,
  Eye,
  EyeOff,
  Headphones,
  List,
  Pause,
  Play,
  RefreshCw,
  Repeat,
  Search,
  SkipBack,
  SkipForward,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { AppDatabase, QuranBookmark } from '../types';
import {
  BISMILLAH_UTHMANI,
  BUNDLED_UTHMANI_SURAHS,
  loadSurahUthmaniOfflineFirst,
  QuranAyah,
  SURAH_CATALOG,
  SurahMeta,
  toArabicIndicNumber,
} from '../data/quranUthmaniData';
import { getAyahAudioUrls, getQoriById } from '../data/qoriData';
import { speakIndonesian } from '../utils/audioAlarm';
import { NarutoHeroOverlay } from '../components/NarutoThemeFX';

interface QuranUthmaniPageProps {
  db: AppDatabase;
  onUpdateDb: (updater: (prev: AppDatabase) => AppDatabase) => void;
  onOpenQoriSettings?: () => void;
  onRecordHafalanFromSurah?: (surahNumber: number, ayahNumber: number) => void;
}

function normalizeSearchToken(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’`\-\s]/g, '')
    .trim();
}

function matchAndRankSurahs(catalog: SurahMeta[], rawQuery: string): SurahMeta[] {
  const qLower = rawQuery.trim().toLowerCase();
  const qNorm = normalizeSearchToken(rawQuery);
  if (!qNorm) return catalog;

  const scored: Array<{ surah: SurahMeta; score: number }> = [];

  for (const s of catalog) {
    const latinNorm = normalizeSearchToken(s.nameLatin);
    const meaningLower = s.meaningId.toLowerCase();
    const numStr = String(s.number);

    let score = 0;
    if (numStr === qLower) score = 100;
    else if (latinNorm === qNorm) score = 95;
    else if (latinNorm.startsWith(qNorm)) score = 80;
    else if (latinNorm.includes(qNorm)) score = 65;
    else if (meaningLower.startsWith(qLower)) score = 50;
    else if (meaningLower.includes(qLower)) score = 35;
    else if (numStr.startsWith(qLower)) score = 30;

    if (score > 0) {
      scored.push({ surah: s, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.surah.number - b.surah.number)
    .map((item) => item.surah);
}

export const QuranUthmaniPage: React.FC<QuranUthmaniPageProps> = ({
  db,
  onUpdateDb,
  onOpenQoriSettings,
  onRecordHafalanFromSurah,
}) => {
  const initialSurah = db.quranBookmark?.surahNumber || 1;
  const [selectedSurahNumber, setSelectedSurahNumber] = useState<number>(initialSurah);
  const [surahListExpanded, setSurahListExpanded] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [juzFilter, setJuzFilter] = useState<number | 'all' | 'bundled'>('all');
  const [ayahs, setAyahs] = useState<QuranAyah[]>(BUNDLED_UTHMANI_SURAHS[initialSurah] || []);
  const [loadingSurah, setLoadingSurah] = useState(false);
  const [dataSource, setDataSource] = useState<
    'bundled_offline' | 'cached_offline' | 'network_cached'
  >('bundled_offline');
  const [fontSizeLevel, setFontSizeLevel] = useState<'md' | 'lg' | 'xl'>('lg');
  const [showLatin, setShowLatin] = useState(true);
  const [showTranslation, setShowTranslation] = useState(true);
  const [hafalanBlurMode, setHafalanBlurMode] = useState(false);
  const [revealedAyahs, setRevealedAyahs] = useState<Record<number, boolean>>({});
  const [bookmarkFeedback, setBookmarkFeedback] = useState<string | null>(null);

  // Audio Murottal Qori state
  const activeQori = useMemo(() => getQoriById(db.profile.qoriId), [db.profile.qoriId]);
  const [playingAyahNumber, setPlayingAyahNumber] = useState<number | null>(null);
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'paused' | 'error'>(
    'idle'
  );
  const [playMode, setPlayMode] = useState<'single' | 'surah'>('surah');
  const [repeatAyah, setRepeatAyah] = useState<boolean>(false);
  const [audioErrorMsg, setAudioErrorMsg] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const ayahCardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const playModeRef = useRef(playMode);
  const repeatAyahRef = useRef(repeatAyah);
  const ayahsRef = useRef(ayahs);

  playModeRef.current = playMode;
  repeatAyahRef.current = repeatAyah;
  ayahsRef.current = ayahs;

  const activeSurahMeta = useMemo(
    () => SURAH_CATALOG.find((s) => s.number === selectedSurahNumber) || SURAH_CATALOG[0],
    [selectedSurahNumber]
  );

  const stopAudioPlayback = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.onended = null;
      audioRef.current.onerror = null;
      audioRef.current.onplaying = null;
      audioRef.current.pause();
      audioRef.current = null;
    }
    setPlayingAyahNumber(null);
    setAudioStatus('idle');
    setAudioErrorMsg(null);
  }, []);

  useEffect(() => {
    return () => {
      stopAudioPlayback();
    };
  }, [stopAudioPlayback]);

  useEffect(() => {
    let cancelled = false;
    stopAudioPlayback();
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
  }, [selectedSurahNumber, stopAudioPlayback]);

  const startAyahAudio = useCallback(
    (ayahNum: number, mode: 'single' | 'surah') => {
      const targetAyahs = ayahsRef.current;
      if (!targetAyahs.some((a) => a.numberInSurah === ayahNum)) return;

      if (audioRef.current) {
        audioRef.current.onended = null;
        audioRef.current.onerror = null;
        audioRef.current.onplaying = null;
        audioRef.current.pause();
        audioRef.current = null;
      }

      setPlayMode(mode);
      playModeRef.current = mode;
      setPlayingAyahNumber(ayahNum);
      setAudioStatus('loading');
      setAudioErrorMsg(null);

      const cardEl = ayahCardRefs.current[ayahNum];
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      const urls = getAyahAudioUrls(activeQori.id, selectedSurahNumber, ayahNum);
      let urlIdx = 0;
      const audio = new Audio();
      audio.preload = 'auto';
      audio.volume = Math.min(1, Math.max(0.2, db.profile.alarmVolume || 0.9));
      audioRef.current = audio;

      const tryNextUrl = () => {
        if (audioRef.current !== audio) return;
        if (urlIdx >= urls.length) {
          setAudioStatus('error');
          setAudioErrorMsg(
            'Audio murottal belum dapat diputar. Periksa koneksi internet perangkat Anda.'
          );
          return;
        }
        audio.src = urls[urlIdx];
        urlIdx += 1;
        void audio.play().catch(() => {
          tryNextUrl();
        });
      };

      audio.onplaying = () => {
        if (audioRef.current === audio) {
          setAudioStatus('playing');
        }
      };

      audio.onerror = () => {
        tryNextUrl();
      };

      audio.onended = () => {
        if (audioRef.current !== audio) return;
        if (repeatAyahRef.current) {
          startAyahAudio(ayahNum, playModeRef.current);
          return;
        }
        if (playModeRef.current === 'surah') {
          const currentList = ayahsRef.current;
          const idx = currentList.findIndex((a) => a.numberInSurah === ayahNum);
          if (idx >= 0 && idx + 1 < currentList.length) {
            startAyahAudio(currentList[idx + 1].numberInSurah, 'surah');
            return;
          }
        }
        setPlayingAyahNumber(null);
        setAudioStatus('idle');
      };

      tryNextUrl();
    },
    [activeQori.id, db.profile.alarmVolume, selectedSurahNumber]
  );

  // If user switches Qori while paused/playing, keep next playback using updated Qori
  const handleTogglePlaySurah = () => {
    if (audioStatus === 'playing' || audioStatus === 'loading') {
      if (audioRef.current) {
        audioRef.current.pause();
        setAudioStatus('paused');
      }
      return;
    }

    if (audioStatus === 'paused' && audioRef.current) {
      setPlayMode('surah');
      playModeRef.current = 'surah';
      void audioRef.current.play().then(
        () => setAudioStatus('playing'),
        () => startAyahAudio(playingAyahNumber || ayahs[0]?.numberInSurah || 1, 'surah')
      );
      return;
    }

    const startNum = ayahs[0]?.numberInSurah || 1;
    startAyahAudio(startNum, 'surah');
  };

  const handleToggleSingleAyah = (ayahNum: number) => {
    if (playingAyahNumber === ayahNum) {
      if (audioStatus === 'playing') {
        audioRef.current?.pause();
        setAudioStatus('paused');
        return;
      }
      if (audioStatus === 'paused' && audioRef.current) {
        void audioRef.current.play().then(
          () => setAudioStatus('playing'),
          () => startAyahAudio(ayahNum, 'single')
        );
        return;
      }
    }
    startAyahAudio(ayahNum, 'single');
  };

  const handleStepAyahAudio = (delta: -1 | 1) => {
    if (ayahs.length === 0) return;
    const currentIdx = playingAyahNumber
      ? ayahs.findIndex((a) => a.numberInSurah === playingAyahNumber)
      : 0;
    const nextIdx = Math.min(ayahs.length - 1, Math.max(0, currentIdx + delta));
    startAyahAudio(ayahs[nextIdx].numberInSurah, playModeRef.current);
  };

  const predictedSurahs = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return matchAndRankSurahs(SURAH_CATALOG, searchQuery).slice(0, 12);
  }, [searchQuery]);

  const filteredSurahs = useMemo(() => {
    const base = SURAH_CATALOG.filter((s) => {
      if (juzFilter === 'bundled' && !BUNDLED_UTHMANI_SURAHS[s.number]) return false;
      if (typeof juzFilter === 'number' && s.juzStart !== juzFilter) return false;
      return true;
    });
    return searchQuery.trim() ? matchAndRankSurahs(base, searchQuery) : base;
  }, [searchQuery, juzFilter]);

  const handleSelectSurahFromSearch = (surahNumber: number) => {
    setSelectedSurahNumber(surahNumber);
    setSearchQuery('');
  };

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
    <div className="space-y-5">
      {/* Header Mushaf Al-Qur'an Naskh Utsmani */}
      <section className="rounded-3xl bg-hero-theme relative overflow-hidden text-white p-6 shadow-sm">
        {db.profile.theme === 'naruto' && <NarutoHeroOverlay />}
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-xs text-emerald-200">
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>Mushaf Al-Qur&apos;an Standar Rasm Naskh Utsmani · Audio Murottal Qori</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              Al-Qur&apos;an Naskh Utsmani — Santri Ngaji
            </h1>
            <p className="text-xs sm:text-sm text-emerald-100/90 max-w-2xl">
              Dilengkapi khat Naskh Utsmani, murottal surah &amp; per-ayat ({activeQori.shortName}),
              transliterasi Latin, terjemahan Indonesia, dan{' '}
              <strong>Mode Uji Hafalan Mandiri</strong>.
            </p>
          </div>

          {/* Last Read Bookmark Card */}
          {db.quranBookmark && (
            <div className="rounded-2xl bg-white/10 border border-white/20 p-4 flex items-center justify-between gap-4 shrink-0">
              <div>
                <p className="text-[11px] font-medium text-amber-300">
                  Batas Bacaan / Hafalan Terakhir
                </p>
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

      {/* Collapsible Daftar 114 Surah (Minimized by Default with Always-Visible Predictive Search) */}
      <section className="rounded-2xl bg-white border border-slate-200/90 p-4 space-y-3 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
              <List className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-slate-900">Daftar 114 Surah</h2>
              <p className="text-xs text-slate-500 truncate tabular-nums">
                Aktif: {activeSurahMeta.number}. {activeSurahMeta.nameLatin} (
                {activeSurahMeta.ayahCount} Ayat · Juz {activeSurahMeta.juzStart})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSurahListExpanded((v) => !v)}
            aria-expanded={surahListExpanded}
            className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 self-start sm:self-center transition-colors"
          >
            {surahListExpanded ? (
              <>
                <ChevronUp className="w-4 h-4" />
                Minimize Daftar Surah
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" />
                Buka Daftar 114 Surah
              </>
            )}
          </button>
        </div>

        {/* Always-visible Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Ketik nama surah, nomor (1–114), atau arti (mis. Yasin, Al-Mulk, Naba, 78)..."
            aria-label="Cari nama surah atau nomor"
            className="w-full min-h-[44px] pl-10 pr-10 rounded-xl border border-slate-200 text-xs sm:text-sm focus:outline-none focus:border-emerald-700"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Hapus pencarian"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 absolute right-2 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Predictive Search Results while Minimized */}
        {!surahListExpanded && searchQuery.trim().length > 0 && (
          <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 overflow-hidden">
            <div className="px-3.5 py-2 border-b border-emerald-100 flex items-center justify-between text-[11px] font-semibold text-emerald-900">
              <span>Prediksi Surah Cocok</span>
              <span className="tabular-nums">{predictedSurahs.length} ditemukan</span>
            </div>
            {predictedSurahs.length === 0 ? (
              <p className="px-3.5 py-3 text-xs text-slate-600">
                Tidak ada surah yang cocok dengan “{searchQuery}”. Coba kata kunci lain atau buka
                Daftar 114 Surah.
              </p>
            ) : (
              <div className="max-h-72 overflow-y-auto divide-y divide-emerald-100/70">
                {predictedSurahs.map((surah) => {
                  const active = surah.number === selectedSurahNumber;
                  const isBundled = Boolean(BUNDLED_UTHMANI_SURAHS[surah.number]);
                  return (
                    <button
                      key={surah.number}
                      type="button"
                      onClick={() => handleSelectSurahFromSearch(surah.number)}
                      className={`w-full px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors ${
                        active ? 'bg-emerald-800 text-white' : 'bg-white hover:bg-emerald-50/80'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 tabular-nums ${
                            active ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-900'
                          }`}
                        >
                          {surah.number}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-bold truncate">{surah.nameLatin}</p>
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
            )}
          </div>
        )}

        {/* Expanded Full 114 Surah Browser */}
        {surahListExpanded && (
          <div className="pt-1 space-y-3 border-t border-slate-100">
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setJuzFilter('all')}
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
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
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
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
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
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
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    juzFilter === 'bundled'
                      ? 'bg-emerald-800 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  Siap Offline Instan
                </button>
              </div>
              <span className="text-xs text-slate-500 tabular-nums">
                {filteredSurahs.length} surah
              </span>
            </div>

            <div className="max-h-[380px] overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pr-1">
              {filteredSurahs.map((surah) => {
                const active = surah.number === selectedSurahNumber;
                const isBundled = Boolean(BUNDLED_UTHMANI_SURAHS[surah.number]);
                return (
                  <button
                    key={surah.number}
                    type="button"
                    onClick={() => {
                      setSelectedSurahNumber(surah.number);
                      setSurahListExpanded(false);
                    }}
                    className={`w-full py-2.5 px-3 flex items-center justify-between gap-2.5 text-left rounded-xl border transition-colors ${
                      active
                        ? 'bg-emerald-800 border-emerald-800 text-white'
                        : 'bg-white border-slate-200/80 hover:bg-slate-50 text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 tabular-nums ${
                          active ? 'bg-white/15 text-white' : 'bg-emerald-50 text-emerald-900'
                        }`}
                      >
                        {surah.number}
                      </span>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{surah.nameLatin}</p>
                        <p
                          className={`text-[11px] truncate ${
                            active ? 'text-emerald-100' : 'text-slate-500'
                          }`}
                        >
                          {surah.ayahCount} Ayat · Juz {surah.juzStart}
                          {isBundled ? ' · Offline' : ''}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`font-arabic text-base shrink-0 ${
                        active ? 'text-amber-300' : 'text-emerald-900'
                      }`}
                    >
                      {surah.nameArabic}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Main Mushaf Reader Column */}
      <div className="space-y-4">
        {/* Reader Toolbar */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={selectedSurahNumber <= 1}
              onClick={() => setSelectedSurahNumber((n) => Math.max(1, n - 1))}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
            >
              <ChevronLeft className="w-4 h-4" />
              Sebelumnya
            </button>
            <button
              type="button"
              disabled={selectedSurahNumber >= 114}
              onClick={() => setSelectedSurahNumber((n) => Math.min(114, n + 1))}
              className="min-h-[40px] px-3 rounded-xl border border-slate-200 hover:bg-slate-50 disabled:opacity-40 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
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
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap ${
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
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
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
              className={`min-h-[40px] px-3 rounded-xl text-xs font-semibold border transition-colors whitespace-nowrap ${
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
                  className={`min-h-[34px] px-2.5 rounded-lg text-xs font-bold ${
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

        {/* Audio Murottal Surah Bar */}
        <div className="rounded-2xl bg-white border border-emerald-200/90 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                Murottal Surah {activeSurahMeta.nameLatin} · {activeQori.name}
              </p>
              <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                {audioStatus === 'loading' && playingAyahNumber
                  ? `Memuat audio QS. ${activeSurahMeta.nameLatin} Ayat ${playingAyahNumber}...`
                  : audioStatus === 'playing' && playingAyahNumber
                    ? `Sedang melantunkan Ayat ${playingAyahNumber} dari ${ayahs.length}`
                    : audioStatus === 'paused' && playingAyahNumber
                      ? `Dijeda pada Ayat ${playingAyahNumber} dari ${ayahs.length}`
                      : `${activeQori.origin} · ${activeQori.style}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleTogglePlaySurah}
              disabled={loadingSurah || ayahs.length === 0}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
            >
              {audioStatus === 'loading' ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Memuat
                </>
              ) : audioStatus === 'playing' ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Jeda
                </>
              ) : audioStatus === 'paused' ? (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Lanjutkan
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Putar Surah
                </>
              )}
            </button>

            {playingAyahNumber !== null && (
              <>
                <button
                  type="button"
                  onClick={() => handleStepAyahAudio(-1)}
                  aria-label="Ayat sebelumnya"
                  title="Ayat sebelumnya"
                  className="min-h-[40px] w-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center shrink-0"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStepAyahAudio(1)}
                  aria-label="Ayat berikutnya"
                  title="Ayat berikutnya"
                  className="min-h-[40px] w-10 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 inline-flex items-center justify-center shrink-0"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={stopAudioPlayback}
                  aria-label="Hentikan suara"
                  title="Hentikan suara"
                  className="min-h-[40px] px-3 rounded-xl border border-rose-200 bg-rose-50/70 hover:bg-rose-100 text-rose-800 text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <Square className="w-3.5 h-3.5" />
                  Stop
                </button>
              </>
            )}

            <button
              type="button"
              onClick={() => setRepeatAyah((v) => !v)}
              aria-pressed={repeatAyah}
              title="Ulangi ayat yang sedang diputar (untuk menghafal)"
              className={`min-h-[40px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                repeatAyah
                  ? 'bg-amber-400 border-amber-500 text-slate-950'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Repeat className="w-3.5 h-3.5" />
              Ulangi Ayat
            </button>

            {onOpenQoriSettings && (
              <button
                type="button"
                onClick={onOpenQoriSettings}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold whitespace-nowrap shrink-0"
              >
                Ganti Qori
              </button>
            )}
          </div>
        </div>

        {audioErrorMsg && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-2.5 text-xs text-amber-950 flex items-center justify-between gap-2">
            <span>{audioErrorMsg}</span>
            <button
              type="button"
              onClick={() => setAudioErrorMsg(null)}
              className="font-semibold text-amber-900 hover:underline shrink-0"
            >
              Tutup
            </button>
          </div>
        )}

        {/* Surah Banner Card */}
        <div className="rounded-3xl bg-white border border-slate-200/90 overflow-hidden shadow-xs">
          <div className="bg-surah-header-theme text-white px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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
                const isThisPlaying = playingAyahNumber === ayah.numberInSurah;

                return (
                  <div
                    key={ayah.numberInSurah}
                    ref={(el) => {
                      ayahCardRefs.current[ayah.numberInSurah] = el;
                    }}
                    className={`p-5 sm:p-6 transition-colors ${
                      isThisPlaying
                        ? 'bg-emerald-50/90 ring-1 ring-inset ring-emerald-300'
                        : isBookmarked
                          ? 'bg-amber-50/50'
                          : 'bg-white hover:bg-slate-50/60'
                    }`}
                  >
                    {/* Ayah Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span
                          className={`w-7 h-7 rounded-lg font-mono font-bold flex items-center justify-center tabular-nums border ${
                            isThisPlaying
                              ? 'bg-emerald-800 border-emerald-800 text-white'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          }`}
                        >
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
                            className="min-h-[36px] px-2.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 text-xs font-semibold inline-flex items-center gap-1"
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
                          onClick={() => handleToggleSingleAyah(ayah.numberInSurah)}
                          className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap transition-colors ${
                            isThisPlaying && (audioStatus === 'playing' || audioStatus === 'loading')
                              ? 'bg-emerald-800 border-emerald-800 text-white'
                              : 'border-emerald-200 bg-emerald-50/70 hover:bg-emerald-100 text-emerald-900'
                          }`}
                          title={`Putar suara ayat oleh ${activeQori.shortName}`}
                        >
                          {isThisPlaying && audioStatus === 'loading' ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              Memuat
                            </>
                          ) : isThisPlaying && audioStatus === 'playing' ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              Jeda Ayat
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              Putar Ayat
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleReadTranslationVoice(ayah)}
                          className="min-h-[36px] px-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap"
                          title="Dengarkan pembacaan arti Bahasa Indonesia"
                        >
                          <Volume2 className="w-3.5 h-3.5 text-emerald-800" />
                          Suara Arti
                        </button>

                        <button
                          type="button"
                          onClick={() => handleSaveBookmark(ayah.numberInSurah)}
                          className={`min-h-[36px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border transition-colors whitespace-nowrap ${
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
                            className="min-h-[36px] px-2.5 rounded-lg bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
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
  );
};
