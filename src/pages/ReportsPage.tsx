import React, { useState } from 'react';
import { FileSpreadsheet, FileText, Printer } from 'lucide-react';
import { AppDatabase, PageOrientation, PaperSize } from '../types';
import {
  exportHafalanOfficial,
  exportScheduleOfficial,
  exportStudentsOfficial,
  formatTodayIndonesian,
} from '../utils/exportOfficial';
import { BrandLogo } from '../components/BrandLogo';

interface ReportsPageProps {
  db: AppDatabase;
}

type ReportModule = 'hafalan' | 'schedule' | 'students';

export const ReportsPage: React.FC<ReportsPageProps> = ({ db }) => {
  const [moduleType, setModuleType] = useState<ReportModule>('hafalan');
  const [selectedClassId, setSelectedClassId] = useState<string>('ALL');
  const [paperSize, setPaperSize] = useState<PaperSize>('a4');
  const [orientation, setOrientation] = useState<PageOrientation>('landscape');

  const activeClass =
    selectedClassId === 'ALL'
      ? null
      : db.classes.find((c) => c.id === selectedClassId) || null;

  const runExport = (format: 'pdf' | 'excel') => {
    const opts = { paperSize, orientation, includeSignature: true };

    switch (moduleType) {
      case 'hafalan':
        exportHafalanOfficial({
          format,
          branding: db.branding,
          profile: db.profile,
          classRoom: activeClass,
          records: (db.hafalanRecords || []).filter(
            (r) => !activeClass || r.classId === activeClass.id
          ),
          options: opts,
        });
        break;
      case 'schedule':
        exportScheduleOfficial({
          format,
          branding: db.branding,
          profile: db.profile,
          schedules: db.schedules,
          options: opts,
        });
        break;
      case 'students':
        exportStudentsOfficial({
          format,
          branding: db.branding,
          profile: db.profile,
          classRoom: activeClass,
          students: db.students,
          classes: db.classes,
          options: opts,
        });
        break;
    }
  };

  const MODULE_OPTIONS: Array<{ id: ReportModule; label: string }> = [
    { id: 'hafalan', label: 'Capaian Hafalan' },
    { id: 'schedule', label: 'Jadwal Mengaji' },
    { id: 'students', label: 'Data Santri Ngaji' },
  ];

  const previewTitle =
    moduleType === 'hafalan'
      ? "REKAPITULASI DATA CAPAIAN HAFALAN AL-QUR'AN (SANTRI NGAJI)"
      : moduleType === 'schedule'
        ? "JADWAL MENGAJI AL-QUR'AN & HALAQAH"
        : 'DAFTAR DATA SANTRI NGAJI (MURID SEKOLAH TERPADU)';

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
          Ekspor PDF &amp; Excel Resmi (Santri Ngaji)
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
          Unduh dokumen resmi ber-Kop Surat Sekolah/Bimbel Terpadu Anda untuk Capaian Hafalan,
          Jadwal Mengaji, dan Data Santri Ngaji
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Report Builder Form */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-2">
                Pilih Data yang Diekspor
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {MODULE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setModuleType(opt.id);
                      setOrientation(opt.id === 'hafalan' ? 'landscape' : 'portrait');
                    }}
                    className={`min-h-[44px] px-3 rounded-xl border text-xs font-semibold transition-colors ${
                      moduleType === opt.id
                        ? 'border-emerald-800 bg-emerald-800 text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {(moduleType === 'hafalan' || moduleType === 'students') && (
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Filter Halaqah / Kelas
                </label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedClassId('ALL')}
                    className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold ${
                      selectedClassId === 'ALL'
                        ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    Semua Halaqah
                  </button>
                  {db.classes.map((cls) => (
                    <button
                      key={cls.id}
                      type="button"
                      onClick={() => setSelectedClassId(cls.id)}
                      className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold ${
                        selectedClassId === cls.id
                          ? 'bg-emerald-100 text-emerald-950 border border-emerald-300'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {cls.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Paper & Orientation Options */}
            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Ukuran Kertas PDF
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['a4', 'f4'] as const).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setPaperSize(sz)}
                      className={`min-h-[40px] rounded-xl border text-xs font-semibold uppercase ${
                        paperSize === sz
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {sz === 'f4' ? 'F4 (Folio)' : 'A4'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Orientasi PDF
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: 'portrait' as const, label: 'Potret' },
                    { id: 'landscape' as const, label: 'Lanskap' },
                  ].map((o) => (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => setOrientation(o.id)}
                      className={`min-h-[40px] rounded-xl border text-xs font-semibold ${
                        orientation === o.id
                          ? 'border-emerald-700 bg-emerald-50 text-emerald-950'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {o.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Download Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => runExport('pdf')}
                className="min-h-[48px] rounded-xl bg-rose-700 hover:bg-rose-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <FileText className="w-4 h-4" />
                Unduh PDF Resmi ({paperSize.toUpperCase()})
              </button>
              <button
                type="button"
                onClick={() => runExport('excel')}
                className="min-h-[48px] rounded-xl bg-emerald-800 hover:bg-emerald-900 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Unduh Excel Resmi (.xlsx)
              </button>
            </div>
          </div>
        </div>

        {/* Right: Live Official Letterhead Preview */}
        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-white border border-slate-200/90 p-5 space-y-4 sticky top-6">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-slate-500">Pratinjau Format Resmi Sekolah</p>
              <span className="inline-flex items-center gap-1 text-[11px] font-mono text-slate-400">
                <Printer className="w-3.5 h-3.5" />
                {paperSize.toUpperCase()} · {orientation === 'portrait' ? 'Potret' : 'Lanskap'}
              </span>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs text-[10px] text-slate-800 space-y-3">
              {/* Mini Official Kop Surat */}
              <div className="flex items-center gap-3 pb-2.5 border-b-2 border-emerald-900">
                <BrandLogo logoDataUrl={db.branding.logoDataUrl} size="md" />
                <div className="flex-1 text-center leading-tight">
                  <p className="font-bold text-[9px] text-slate-700 uppercase">
                    {db.branding.foundationName}
                  </p>
                  <p className="font-bold text-xs text-emerald-900 uppercase mt-0.5">
                    {db.branding.institutionName}
                  </p>
                  <p className="text-[8px] text-slate-500 mt-0.5">{db.branding.address}</p>
                </div>
              </div>

              <p className="text-center font-bold text-[11px] text-slate-900 pt-1">
                {previewTitle}
              </p>

              <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-600">
                <p>
                  <strong>Musyrif:</strong> {db.profile.fullName}
                </p>
                <p>
                  <strong>TA:</strong> {db.profile.semester} / {db.profile.academicYear}
                </p>
              </div>

              <div className="border border-slate-200 rounded overflow-hidden">
                <div className="bg-emerald-900 text-white px-2.5 py-1.5 grid grid-cols-4 font-semibold text-[8.5px]">
                  <span>No</span>
                  <span className="col-span-2">Uraian / Nama Santri</span>
                  <span className="text-right">Capaian</span>
                </div>
                <div className="divide-y divide-slate-100 text-[8.5px] text-slate-500">
                  <div className="px-2.5 py-1.5 grid grid-cols-4">
                    <span>1</span>
                    <span className="col-span-2">Data tersimpan otomatis offline-first</span>
                    <span className="text-right font-mono">Mumtaz</span>
                  </div>
                  <div className="px-2.5 py-1.5 grid grid-cols-4 bg-slate-50">
                    <span>2</span>
                    <span className="col-span-2">Siap cetak PDF &amp; Excel ber-Kop Surat</span>
                    <span className="text-right font-mono">Resmi</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 grid grid-cols-2 gap-4 text-[8.5px] text-slate-700">
                <div>
                  <p>Mengetahui,</p>
                  <p>{db.branding.principalTitle}</p>
                  <p className="mt-6 font-bold text-slate-900">{db.branding.principalName}</p>
                  <p className="text-slate-500">{db.branding.principalNip}</p>
                </div>
                <div className="text-right">
                  <p>
                    {db.branding.city}, {formatTodayIndonesian()}
                  </p>
                  <p>Musyrif / Pembimbing Tahfidz,</p>
                  <p className="mt-6 font-bold text-slate-900">{db.profile.fullName}</p>
                  <p className="text-slate-500">{db.profile.nipNiy}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
