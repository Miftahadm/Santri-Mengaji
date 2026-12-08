import React from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  ChevronRight,
  Cloud,
  FileSpreadsheet,
  HardDriveDownload,
  LogIn,
  LogOut,
  RefreshCw,
  UserCog,
  Users,
  Volume2,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { AppDatabase, NavTab } from '../types';
import { CloudSyncState } from '../utils/cloudSync';
import { playAlarmChime, speakIndonesian } from '../utils/audioAlarm';
import { PWAInstallButton } from '../components/PWAInstallButton';

interface MoreMenuPageProps {
  db: AppDatabase;
  onNavigate: (tab: NavTab) => void;
  onOpenProfile: () => void;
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
  authUser,
  offlineGuestMode,
  cloudSyncStatus = 'idle',
  onSyncCloud,
  onSwitchAccount,
  onLoginGoogle,
}) => {
  const sections = [
    {
      heading: "Menu Utama Mengaji Al-Qur'an",
      items: [
        {
          id: 'quran' as NavTab,
          title: "Al-Qur'an Naskh Utsmani (114 Surah)",
          desc: 'Mushaf khat Naskh Utsmani, Latin, terjemahan Indonesia, penanda ayat & Mode Uji Hafalan',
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
