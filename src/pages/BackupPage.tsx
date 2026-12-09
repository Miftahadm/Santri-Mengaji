import React, { useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  FileText,
  HardDrive,
  Image as ImageIcon,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import { AppDatabase } from '../types';
import { createInitialDatabase } from '../data/defaultData';
import { downloadBackupFile, parseBackupFile } from '../utils/storage';
import { BrandLogo } from '../components/BrandLogo';

interface BackupPageProps {
  db: AppDatabase;
  onMarkBackedUp: () => void;
  onRestoreDatabase: (restored: AppDatabase) => void;
  onUpdateDatabase?: (updater: (prev: AppDatabase) => AppDatabase) => void;
}

export const BackupPage: React.FC<BackupPageProps> = ({
  db,
  onMarkBackedUp,
  onRestoreDatabase,
  onUpdateDatabase,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Kop Surat & Branding state
  const [foundationName, setFoundationName] = useState(db.branding.foundationName);
  const [institutionName, setInstitutionName] = useState(db.branding.institutionName);
  const [address, setAddress] = useState(db.branding.address);
  const [contactInfo, setContactInfo] = useState(db.branding.contactInfo);
  const [city, setCity] = useState(db.branding.city);
  const [principalTitle, setPrincipalTitle] = useState(db.branding.principalTitle);
  const [principalName, setPrincipalName] = useState(db.branding.principalName);
  const [principalNip, setPrincipalNip] = useState(db.branding.principalNip);
  const [logoDataUrl, setLogoDataUrl] = useState<string | null>(db.branding.logoDataUrl);

  const handleDownloadBackup = () => {
    try {
      const filename = downloadBackupFile(db);
      onMarkBackedUp();
      setStatusMessage({
        type: 'success',
        text: `File cadangan "${filename}" berhasil disimpan. Simpan di Google Drive atau perangkat lain agar data mengaji tetap aman.`,
      });
    } catch {
      setStatusMessage({
        type: 'error',
        text: 'Gagal membuat file cadangan. Coba ulangi beberapa saat lagi.',
      });
    }
  };

  const handleRestoreFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStatusMessage(null);
    try {
      const restored = await parseBackupFile(file);
      onRestoreDatabase(restored);
      setStatusMessage({
        type: 'success',
        text: `Data dari "${file.name}" berhasil dipulihkan (${restored.students.length} santri, ${restored.hafalanRecords.length} catatan hafalan, ${restored.schedules.length} jadwal mengaji).`,
      });
    } catch (err) {
      setStatusMessage({
        type: 'error',
        text: err instanceof Error ? err.message : 'Gagal memulihkan file cadangan.',
      });
    }
    e.target.value = '';
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatusMessage({ type: 'error', text: 'Pilih file gambar logo (PNG/JPG/WEBP).' });
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setLogoDataUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveKopSurat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!onUpdateDatabase) return;
    onUpdateDatabase((prev) => ({
      ...prev,
      branding: {
        ...prev.branding,
        logoDataUrl,
        foundationName: foundationName.trim() || prev.branding.foundationName,
        institutionName: institutionName.trim() || prev.branding.institutionName,
        address: address.trim(),
        contactInfo: contactInfo.trim(),
        city: city.trim() || 'Indonesia',
        principalTitle: principalTitle.trim() || prev.branding.principalTitle,
        principalName: principalName.trim() || prev.branding.principalName,
        principalNip: principalNip.trim(),
        updatedAt: new Date().toISOString(),
      },
    }));
    setStatusMessage({
      type: 'success',
      text: 'Identitas Kop Surat & Logo Resmi untuk ekspor PDF/Excel berhasil disimpan.',
    });
  };

  const handleResetDemo = () => {
    const fresh = createInitialDatabase();
    onRestoreDatabase(fresh);
    setConfirmReset(false);
    setStatusMessage({
      type: 'success',
      text: 'Seluruh data di perangkat telah diatur ulang ke contoh awal Santri Ngaji.',
    });
  };

  return (
    <div className="space-y-5 max-w-3xl">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Cadangan Data Offline &amp; Pengaturan Kop Surat
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Cadangkan data hafalan &amp; penanda Al-Qur&apos;an secara lokal atau sesuaikan Kop Surat
          ekspor PDF/Excel
        </p>
      </div>

      {/* Status Notice */}
      <div className="rounded-2xl border bg-emerald-50 border-emerald-200/80 text-emerald-950 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-bold">
              {db.lastBackupAt
                ? `Cadangan Terakhir: ${new Date(db.lastBackupAt).toLocaleString('id-ID')}`
                : 'Belum pernah dicadangkan secara manual'}
            </p>
            <p className="text-xs leading-relaxed opacity-90 tabular-nums">
              {db.classes.length} halaqah · {db.students.length} santri ·{' '}
              {(db.hafalanRecords || []).length} setoran hafalan · {db.schedules.length} jadwal
              mengaji.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDownloadBackup}
          className="min-h-[40px] px-4 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 whitespace-nowrap self-start sm:self-center"
        >
          <Download className="w-3.5 h-3.5" />
          Cadangkan Sekarang
        </button>
      </div>

      {statusMessage && (
        <div
          className={`rounded-2xl border p-4 flex items-start gap-3 text-xs sm:text-sm ${
            statusMessage.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
              : 'bg-rose-50 border-rose-300 text-rose-950'
          }`}
        >
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-rose-700 shrink-0 mt-0.5" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Backup & Restore Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4 flex flex-col justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">1. Simpan File Cadangan</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Unduh file cadangan <code>.santringaji.json</code> ke penyimpanan HP atau laptop
                Anda.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleDownloadBackup}
            className="w-full min-h-[44px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Download className="w-4 h-4" />
            Unduh File Cadangan
          </button>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4 flex flex-col justify-between">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">2. Pulihkan dari File</h2>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Muat kembali data mengaji dari file <code>.santringaji.json</code> atau{' '}
                <code>.json</code>.
              </p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,.santringaji.json,.agti.json"
            onChange={handleRestoreFile}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
          >
            <Upload className="w-4 h-4" />
            Pilih File Cadangan
          </button>
        </div>
      </div>

      {/* Kop Surat & Logo Resmi Form */}
      {onUpdateDatabase && (
        <form
          onSubmit={handleSaveKopSurat}
          className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-800 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                3. Pengaturan Kop Surat &amp; Logo Ekspor Resmi
              </h2>
              <p className="text-xs text-slate-500">
                Tampil otomatis di bagian atas dokumen PDF &amp; Excel Capaian Hafalan, Jadwal, dan
                Data Santri.
              </p>
            </div>
          </div>

          <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex flex-col sm:flex-row sm:items-center gap-4">
            <BrandLogo logoDataUrl={logoDataUrl} size="lg" />
            <div className="flex-1 space-y-2">
              <p className="text-xs text-slate-600">
                Logo Lembaga pada Kop Surat PDF (otomatis memakai logo Masjid Al-Aqsha jika belum diubah).
              </p>
              <input
                ref={logoInputRef}
                type="file"
                accept="image/*"
                onChange={handleLogoFileChange}
                className="hidden"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => logoInputRef.current?.click()}
                  className="min-h-[38px] px-3 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  Ganti Logo Kop Surat
                </button>
                {logoDataUrl && (
                  <button
                    type="button"
                    onClick={() => setLogoDataUrl(null)}
                    className="min-h-[38px] px-3 rounded-xl border border-rose-200 bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Pakai Logo Default
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nama Yayasan (Kop Baris 1)
              </label>
              <input
                type="text"
                value={foundationName}
                onChange={(e) => setFoundationName(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Nama Sekolah/Bimbel Terpadu (Kop Baris 2)
              </label>
              <input
                type="text"
                value={institutionName}
                onChange={(e) => setInstitutionName(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Alamat Lengkap
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Kontak / Website / Email
              </label>
              <input
                type="text"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Jabatan Pimpinan (Tanda Tangan)
              </label>
              <input
                type="text"
                value={principalTitle}
                onChange={(e) => setPrincipalTitle(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nama Pimpinan</label>
              <input
                type="text"
                value={principalName}
                onChange={(e) => setPrincipalName(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                NIP / NIY Pimpinan
              </label>
              <input
                type="text"
                value={principalNip}
                onChange={(e) => setPrincipalNip(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Kota Tanda Tangan
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full min-h-[42px] rounded-xl border border-slate-200 px-3 text-xs"
              />
            </div>
          </div>

          <button
            type="submit"
            className="min-h-[44px] px-5 rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-semibold transition-colors"
          >
            Simpan Kop Surat &amp; Logo Resmi
          </button>
        </form>
      )}

      {/* Reset Local Data */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Atur Ulang Data Perangkat</h2>
        <p className="text-xs text-slate-500">
          Mengembalikan aplikasi Santri Ngaji ke data contoh awal. Pastikan Anda sudah menyimpan
          cadangan terlebih dahulu.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[42px] px-4 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-4 h-4" />
            Reset ke Data Awal
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              onClick={handleResetDemo}
              className="min-h-[42px] px-4 rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-xs font-semibold"
            >
              Ya, Reset Data Sekarang
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[42px] px-4 rounded-xl border border-slate-200 text-xs font-medium text-slate-700"
            >
              Batal
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
