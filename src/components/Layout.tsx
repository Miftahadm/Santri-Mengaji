import React from 'react';
import {
  Award,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Cloud,
  CloudOff,
  FileSpreadsheet,
  HardDriveDownload,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  RefreshCw,
  UserCog,
  Users,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { AppDatabase, AppTheme, NavTab } from '../types';
import { CloudSyncState } from '../utils/cloudSync';
import { BrandLogo } from './BrandLogo';
import { NarutoThemeFX } from './NarutoThemeFX';
import { OfflineIndicator, PWAInstallButton } from './PWAInstallButton';
import { ThemePicker } from './ThemePicker';

interface LayoutProps {
  db: AppDatabase;
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenProfileModal: () => void;
  onSelectTheme?: (theme: AppTheme) => void;
  authUser?: User | null;
  offlineGuestMode?: boolean;
  cloudSyncStatus?: CloudSyncState;
  onSyncCloud?: () => void;
  onSwitchAccount?: () => void;
  onLoginGoogle?: () => void;
  children: React.ReactNode;
}

const PAGE_TITLES: Record<NavTab, string> = {
  dashboard: 'Beranda Santri Ngaji',
  quran: "Al-Qur'an Naskh Utsmani",
  hafalan: 'Data Capaian Hafalan',
  schedule: 'Jadwal & Alarm Suara',
  students: 'Data Santri Ngaji',
  reports: 'Ekspor PDF & Excel Resmi',
  backup: 'Cadangan & Kop Surat',
  more: 'Menu Lainnya',
};

const SIDEBAR_GROUPS: Array<{
  heading: string;
  items: Array<{ id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }>;
}> = [
  {
    heading: "Mengaji Al-Qur'an",
    items: [
      { id: 'dashboard', label: 'Beranda Santri Ngaji', icon: Home },
      { id: 'quran', label: "Al-Qur'an Naskh Utsmani", icon: BookOpen },
      { id: 'hafalan', label: 'Data Capaian Hafalan', icon: Award },
      { id: 'schedule', label: 'Jadwal & Alarm Suara', icon: CalendarDays },
    ],
  },
  {
    heading: 'Halaqah & Laporan Resmi',
    items: [
      { id: 'students', label: 'Data Santri Ngaji', icon: Users },
      { id: 'reports', label: 'Ekspor PDF & Excel Resmi', icon: FileSpreadsheet },
      { id: 'backup', label: 'Cadangan & Kop Surat', icon: HardDriveDownload },
    ],
  },
];

const MOBILE_BOTTOM_TABS: Array<{
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Beranda', icon: Home },
  { id: 'quran', label: "Al-Qur'an", icon: BookOpen },
  { id: 'hafalan', label: 'Hafalan', icon: Award },
  { id: 'schedule', label: 'Jadwal', icon: CalendarDays },
  { id: 'more', label: 'Lainnya', icon: LayoutGrid },
];

export const Layout: React.FC<LayoutProps> = ({
  db,
  activeTab,
  onSelectTab,
  onOpenProfileModal,
  onSelectTheme,
  authUser,
  offlineGuestMode,
  cloudSyncStatus = 'idle',
  onSyncCloud,
  onSwitchAccount,
  onLoginGoogle,
  children,
}) => {
  const isMoreSection = ['more', 'students', 'reports', 'backup'].includes(activeTab);

  return (
    <div className="min-h-screen bg-app-canvas text-slate-900 flex relative">
      {db.profile.theme === 'naruto' && <NarutoThemeFX />}

      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 lg:fixed lg:inset-y-0 bg-white border-r border-slate-200/90 z-30">
        <div className="px-5 py-4 border-b border-slate-200/80 flex items-center gap-3">
          <BrandLogo logoDataUrl={db.branding.logoDataUrl} size="md" />
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-slate-900 truncate leading-tight">
              {db.branding.appName}
            </h1>
            <p className="text-xs text-slate-500 truncate mt-0.5">
              v{db.installedAppVersion} · Offline-First PWA
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Navigasi utama">
          {SIDEBAR_GROUPS.map((group) => (
            <div key={group.heading}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400 tracking-wide">
                {group.heading}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-emerald-800 text-white shadow-xs'
                          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-200/80 space-y-2.5">
          {onSelectTheme && (
            <div className="space-y-1.5">
              <p className="text-[11px] font-semibold text-slate-500 px-0.5">Tema Tampilan</p>
              <ThemePicker
                currentTheme={db.profile.theme}
                onSelectTheme={onSelectTheme}
                variant="compact"
              />
            </div>
          )}

          <PWAInstallButton />

          {authUser ? (
            <div className="rounded-xl bg-emerald-50/70 border border-emerald-200/80 p-2.5 space-y-2">
              <div className="flex items-center gap-2 min-w-0">
                {authUser.photoURL ? (
                  <img
                    src={authUser.photoURL}
                    alt={authUser.displayName || authUser.email || 'Akun'}
                    referrerPolicy="no-referrer"
                    className="w-7 h-7 rounded-full object-cover border border-emerald-300 shrink-0"
                  />
                ) : (
                  <div className="w-7 h-7 rounded-full bg-emerald-800 text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {(authUser.displayName || authUser.email || 'S')[0].toUpperCase()}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold text-slate-900 truncate">
                    {authUser.email}
                  </p>
                  <p className="text-[10px] text-emerald-800 inline-flex items-center gap-1">
                    {cloudSyncStatus === 'syncing' ? (
                      <>
                        <RefreshCw className="w-3 h-3 animate-spin" /> Menyinkronkan...
                      </>
                    ) : cloudSyncStatus === 'offline' ? (
                      <>
                        <CloudOff className="w-3 h-3 text-amber-700" /> Offline · Lokal
                      </>
                    ) : cloudSyncStatus === 'error' ? (
                      <>
                        <CloudOff className="w-3 h-3 text-rose-700" /> Perlu Sinkron
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Cloud Tersinkron
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {onSyncCloud && (
                  <button
                    type="button"
                    onClick={onSyncCloud}
                    disabled={cloudSyncStatus === 'syncing'}
                    className="min-h-[30px] px-2 rounded-lg bg-white border border-emerald-200 hover:bg-emerald-100/70 text-[11px] font-semibold text-emerald-900 inline-flex items-center justify-center gap-1"
                  >
                    <RefreshCw
                      className={`w-3 h-3 ${cloudSyncStatus === 'syncing' ? 'animate-spin' : ''}`}
                    />
                    Sinkron
                  </button>
                )}
                {onSwitchAccount && (
                  <button
                    type="button"
                    onClick={onSwitchAccount}
                    className="min-h-[30px] px-2 rounded-lg bg-white border border-slate-200 hover:bg-rose-50 hover:border-rose-200 hover:text-rose-800 text-[11px] font-semibold text-slate-700 inline-flex items-center justify-center gap-1"
                  >
                    <LogOut className="w-3 h-3" />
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
                className="w-full min-h-[36px] px-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                Masuk Akun Google
              </button>
            )
          )}

          <button
            type="button"
            onClick={onOpenProfileModal}
            className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left transition-colors"
          >
            {db.profile.photoDataUrl ? (
              <img
                src={db.profile.photoDataUrl}
                alt={db.profile.fullName}
                className="w-8 h-8 rounded-lg object-cover border border-emerald-200 shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                <UserCog className="w-4 h-4" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 truncate">{db.profile.nickName}</p>
              <p className="text-[11px] text-slate-500 truncate">{db.profile.schoolName}</p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 lg:pl-68 flex flex-col min-w-0 relative z-10">
        {/* Compact Mobile Top App Bar (52px) */}
        <header className="lg:hidden sticky top-0 z-30 h-[52px] bg-white/95 backdrop-blur-md border-b border-slate-200/80 px-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <BrandLogo logoDataUrl={db.branding.logoDataUrl} size="sm" />
            <span className="text-sm font-bold text-slate-900 truncate">
              {activeTab === 'dashboard' ? db.branding.appName : PAGE_TITLES[activeTab]}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {authUser && onSyncCloud ? (
              <button
                type="button"
                onClick={onSyncCloud}
                className="w-9 h-9 rounded-xl flex items-center justify-center text-emerald-800 hover:bg-emerald-50"
                title={`Akun: ${authUser.email} · Klik untuk sinkron cloud`}
                aria-label="Sinkronisasi Cloud Akun Google"
              >
                {cloudSyncStatus === 'syncing' ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : cloudSyncStatus === 'offline' ? (
                  <CloudOff className="w-4 h-4 text-amber-700" />
                ) : (
                  <Cloud className="w-4 h-4" />
                )}
              </button>
            ) : (
              offlineGuestMode &&
              onLoginGoogle && (
                <button
                  type="button"
                  onClick={onLoginGoogle}
                  className="px-2.5 py-1.5 rounded-lg bg-emerald-800 text-white text-[11px] font-semibold inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Masuk
                </button>
              )
            )}
            <PWAInstallButton compact />
            <button
              type="button"
              onClick={onOpenProfileModal}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-slate-600 hover:bg-slate-100 overflow-hidden"
              aria-label="Biodata & Pengaturan Halaqah"
            >
              {db.profile.photoDataUrl ? (
                <img
                  src={db.profile.photoDataUrl}
                  alt={db.profile.fullName}
                  className="w-7 h-7 rounded-lg object-cover border border-emerald-200"
                />
              ) : authUser?.photoURL ? (
                <img
                  src={authUser.photoURL}
                  alt={authUser.displayName || 'Akun'}
                  referrerPolicy="no-referrer"
                  className="w-7 h-7 rounded-full object-cover border border-emerald-200"
                />
              ) : (
                <UserCog className="w-5 h-5" />
              )}
            </button>
          </div>
        </header>

        {/* Primary Content Container */}
        <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 pb-24 lg:pb-10">
          {children}
        </main>
      </div>

      {/* Mobile Fixed Bottom Tab Bar (60px) */}
      <nav
        aria-label="Navigasi bawah"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 pb-safe"
      >
        <div className="grid grid-cols-5 h-[60px]">
          {MOBILE_BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = tab.id === 'more' ? isMoreSection : activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onSelectTab(tab.id)}
                className={`flex flex-col items-center justify-center gap-0.5 transition-colors ${
                  active ? 'text-emerald-800' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.3]' : 'stroke-[1.8]'}`} />
                <span className={`text-[10px] leading-tight ${active ? 'font-bold' : 'font-medium'}`}>
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      <OfflineIndicator />
    </div>
  );
};
