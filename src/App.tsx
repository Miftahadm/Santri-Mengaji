/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import { AppTheme, NavTab, QoriId, ScheduleItem } from './types';
import { getTodayDayOfWeek } from './data/defaultData';
import { SURAH_CATALOG } from './data/quranUthmaniData';
import { useAppStore } from './hooks/useAppStore';
import { useTeacherAuth } from './hooks/useTeacherAuth';
import { buildAlarmSpeechText, sendBrowserNotification } from './utils/audioAlarm';
import { applyThemeToDocument, getStoredAppTheme } from './utils/theme';
import { AuthScreen } from './components/AuthScreen';
import { Layout } from './components/Layout';
import { AlarmModal } from './components/AlarmModal';
import { OnboardingModal } from './components/OnboardingModal';
import { DashboardPage } from './pages/DashboardPage';
import { QuranUthmaniPage } from './pages/QuranUthmaniPage';
import { HafalanPage } from './pages/HafalanPage';
import { SchedulePage } from './pages/SchedulePage';
import { StudentsPage } from './pages/StudentsPage';
import { ReportsPage } from './pages/ReportsPage';
import { BackupPage } from './pages/BackupPage';
import { MoreMenuPage } from './pages/MoreMenuPage';

export default function App() {
  const {
    authReady,
    user,
    offlineGuestMode,
    authLoading,
    authError,
    loginWithGoogle,
    enterOfflineMode,
    logout,
  } = useTeacherAuth();

  const {
    db,
    loaded,
    cloudSyncStatus,
    cloudSyncError,
    lastCloudSyncAt,
    isNewAccountCreated,
    syncNowWithCloud,
    updateDb,
    replaceDb,
    dismissNewAccountNotice,
  } = useAppStore({ authReady, user, offlineGuestMode });

  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [profileModalOpen, setProfileModalOpen] = useState(false);
  const [activeAlarm, setActiveAlarm] = useState<ScheduleItem | null>(null);
  const [hafalanDraftSurah, setHafalanDraftSurah] = useState<{
    surahNumber: number;
    ayahNumber: number;
  } | null>(null);

  const triggeredKeyRef = useRef<Set<string>>(new Set());
  const snoozeTimerRef = useRef<number | null>(null);

  // Apply cached theme on startup & register PWA Service Worker for offline caching
  useEffect(() => {
    applyThemeToDocument(getStoredAppTheme());
    try {
      registerSW({ immediate: true });
    } catch {
      // Safe fallback in environments where service worker registration is restricted
    }
  }, []);

  // Background real-time Mengaji schedule alarm watcher (checks every 15 seconds)
  useEffect(() => {
    if (!loaded || !db.profile.alarmSoundEnabled) return;

    const checkAlarms = () => {
      const now = new Date();
      const todayDow = getTodayDayOfWeek(now);
      const nowTotalMinutes = now.getHours() * 60 + now.getMinutes();
      const dayStamp = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;

      for (const item of db.schedules) {
        if (!item.active || item.dayOfWeek !== todayDow) continue;
        const [h, m] = item.startTime.split(':').map(Number);
        if (Number.isNaN(h) || Number.isNaN(m)) continue;

        const targetMinute = h * 60 + m - item.alarmLeadMinutes;
        const triggerKey = `${dayStamp}_${item.id}_${targetMinute}`;

        if (nowTotalMinutes === targetMinute && !triggeredKeyRef.current.has(triggerKey)) {
          triggeredKeyRef.current.add(triggerKey);
          setActiveAlarm(item);
          sendBrowserNotification(
            'Pengingat Jadwal Mengaji · Santri Ngaji',
            buildAlarmSpeechText(item, db.profile)
          );
          break;
        }
      }
    };

    const intervalId = window.setInterval(checkAlarms, 15000);
    return () => window.clearInterval(intervalId);
  }, [loaded, db.schedules, db.profile]);

  useEffect(() => {
    return () => {
      if (snoozeTimerRef.current) {
        window.clearTimeout(snoozeTimerRef.current);
      }
    };
  }, []);

  const handleSnoozeAlarm = (minutes: number) => {
    const snoozedItem = activeAlarm;
    setActiveAlarm(null);
    if (!snoozedItem) return;
    if (snoozeTimerRef.current) window.clearTimeout(snoozeTimerRef.current);
    snoozeTimerRef.current = window.setTimeout(() => {
      setActiveAlarm(snoozedItem);
    }, minutes * 60 * 1000);
  };

  const handleSelectTheme = (theme: AppTheme) => {
    applyThemeToDocument(theme);
    updateDb((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        theme,
      },
    }));
  };

  const handleSelectQori = (qoriId: QoriId) => {
    updateDb((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        qoriId,
      },
    }));
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-app-canvas flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-800 mx-auto animate-pulse" />
          <p className="text-sm font-semibold text-slate-700">
            Menyiapkan aplikasi Santri Ngaji...
          </p>
        </div>
      </div>
    );
  }

  if (!user && !offlineGuestMode) {
    return (
      <AuthScreen
        loading={authLoading}
        error={authError}
        onGoogleLogin={() => {
          void loginWithGoogle();
        }}
        onEnterOfflineMode={enterOfflineMode}
      />
    );
  }

  if (!loaded) {
    return (
      <div className="min-h-screen bg-app-canvas flex items-center justify-center p-6">
        <div className="text-center space-y-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-800 mx-auto animate-pulse" />
          <p className="text-sm font-semibold text-slate-700">
            {user
              ? `Menyinkronkan data Santri Ngaji (${user.email || 'Google'})...`
              : 'Memuat data Santri Ngaji dari perangkat...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Layout
        db={db}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onOpenProfileModal={() => setProfileModalOpen(true)}
        onSelectTheme={handleSelectTheme}
        authUser={user}
        offlineGuestMode={offlineGuestMode}
        cloudSyncStatus={cloudSyncStatus}
        onSyncCloud={() => {
          void syncNowWithCloud();
        }}
        onSwitchAccount={() => {
          void logout();
        }}
        onLoginGoogle={() => {
          void loginWithGoogle();
        }}
      >
        {activeTab === 'dashboard' && (
          <DashboardPage
            db={db}
            onNavigate={setActiveTab}
            onTriggerAlarmPreview={(sch) => setActiveAlarm(sch)}
            onOpenProfile={() => setProfileModalOpen(true)}
            onSelectTheme={handleSelectTheme}
            authUser={user}
            offlineGuestMode={offlineGuestMode}
            cloudSyncStatus={cloudSyncStatus}
            cloudSyncError={cloudSyncError}
            lastCloudSyncAt={lastCloudSyncAt}
            isNewAccountCreated={isNewAccountCreated}
            onDismissNewAccount={dismissNewAccountNotice}
            onSyncCloud={() => {
              void syncNowWithCloud();
            }}
            onSwitchAccount={() => {
              void logout();
            }}
            onLoginGoogle={() => {
              void loginWithGoogle();
            }}
          />
        )}

        {activeTab === 'quran' && (
          <QuranUthmaniPage
            db={db}
            onUpdateDb={updateDb}
            onOpenQoriSettings={() => setActiveTab('more')}
            onRecordHafalanFromSurah={(surahNumber, ayahNumber) => {
              setHafalanDraftSurah({ surahNumber, ayahNumber });
              setActiveTab('hafalan');
            }}
          />
        )}

        {activeTab === 'hafalan' && (
          <HafalanPage
            db={db}
            onUpdateDb={updateDb}
            initialSurahNumber={hafalanDraftSurah?.surahNumber ?? null}
            initialAyahNumber={hafalanDraftSurah?.ayahNumber ?? null}
            onOpenSurahInQuran={(surahNumber) => {
              const meta = SURAH_CATALOG.find((s) => s.number === surahNumber);
              updateDb((prev) => ({
                ...prev,
                quranBookmark: {
                  surahNumber,
                  surahName: meta?.nameLatin || `Surah ${surahNumber}`,
                  ayahNumber: 1,
                  juz: meta?.juzStart || prev.quranBookmark?.juz || 30,
                  updatedAt: new Date().toISOString(),
                },
              }));
              setActiveTab('quran');
            }}
          />
        )}

        {activeTab === 'schedule' && (
          <SchedulePage
            db={db}
            onUpdateSchedules={(schedules) => updateDb((prev) => ({ ...prev, schedules }))}
            onTriggerAlarmPreview={(sch) => setActiveAlarm(sch)}
          />
        )}

        {activeTab === 'students' && (
          <StudentsPage
            db={db}
            onUpdateStudents={(students) => updateDb((prev) => ({ ...prev, students }))}
          />
        )}

        {activeTab === 'reports' && <ReportsPage db={db} />}

        {activeTab === 'backup' && (
          <BackupPage
            db={db}
            onMarkBackedUp={() =>
              updateDb((prev) => ({ ...prev, lastBackupAt: new Date().toISOString() }))
            }
            onRestoreDatabase={replaceDb}
            onUpdateDatabase={updateDb}
          />
        )}

        {activeTab === 'more' && (
          <MoreMenuPage
            db={db}
            onNavigate={setActiveTab}
            onOpenProfile={() => setProfileModalOpen(true)}
            onSelectTheme={handleSelectTheme}
            onSelectQori={handleSelectQori}
            authUser={user}
            offlineGuestMode={offlineGuestMode}
            cloudSyncStatus={cloudSyncStatus}
            onSyncCloud={() => {
              void syncNowWithCloud();
            }}
            onSwitchAccount={() => {
              void logout();
            }}
            onLoginGoogle={() => {
              void loginWithGoogle();
            }}
          />
        )}
      </Layout>

      <OnboardingModal
        open={profileModalOpen}
        profile={db.profile}
        classes={db.classes}
        onClose={() => setProfileModalOpen(false)}
        onSave={(profile, classes) =>
          updateDb((prev) => ({
            ...prev,
            profile,
            classes,
          }))
        }
      />

      <AlarmModal
        schedule={activeAlarm}
        profile={db.profile}
        onDismiss={() => setActiveAlarm(null)}
        onSnooze={handleSnoozeAlarm}
      />
    </>
  );
}
