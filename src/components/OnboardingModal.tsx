import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Camera,
  Check,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
  User,
  Volume2,
  X,
} from 'lucide-react';
import { ClassRoom, Gender, TeacherProfile } from '../types';
import { DEFAULT_QURAN_SUBJECTS } from '../data/defaultData';
import { playAlarmChime, requestNotificationPermission, speakIndonesian } from '../utils/audioAlarm';

async function readAndCompressProfileImage(file: File, maxDim = 480): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.onload = () => {
      const result = String(reader.result || '');
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(result);
          return;
        }
        ctx.drawImage(img, 0, 0, w, h);
        const mime = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        resolve(canvas.toDataURL(mime, 0.88));
      };
      img.onerror = () => resolve(result);
      img.src = result;
    };
    reader.readAsDataURL(file);
  });
}

interface OnboardingModalProps {
  open: boolean;
  profile: TeacherProfile;
  classes: ClassRoom[];
  onClose: () => void;
  onSave: (profile: TeacherProfile, classes: ClassRoom[]) => void;
}

const LEVELS = [
  'Halaqah 1',
  'Halaqah 2',
  'Halaqah 3',
  'Halaqah 4',
  'Halaqah 5',
  'Halaqah 6',
  'Halaqah 7',
  'Halaqah 8',
  'Halaqah 9',
  'Halaqah 10',
  'Halaqah 11',
  'Halaqah 12',
  'Kelas 7',
  'Kelas 8',
  'Kelas 9',
];

