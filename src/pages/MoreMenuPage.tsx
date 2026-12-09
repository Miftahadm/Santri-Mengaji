import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Cloud,
  FileSpreadsheet,
  HardDriveDownload,
  Headphones,
  LogIn,
  LogOut,
  Play,
  RefreshCw,
  Square,
  UserCog,
  Users,
  Volume2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { AppDatabase, AppTheme, NavTab, QoriId } from '../types';
import { QORI_CATALOG, getAyahAudioUrls, normalizeQoriId } from '../data/qoriData';
import { CloudSyncState } from '../utils/cloudSync';
import { playAlarmChime, speakIndonesian } from '../utils/audioAlarm';
import { PWAInstallButton } from '../components/PWAInstallButton';
import { ThemePicker } from '../components/ThemePicker';

interface MoreMenuPageProps {
  db: AppDatabase;
  onNavigate: (tab: NavTab) => void;
  onOpenProfile: () => void;
  onSelectTheme?: (theme: AppTheme) => void;
  onSelectQori?: (qoriId: QoriId) => void;
  authUser?: User | null;
  offlineGuestMode?: boolean;
  cloudSyncStatus?: CloudSyncState;
  onSyncCloud?: () => void;
  onSwitchAccount?: () => void;
  onLoginGoogle?: () => void;
}

export const MoreMenuPage: React.FC<MoreMenuPageProps> = ({
  db,
  onNavigate,
  onOpenProfile,
  onSelectTheme,
  onSelectQori,
  authUser,
  offlineGuestMode,
  cloudSyncStatus = 'idle',
  onSyncCloud,
  onSwitchAccount,
  onLoginGoogle,
}) => {
  const activeQoriId = normalizeQoriId(db.profile.qoriId);
  const [previewingQoriId, setPreviewingQoriId] = useState<QoriId | null>(null);
  const [previewStatus, setPreviewStatus] = useState<'idle' | 'loading' | 'playing' | 'error'>('idle');
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
  }, []);

  const stopPreviewAudio = () => {
    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current = null;
    }
    setPreviewingQoriId(null);
    setPreviewStatus('idle');
  };

  const handlePreviewQori = (qoriId: QoriId) => {
    if (previewingQoriId === qoriId && (previewStatus === 'playing' || previewStatus === 'loading')) {
      stopPreviewAudio();
      return;
    }

    stopPreviewAudio();
    const urls = getAyahAudioUrls(qoriId, 1, 1);
    let urlIdx = 0;

    const audio = new Audio();
    audio.preload = 'auto';
    audio.volume = Math.min(1, Math.max(0.2, db.profile.alarmVolume || 0.9));
    previewAudioRef.current = audio;
    setPreviewingQoriId(qoriId);
    setPreviewStatus('loading');

    const tryPlayUrl = () => {
      if (previewAudioRef.current !== audio) return;
      if (urlIdx >= urls.length) {
        setPreviewStatus('error');
        return;
      }
      audio.src = urls[urlIdx];
      urlIdx += 1;
      void audio.play().catch(() => {
        tryPlayUrl();
      });
    };

    audio.onplaying = () => {
      if (previewAudioRef.current === audio) setPreviewStatus('playing');
    };
    audio.onended = () => {
      if (previewAudioRef.current === audio) {
        setPreviewingQoriId(null);
        setPreviewStatus('idle');
      }
    };
    audio.onerror = () => {
      tryPlayUrl();
    };

    tryPlayUrl();
  };

  const sections = [
    {
      heading: "Menu Utama Mengaji Al-Qur'an",
      items: [
        {
          id: 'quran' as NavTab,
          title: "Al-Qur'an Naskh Utsmani (114 Surah)",
          desc: 'Mushaf khat Naskh Utsmani, audio murottal Qori, Latin, terjemahan & Mode Uji Hafalan',
          icon: BookOpen,
        },
        {
          id: 'hafalan' as NavTab,
          title: 'Data Capaian Hafalan',
          desc: `${(db.hafalanRecords || []).length} setoran Ziyadah, Muraja'ah & Tasmi' · Peta 30 Juz`,
          icon: Award,
        },
        {
          id: 'schedule' as NavTab,
          title: 'Jadwal & Alarm Suara',
          desc: `${db.schedules.length} sesi halaqah dengan alarm suara Bahasa Indonesia`,
          icon: CalendarDays,
        },
      ],
    },
    {
      heading: 'Data Halaqah, Ekspor Resmi & Cadangan',
      items: [
        {
          id: 'students' as NavTab,
          title: 'Data Santri Ngaji & Halaqah',
          desc: `${db.students.length} santri di ${db.classes.length} halaqah · Impor Excel & ekspor resmi`,
          icon: Users,
        },
        {
          id: 'reports' as NavTab,
          title: 'Ekspor PDF & Excel Resmi',
          desc: 'Unduh laporan ber-Kop Surat untuk Capaian Hafalan, Jadwal Mengaji & Data Santri',
          icon: FileSpreadsheet,
        },
        {
          id: 'backup' as NavTab,
          title: 'Cadangan Offline & Kop Surat',
          desc: 'Unduh/pulihkan file cadangan lokal serta atur Logo & Kop Surat resmi',
          icon: HardDriveDownload,
        },
      ],
    },
  ];

  const handleTestSound = () => {
    playAlarmChime(db.profile.alarmVolume);
    window.setTimeout(() => {
      speakIndonesian(
        `Assalamualaikum ${db.profile.nickName}, suara pengingat mengaji Al-Qur'an Santri Ngaji aktif dan siap digunakan.`,
        db.profile.alarmVolume,
        db.profile.voiceRate
      );
    }, 550);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">Menu Lainnya</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            {db.branding.appName} · v{db.installedAppVersion}
          </p>
        </div>
        <PWAInstallButton compact />
      </div>

      {sections.map((section) => (
        <div key={section.heading} className="space-y-2">
          <h2 className="text-xs font-semibold text-slate-500 px-1">{section.heading}</h2>
          <div className="rounded-2xl bg-white border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
            {section.items.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 text-left transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{item.title}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Qori Murottal Al-Qur'an Selector */}
      {onSelectQori && (
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 className="text-xs font-semibold text-slate-500">
              Pilihan Qori Suara Murottal Al-Qur&apos;an
            </h2>
            <span className="text-xs text-emerald-800 font-medium">
              Aktif: {QORI_CATALOG.find((q) => q.id === activeQoriId)?.shortName}
            </span>
          </div>
          <div className="rounded-2xl bg-white border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
            {QORI_CATALOG.map((qori) => {
              const isSelected = activeQoriId === qori.id;
              const isPreviewing = previewingQoriId === qori.id;
              return (
                <div
                  key={qori.id}
                  className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                    isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onSelectQori(qori.id)}
                    className="flex-1 flex items-center gap-3 min-w-0 text-left min-h-[44px]"
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                        isSelected
                          ? 'bg-emerald-800 border-emerald-800 text-white'
                          : 'bg-slate-100 border-slate-200 text-slate-600'
                      }`}
                    >
                      {isSelected ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Headphones className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{qori.name}</p>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {qori.origin} · {qori.style}
                      </p>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePreviewQori(qori.id)}
                    className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                      isPreviewing && previewStatus !== 'error'
                        ? 'bg-emerald-800 border-emerald-800 text-white'
                        : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-700'
                    }`}
                    title={`Dengarkan contoh lantunan ${qori.shortName}`}
                  >
                    {isPreviewing && previewStatus === 'loading' ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Memuat
                      </>
                    ) : isPreviewing && previewStatus === 'playing' ? (
                      <>
                        <Square className="w-3.5 h-3.5" />
                        Stop
                      </>
                    ) : (
                      <>
                        <Play className="w-3.5 h-3.5" />
                        Tes Suara
                      </>
                    )}
                  </button>
                </div>
              );
            })}
          </div>
          {previewStatus === 'error' && (
            <p className="text-xs text-amber-800 px-1">
              Suara murottal tidak dapat dimuat saat ini. Pastikan perangkat terhubung ke internet.
            </p>
          )}
        </div>
      )}

      {/* Theme Selector */}
      {onSelectTheme && (
        <div className="space-y-2">
          <h2 className="text-xs font-semibold text-slate-500 px-1">Pilih Tema Tampilan</h2>
          <ThemePicker
            currentTheme={db.profile.theme}
            onSelectTheme={onSelectTheme}
            variant="cards"
          />
        </div>
      )}

      {/* Device Settings & Account */}
      <div className="space-y-2">
        <h2 className="text-xs font-semibold text-slate-500 px-1">Pengaturan Perangkat &amp; Akun</h2>
        <div className="rounded-2xl bg-white border border-slate-200/90 divide-y divide-slate-100 overflow-hidden">
          <button
            type="button"
            onClick={onOpenProfile}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 text-left"
          >
            <div className="flex items-center gap-3.5">
              {db.profile.photoDataUrl ? (
                <img
                  src={db.profile.photoDataUrl}
                  alt={db.profile.fullName}
                  className="w-10 h-10 rounded-xl object-cover border border-emerald-200 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
                  <UserCog className="w-5 h-5" />
                </div>
              )}
              <div>
                <p className="text-sm font-semibold text-slate-900">Biodata &amp; Halaqah</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {db.profile.fullName} · {db.classes.length} halaqah aktif
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          <button
            type="button"
            onClick={handleTestSound}
            className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 text-left"
          >
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                <Volume2 className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">Uji Suara Pengingat Mengaji</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Tes nada bel &amp; suara Bahasa Indonesia di perangkat ini
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
          </button>

          {authUser ? (
            <div className="px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-emerald-50/40">
              <div className="flex items-center gap-3.5 min-w-0">
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={authUser.displayName || 'Akun'}
                    referrerPolicy="no-referrer"
                    className="w-10 h-10 rounded-full object-cover border border-emerald-200 shrink-0"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-emerald-800 text-white flex items-center justify-center font-bold shrink-0">
                    {(authUser.displayName || authUser.email || 'S')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900 truncate">
                    Akun Google: {authUser.email}
                  </p>
                  <p className="text-xs text-emerald-800 mt-0.5">
                    {cloudSyncStatus === 'syncing'
                      ? 'Sedang menyinkronkan ke Cloud...'
                      : cloudSyncStatus === 'offline'
                        ? 'Sedang Offline · Perubahan disimpan lokal'
                        : 'Data hafalan & mushaf tersinkron lintas perangkat'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {onSyncCloud && (
                  <button
                    type="button"
                    onClick={onSyncCloud}
                    disabled={cloudSyncStatus === 'syncing'}
                    className="min-h-[38px] px-3 rounded-xl bg-white border border-emerald-200 hover:bg-emerald-50 text-emerald-900 text-xs font-semibold inline-flex items-center gap-1.5"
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
                    className="min-h-[38px] px-3 rounded-xl bg-white border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Ganti Akun
                  </button>
                )}
              </div>
            </div>
          ) : (
            offlineGuestMode &&
            onLoginGoogle && (
              <button
                type="button"
                onClick={onLoginGoogle}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 hover:bg-emerald-50/60 text-left"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                    <Cloud className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-emerald-950">
                      Masuk / Daftar dengan Akun Google
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Simpan &amp; sinkronkan capaian hafalan ke cloud lintas perangkat
                    </p>
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0">
                  <LogIn className="w-3.5 h-3.5" />
                  Masuk
                </span>
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
};