const ROMBELS = ['Tanpa rombel', 'A', 'B', 'C', 'D', 'Putra', 'Putri'];

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  open,
  profile,
  classes,
  onClose,
  onSave,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [fullName, setFullName] = useState(profile.fullName);
  const [nickName, setNickName] = useState(profile.nickName);
  const [gender, setGender] = useState<Gender>(profile.gender);
  const [nipNiy, setNipNiy] = useState(profile.nipNiy);
  const [schoolName, setSchoolName] = useState(profile.schoolName);
  const [academicYear, setAcademicYear] = useState(profile.academicYear);
  const [semester, setSemester] = useState<'Ganjil' | 'Genap'>(profile.semester);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(profile.photoDataUrl || null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);

  const [classList, setClassList] = useState<ClassRoom[]>(classes);
  const [selectedLevel, setSelectedLevel] = useState<string>('Halaqah 7');
  const [customRombel, setCustomRombel] = useState('');
  const [notifStatus, setNotifStatus] = useState<'default' | 'granted' | 'denied'>(
    typeof Notification !== 'undefined' ? Notification.permission : profile.notificationPermission
  );

  useEffect(() => {
    if (!open) return;
    setStep(1);
    setFullName(profile.fullName);
    setNickName(profile.nickName);
    setGender(profile.gender);
    setNipNiy(profile.nipNiy);
    setSchoolName(profile.schoolName);
    setAcademicYear(profile.academicYear);
    setSemester(profile.semester);
    setPhotoDataUrl(profile.photoDataUrl || null);
    setPhotoError(null);
    setClassList(classes);
    setNotifStatus(
      typeof Notification !== 'undefined' ? Notification.permission : profile.notificationPermission
    );
  }, [open, profile, classes]);

  if (!open) return null;

  const hasClass = (level: string, rombel: string) => {
    const cleanRombel = rombel === 'Tanpa rombel' ? '' : rombel;
    return classList.some((c) => c.level === level && c.rombel === cleanRombel);
  };

  const toggleClass = (level: string, rombel: string) => {
    const cleanRombel = rombel === 'Tanpa rombel' ? '' : rombel;
    const exists = classList.find((c) => c.level === level && c.rombel === cleanRombel);
    if (exists) {
      if (classList.length <= 1) return;
      setClassList((prev) => prev.filter((c) => c.id !== exists.id));
    } else {
      const displayName = cleanRombel
        ? `${level}${cleanRombel.length === 1 ? '' : ' '}${cleanRombel}`
        : level;
      setClassList((prev) => [
        ...prev,
        {
          id: `cls_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          level,
          rombel: cleanRombel,
          name: displayName,
          subjects: [...DEFAULT_QURAN_SUBJECTS],
        },
      ]);
    }
  };

  const handleAddCustomRombel = () => {
    const trimmed = customRombel.trim();
    if (!trimmed) return;
    if (!hasClass(selectedLevel, trimmed)) {
      toggleClass(selectedLevel, trimmed);
    }
    setCustomRombel('');
  };

  const handleEnableNotification = async () => {
    const res = await requestNotificationPermission();
    setNotifStatus(res);
  };

  const handleTestVoice = () => {
    playAlarmChime(0.9);
    window.setTimeout(() => {
      speakIndonesian(
        `${nickName || fullName || 'Ustadz'}, lima menit lagi waktunya mengaji Al-Qur'an bersama ${
          classList[0]?.name || 'Halaqah 7A'
        }.`,
        0.9,
        1.0
      );
    }, 550);
  };

  const handlePhotoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setPhotoError('Pilih file gambar (JPG, PNG, atau WEBP).');
      e.target.value = '';
      return;
    }
    try {
      setPhotoError(null);
      const dataUrl = await readAndCompressProfileImage(file, 480);
      setPhotoDataUrl(dataUrl);
    } catch {
      setPhotoError('Gagal memuat foto profil.');
    }
    e.target.value = '';
  };

  const handleFinish = () => {
    const updatedProfile: TeacherProfile = {
      ...profile,
      fullName: fullName.trim() || profile.fullName,
      nickName: nickName.trim() || fullName.trim() || profile.nickName,
      gender,
      nipNiy: nipNiy.trim(),
      schoolName: schoolName.trim() || 'Sekolah Terpadu Pesantren Trubus Iman',
      academicYear: academicYear.trim() || '2026/2027',
      semester,
      photoDataUrl: photoDataUrl || null,
      onboardingCompleted: true,
      notificationPermission: notifStatus,
    };
    onSave(updatedProfile, classList);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="w-full max-w-xl rounded-3xl bg-white border border-slate-200 shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-6 py-4 bg-emerald-900 text-white">
          <div>
            <p className="text-xs text-emerald-200">Langkah {step} dari 3</p>
            <h2 className="text-lg font-semibold">
              {step === 1
                ? 'Biodata Pembimbing & Sekolah Terpadu'
                : step === 2
                  ? 'Pilih Halaqah & Kelas Mengaji'
                  : 'Pengaturan Alarm Mengaji & Suara'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-emerald-100 hover:bg-white/10"
            aria-label="Tutup pengaturan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 max-h-[72vh] overflow-y-auto space-y-5">
          {step === 1 && (
            <>
              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4">
                <label className="block text-xs font-semibold text-slate-700 mb-2.5">
                  Foto Profil Pembimbing / Musyrif Tahfidz
                </label>
                <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                  <div className="relative w-20 h-20 rounded-2xl border-2 border-emerald-700/25 bg-white overflow-hidden flex items-center justify-center shrink-0 shadow-xs">
                    {photoDataUrl ? (
                      <img
                        src={photoDataUrl}
                        alt={fullName || 'Foto Profil'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center text-emerald-800/70">
                        <User className="w-8 h-8" />
                        <span className="text-[10px] font-semibold mt-0.5">Foto</span>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 space-y-2">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Unggah foto profil (JPG, PNG, WEBP). Tersimpan otomatis di perangkat untuk
                      identitas pembimbing atau murid.
                    </p>
                    <input
                      ref={photoInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoFileChange}
                      className="hidden"
                    />
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="min-h-[38px] px-3.5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                      >
                        {photoDataUrl ? (
                          <>
                            <Camera className="w-3.5 h-3.5" />
                            Ganti Foto
                          </>
                        ) : (
                          <>
                            <Upload className="w-3.5 h-3.5" />
                            Pilih Foto
                          </>
                        )}
                      </button>
                      {photoDataUrl && (
                        <button
                          type="button"
                          onClick={() => setPhotoDataUrl(null)}
                          className="min-h-[38px] px-3 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Hapus
                        </button>
                      )}
                    </div>
                    {photoError && (
                      <p className="text-xs text-rose-700 font-medium">{photoError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Nama Lengkap Musyrif / Pembimbing
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Contoh: Miftahur Rosyidin, S.Sy, S.H.I"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 text-sm focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Nama Panggilan (untuk sapaan &amp; suara alarm mengaji)
                </label>
                <input
                  type="text"
                  value={nickName}
                  onChange={(e) => setNickName(e.target.value)}
                  placeholder="Contoh: Ustadz Miftah"
                  className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 text-sm focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">
                  Jenis Kelamin
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setGender('L')}
                    className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                      gender === 'L'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Laki-laki
                  </button>
                  <button
                    type="button"
                    onClick={() => setGender('P')}
                    className={`min-h-[44px] rounded-xl border text-sm font-medium transition-colors ${
                      gender === 'P'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Perempuan
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    NIY / ID Pembimbing (opsional)
                  </label>
                  <input
                    type="text"
                    value={nipNiy}
                    onChange={(e) => setNipNiy(e.target.value)}
                    placeholder="NIY. 2011.04.018"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 text-sm focus:border-emerald-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Nama Sekolah Terpadu / Unit
                  </label>
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    placeholder="Sekolah Terpadu Pesantren Trubus Iman"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 text-sm focus:border-emerald-700 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Tahun Pelajaran
                  </label>
                  <input
                    type="text"
                    value={academicYear}
                    onChange={(e) => setAcademicYear(e.target.value)}
                    placeholder="2026/2027"
                    className="w-full min-h-[44px] rounded-xl border border-slate-200 px-3.5 text-sm font-mono focus:border-emerald-700 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1.5">
                    Semester Aktif
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Ganjil', 'Genap'] as const).map((sem) => (
                      <button
                        key={sem}
                        type="button"
                        onClick={() => setSemester(sem)}
                        className={`min-h-[44px] rounded-xl border text-sm font-medium ${
                          semester === sem
                            ? 'border-emerald-700 bg-emerald-50 text-emerald-900'
                            : 'border-slate-200 text-slate-600'
                        }`}
                      >
                        {sem}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <p className="text-xs font-medium text-slate-600 mb-2">
                  Pilih Jenjang / Kelompok Halaqah Mengaji
                </p>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {LEVELS.map((lvl) => {
                    const countInLevel = classList.filter((c) => c.level === lvl).length;
                    const active = selectedLevel === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSelectedLevel(lvl)}
                        className={`min-h-[42px] rounded-xl border px-2 text-xs font-medium transition-colors flex items-center justify-center gap-1 ${
                          active
                            ? 'border-emerald-700 bg-emerald-800 text-white'
                            : countInLevel > 0
                              ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {countInLevel > 0 && <Check className="w-3.5 h-3.5 shrink-0" />}
                        <span className="truncate">{lvl}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 space-y-3">
                <p className="text-xs font-semibold text-slate-700">
                  Rombel / Kelompok untuk {selectedLevel}
                </p>
                <div className="flex flex-wrap gap-2">
                  {ROMBELS.map((r) => {
                    const checked = hasClass(selectedLevel, r);
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggleClass(selectedLevel, r)}
                        className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-medium transition-colors flex items-center gap-1.5 ${
                          checked
                            ? 'border-emerald-700 bg-emerald-700 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                        <span>{r}</span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2 pt-1">
                  <input
                    type="text"
                    value={customRombel}
                    onChange={(e) => setCustomRombel(e.target.value)}
                    placeholder="Kelompok lain (mis. Tahfidz Pagi, Juz 30)"
                    className="flex-1 min-h-[42px] rounded-xl border border-slate-200 bg-white px-3 text-sm focus:border-emerald-700 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomRombel}
                    className="min-h-[42px] px-4 rounded-xl bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4" />
                    Tambah
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs font-medium text-slate-600 mb-2">
                  Halaqah / Kelas Aktif ({classList.length})
                </p>
                <div className="flex flex-wrap gap-2">
                  {classList.map((cls) => (
                    <span
                      key={cls.id}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-medium text-emerald-900"
                    >
                      {cls.name}
                      {classList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setClassList((prev) => prev.filter((c) => c.id !== cls.id))}
                          className="text-emerald-700 hover:text-rose-700"
                          aria-label={`Hapus ${cls.name}`}
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
              </div>
            </>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
                    <Bell className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">Notifikasi Jadwal Mengaji</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Supaya pengingat halaqah muncul tepat pada waktunya.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleEnableNotification}
                  className={`min-h-[40px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 ${
                    notifStatus === 'granted'
                      ? 'bg-emerald-100 text-emerald-900'
                      : 'bg-emerald-800 text-white hover:bg-emerald-900'
                  }`}
                >
                  {notifStatus === 'granted' ? 'Diizinkan' : 'Izinkan'}
                </button>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-800 flex items-center justify-center shrink-0">
                    <Volume2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-900">
                      Suara Bahasa Indonesia (TTS)
                    </h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Alarm akan menyapa: “{nickName || 'Ustadz Miftah'}, lima menit lagi waktunya
                      mengaji Al-Qur&apos;an...”
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleTestVoice}
                  className="min-h-[40px] px-3.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-800 whitespace-nowrap shrink-0"
                >
                  Uji Suara
                </button>
              </div>

              <div className="rounded-2xl bg-emerald-50/70 border border-emerald-200/80 p-4 flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
                <p className="text-xs text-emerald-950 leading-relaxed">
                  <strong>Data Tersimpan Offline di Perangkat:</strong> Seluruh mushaf Utsmani,
                  jadwal halaqah, dan capaian hafalan santri tersimpan aman di perangkat Anda dan
                  dapat dicadangkan kapan saja.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              className="min-h-[44px] px-4 rounded-xl border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Kembali
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
              className="min-h-[44px] px-6 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
            >
              Lanjut
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="min-h-[44px] px-6 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold transition-colors"
            >
              Simpan &amp; Mulai Pakai
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
