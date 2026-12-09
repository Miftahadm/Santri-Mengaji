/**
 * Official Santri Ngaji PDF & Excel Exporter + Student Excel Importer
 * Generates formatted official school documents with:
 * - Kop Surat Resmi Sekolah/Bimbel Terpadu Anda
 * - Document Metadata (Musyrif/Pembimbing, Halaqah, Semester, TA)
 * - Structured Data Tables (Capaian Hafalan, Jadwal Mengaji, Data Santri Ngaji)
 * - Official Signature Block
 */

import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import masjidAqshaLogoUrl from '../assets/images/masjid_aqsha_logo_1796774684997.jpg';
import {
  AdminBranding,
  ClassRoom,
  ExportOptions,
  Gender,
  HafalanRecord,
  HafalanType,
  ScheduleItem,
  ScheduleType,
  Student,
  TeacherProfile,
} from '../types';
import { DAY_NAMES } from '../data/defaultData';

const BULAN_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatIndonesianDate(isoDate: string): string {
  if (!isoDate) return '-';
  const parts = isoDate.slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  const y = Number(parts[0]);
  const m = Number(parts[1]) - 1;
  const d = Number(parts[2]);
  if (Number.isNaN(y) || Number.isNaN(m) || Number.isNaN(d)) return isoDate;
  return `${d} ${BULAN_ID[m] ?? ''} ${y}`;
}

export function formatTodayIndonesian(): string {
  const now = new Date();
  return `${now.getDate()} ${BULAN_ID[now.getMonth()]} ${now.getFullYear()}`;
}

function getPaperFormat(paperSize: 'a4' | 'f4'): string | [number, number] {
  return paperSize === 'f4' ? [215, 330] : 'a4';
}

let cachedDefaultLogoDataUrl: string | null = null;

if (typeof window !== 'undefined') {
  fetch(masjidAqshaLogoUrl)
    .then((r) => (r.ok ? r.blob() : null))
    .then((blob) => {
      if (!blob) return;
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          cachedDefaultLogoDataUrl = reader.result;
        }
      };
      reader.readAsDataURL(blob);
    })
    .catch(() => {
      // Offline/preload fallback handled safely
    });
}

function renderOfficialKopSurat(
  doc: jsPDF,
  branding: AdminBranding,
  documentTitle: string,
  metaLines: Array<[string, string]>
): number {
  const pageWidth = doc.internal.pageSize.getWidth();
  const marginX = 14;
  const y = 12;

  const effectiveLogo =
    branding.logoDataUrl && branding.logoDataUrl.startsWith('data:image/')
      ? branding.logoDataUrl
      : cachedDefaultLogoDataUrl;

  if (effectiveLogo) {
    try {
      const format = effectiveLogo.includes('image/png') ? 'PNG' : 'JPEG';
      doc.addImage(effectiveLogo, format, marginX, y - 1, 19, 19);
    } catch {
      // Fallback gracefully if unsupported image format
    }
  } else {
    doc.setFillColor(6, 95, 70);
    doc.roundedRect(marginX, y + 1, 16, 16, 3, 3, 'F');
    doc.setTextColor(245, 158, 11);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    doc.text('SN', marginX + 8, y + 11.2, { align: 'center' });
  }

  const centerX = pageWidth / 2 + 5;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text(
    (branding.foundationName || "LEMBAGA PENDIDIKAN AL-QUR'AN TERPADU").toUpperCase(),
    centerX,
    y + 4,
    { align: 'center' }
  );

  doc.setTextColor(6, 95, 70);
  doc.setFontSize(13.5);
  doc.text(
    (branding.institutionName || 'SEKOLAH/BIMBEL TERPADU ANDA').toUpperCase(),
    centerX,
    y + 9.8,
    { align: 'center' }
  );

  doc.setTextColor(71, 85, 105);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(branding.address || '', centerX, y + 14.3, { align: 'center' });
  doc.text(branding.contactInfo || '', centerX, y + 18.2, { align: 'center' });

  const lineY = y + 21.5;
  doc.setDrawColor(6, 95, 70);
  doc.setLineWidth(0.9);
  doc.line(marginX, lineY, pageWidth - marginX, lineY);
  doc.setLineWidth(0.3);
  doc.line(marginX, lineY + 1.2, pageWidth - marginX, lineY + 1.2);

  let cursorY = lineY + 8;
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text(documentTitle.toUpperCase(), pageWidth / 2, cursorY, { align: 'center' });
  cursorY += 6;

  if (metaLines.length > 0) {
    doc.setFontSize(8.5);
    const half = Math.ceil(metaLines.length / 2);
    const col2X = pageWidth / 2 + 4;
    for (let i = 0; i < half; i++) {
      const left = metaLines[i];
      const right = metaLines[i + half];
      if (left) {
        doc.setFont('helvetica', 'bold');
        doc.text(`${left[0]}`, marginX, cursorY);
        doc.setFont('helvetica', 'normal');
        doc.text(`: ${left[1]}`, marginX + 34, cursorY);
      }
      if (right) {
        doc.setFont('helvetica', 'bold');
        doc.text(`${right[0]}`, col2X, cursorY);
        doc.setFont('helvetica', 'normal');
        doc.text(`: ${right[1]}`, col2X + 34, cursorY);
      }
      cursorY += 4.6;
    }
    cursorY += 2;
  }

  return cursorY;
}

function renderOfficialSignature(
  doc: jsPDF,
  branding: AdminBranding,
  profile: TeacherProfile,
  afterTableY: number
): void {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = afterTableY + 12;

  if (y + 36 > pageHeight - 12) {
    doc.addPage();
    y = 22;
  }

  const leftX = 24;
  const rightX = pageWidth - 78;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);

  doc.text('Mengetahui,', leftX, y);
  doc.text(`${branding.city || 'Indonesia'}, ${formatTodayIndonesian()}`, rightX, y);

  doc.text(branding.principalTitle || 'Pimpinan / Kepala Sekolah/Bimbel Terpadu', leftX, y + 4.5);
  doc.text('Musyrif / Pembimbing Tahfidz,', rightX, y + 4.5);

  doc.setFont('helvetica', 'bold');
  doc.text(branding.principalName || 'Pimpinan Sekolah/Bimbel Terpadu Anda', leftX, y + 23);
  doc.text(profile.fullName || 'Pembimbing Tahfidz', rightX, y + 23);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  if (branding.principalNip) {
    doc.text(branding.principalNip, leftX, y + 27.5);
  }
  if (profile.nipNiy) {
    doc.text(profile.nipNiy, rightX, y + 27.5);
  }

  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `Dokumen Resmi ${branding.institutionName || 'Sekolah/Bimbel Terpadu Anda'} · Dicetak melalui ${branding.appName}`,
      14,
      doc.internal.pageSize.getHeight() - 7
    );
    doc.text(
      `Halaman ${i} dari ${pageCount}`,
      pageWidth - 14,
      doc.internal.pageSize.getHeight() - 7,
      { align: 'right' }
    );
  }
}

function saveOfficialExcel(params: {
  branding: AdminBranding;
  profile: TeacherProfile;
  sheetName: string;
  documentTitle: string;
  metaLines: Array<[string, string]>;
  headers: string[];
  rows: Array<Array<string | number>>;
  filename: string;
}): void {
  const { branding, profile, sheetName, documentTitle, metaLines, headers, rows, filename } = params;
  const colCount = Math.max(headers.length, 4);

  const aoa: Array<Array<string | number>> = [
    [(branding.foundationName || "LEMBAGA PENDIDIKAN AL-QUR'AN TERPADU").toUpperCase()],
    [(branding.institutionName || 'SEKOLAH/BIMBEL TERPADU ANDA').toUpperCase()],
    [`${branding.address || ''} · ${branding.contactInfo || ''}`],
    [],
    [documentTitle.toUpperCase()],
    [],
    ...metaLines.map(([k, v]) => [k, `: ${v}`]),
    [],
    headers,
    ...rows,
    [],
    [],
    ['Mengetahui,', '', '', `${branding.city || 'Indonesia'}, ${formatTodayIndonesian()}`],
    [branding.principalTitle || 'Pimpinan / Kepala Sekolah/Bimbel Terpadu', '', '', 'Musyrif / Pembimbing Tahfidz'],
    [],
    [],
    [branding.principalName || '', '', '', profile.fullName || ''],
    [branding.principalNip || '', '', '', profile.nipNiy || ''],
  ];

  const ws = XLSX.utils.aoa_to_sheet(aoa);

  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: colCount - 1 } },
    { s: { r: 2, c: 0 }, e: { r: 2, c: colCount - 1 } },
    { s: { r: 4, c: 0 }, e: { r: 4, c: colCount - 1 } },
  ];

  ws['!cols'] = headers.map((h, idx) => {
    const maxDataLen = rows.reduce((max, r) => Math.max(max, String(r[idx] ?? '').length), h.length);
    return { wch: Math.min(44, Math.max(10, maxDataLen + 3)) };
  });

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));
  XLSX.writeFile(wb, filename);
}

function buildAndSaveOfficialPDF(params: {
  branding: AdminBranding;
  profile: TeacherProfile;
  documentTitle: string;
  metaLines: Array<[string, string]>;
  headers: string[];
  rows: Array<Array<string | number>>;
  filename: string;
  options?: ExportOptions;
}): void {
  const {
    branding,
    profile,
    documentTitle,
    metaLines,
    headers,
    rows,
    filename,
    options = { paperSize: 'a4', orientation: 'portrait', includeSignature: true },
  } = params;

  const doc = new jsPDF({
    orientation: options.orientation,
    unit: 'mm',
    format: getPaperFormat(options.paperSize),
  });

  const startY = renderOfficialKopSurat(doc, branding, documentTitle, metaLines);

  autoTable(doc, {
    startY,
    head: [headers],
    body: rows.length > 0 ? rows : [headers.map((_, i) => (i === 0 ? 'Belum ada data tercatat.' : ''))],
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8,
      cellPadding: 2.2,
      textColor: [15, 23, 42],
      lineColor: [203, 213, 225],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [6, 95, 70],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      halign: 'center',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    margin: { left: 14, right: 14, bottom: 16 },
  });

  const finalY =
    (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? startY + 20;
  if (options.includeSignature !== false) {
    renderOfficialSignature(doc, branding, profile, finalY);
  }

  doc.save(filename);
}

/* ============================================================================
 * 1. EXPORT DATA CAPAIAN HAFALAN AL-QUR'AN (SANTRI NGAJI)
 * ============================================================================ */
const HAFALAN_TYPE_EXPORT_LABELS: Record<HafalanType, string> = {
  ziyadah: 'Ziyadah (Baru)',
  murajaah: "Muraja'ah",
  tasmi: "Tasmi'",
  tilawah: 'Tilawah Utsmani',
};

export function exportHafalanOfficial(params: {
  format: 'pdf' | 'excel';
  branding: AdminBranding;
  profile: TeacherProfile;
  classRoom: ClassRoom | null;
  records: HafalanRecord[];
  options?: ExportOptions;
}): void {
  const { format, branding, profile, classRoom, records, options } = params;
  const sorted = [...records].sort(
    (a, b) => a.date.localeCompare(b.date) || a.studentName.localeCompare(b.studentName)
  );

  const totalAyahs = sorted.reduce(
    (sum, r) => sum + Math.max(1, r.ayahEnd - r.ayahStart + 1),
    0
  );
  const uniqueJuz = new Set(sorted.map((r) => r.juz)).size;

  const metaLines: Array<[string, string]> = [
    ['Musyrif / Pembimbing', profile.fullName],
    ['Halaqah / Kelas', classRoom ? classRoom.name : 'Semua Halaqah'],
    ['Semester / TA', `${profile.semester} / ${profile.academicYear}`],
    ['Total Setoran', `${sorted.length} sesi (${totalAyahs} ayat · ${uniqueJuz} Juz)`],
  ];

  const headers = [
    'No',
    'Tanggal',
    'Nama Murid / Santri',
    'Halaqah',
    'Jenis',
    'Juz',
    'Surah & Ayat (Rasm Utsmani)',
    'Tajwid',
    'Lancar',
    'Fashahah',
    'Nilai Akhir',
    'Predikat',
    'Catatan Evaluasi',
  ];

  const rows = sorted.map((r, idx) => [
    idx + 1,
    formatIndonesianDate(r.date),
    r.studentName,
    r.className,
    HAFALAN_TYPE_EXPORT_LABELS[r.type] || r.type,
    `Juz ${r.juz}`,
    `QS. ${r.surahName} (${r.surahNumber}) : ${r.ayahStart}-${r.ayahEnd}`,
    r.tajwidScore,
    r.kelancaranScore,
    r.fashahahScore,
    r.finalScore,
    r.predikat,
    r.notes || '-',
  ]);

  const slug = classRoom ? classRoom.name.replace(/\s+/g, '_') : 'Semua_Halaqah';

  if (format === 'pdf') {
    buildAndSaveOfficialPDF({
      branding,
      profile,
      documentTitle: "Rekapitulasi Data Capaian Hafalan Al-Qur'an (Santri Ngaji)",
      metaLines,
      headers,
      rows,
      filename: `Capaian_Hafalan_${slug}_Santri_Ngaji.pdf`,
      options: options || { paperSize: 'a4', orientation: 'landscape' },
    });
  } else {
    saveOfficialExcel({
      branding,
      profile,
      sheetName: 'Capaian Hafalan',
      documentTitle: "Rekapitulasi Data Capaian Hafalan Al-Qur'an (Santri Ngaji)",
      metaLines,
      headers,
      rows,
      filename: `Capaian_Hafalan_${slug}_Santri_Ngaji.xlsx`,
    });
  }
}

/* ============================================================================
 * 2. EXPORT JADWAL MENGAJI AL-QUR'AN
 * ============================================================================ */
const SCHEDULE_TYPE_LABELS: Record<ScheduleType, string> = {
  mengaji: 'Mengaji / Tahfidz',
  murajaah: "Muraja'ah",
  istirahat: 'Istirahat',
  pulang: 'Selesai',
};

export function exportScheduleOfficial(params: {
  format: 'pdf' | 'excel';
  branding: AdminBranding;
  profile: TeacherProfile;
  schedules: ScheduleItem[];
  options?: ExportOptions;
}): void {
  const { format, branding, profile, schedules, options } = params;
  const sorted = [...schedules].sort(
    (a, b) => a.dayOfWeek - b.dayOfWeek || a.startTime.localeCompare(b.startTime)
  );

  const metaLines: Array<[string, string]> = [
    ['Musyrif / Pembimbing', profile.fullName],
    ['Semester / TA', `${profile.semester} / ${profile.academicYear}`],
    ['Total Sesi Mengaji', `${sorted.length} jadwal`],
  ];

  const headers = [
    'No',
    'Hari',
    'Waktu',
    'Jenis Sesi',
    'Halaqah / Kelas',
    'Materi Mengaji / Keterangan',
    'Pengingat Alarm',
    'Status',
  ];
  const rows = sorted.map((s, idx) => {
    const isSession = s.type === 'mengaji' || s.type === 'murajaah';
    return [
      idx + 1,
      DAY_NAMES[s.dayOfWeek] || '-',
      `${s.startTime} - ${s.endTime}`,
      SCHEDULE_TYPE_LABELS[s.type] || 'Mengaji',
      s.className || '-',
      isSession ? s.subject || s.notes || '-' : s.notes || '-',
      s.alarmLeadMinutes === 0 ? 'Tepat waktu' : `${s.alarmLeadMinutes} mnt sebelum`,
      s.active ? 'Aktif' : 'Nonaktif',
    ];
  });

  if (format === 'pdf') {
    buildAndSaveOfficialPDF({
      branding,
      profile,
      documentTitle: "Jadwal Mengaji Al-Qur'an & Halaqah (Santri Ngaji)",
      metaLines,
      headers,
      rows,
      filename: 'Jadwal_Mengaji_Santri_Ngaji.pdf',
      options: options || { paperSize: 'a4', orientation: 'portrait' },
    });
  } else {
    saveOfficialExcel({
      branding,
      profile,
      sheetName: 'Jadwal Mengaji',
      documentTitle: "Jadwal Mengaji Al-Qur'an & Halaqah (Santri Ngaji)",
      metaLines,
      headers,
      rows,
      filename: 'Jadwal_Mengaji_Santri_Ngaji.xlsx',
    });
  }
}

/* ============================================================================
 * 3. EXPORT DATA SANTRI NGAJI
 * ============================================================================ */
export function exportStudentsOfficial(params: {
  format: 'pdf' | 'excel';
  branding: AdminBranding;
  profile: TeacherProfile;
  classRoom: ClassRoom | null;
  students: Student[];
  classes: ClassRoom[];
  options?: ExportOptions;
}): void {
  const { format, branding, profile, classRoom, students, classes, options } = params;
  const classMap = new Map(classes.map((c) => [c.id, c.name]));
  const filtered = classRoom ? students.filter((s) => s.classId === classRoom.id) : students;

  const maleCount = filtered.filter((s) => s.gender === 'L').length;
  const femaleCount = filtered.filter((s) => s.gender === 'P').length;

  const metaLines: Array<[string, string]> = [
    ['Musyrif / Pembimbing', profile.fullName],
    ['Halaqah / Kelas', classRoom ? classRoom.name : 'Semua Halaqah'],
    ['Tahun Pelajaran', profile.academicYear],
    ['Komposisi', `${filtered.length} santri (${maleCount} Laki-laki, ${femaleCount} Perempuan)`],
  ];

  const headers = ['No', 'NIS', 'Nama Lengkap Santri', 'Jenis Kelamin', 'Halaqah / Kelas'];
  const rows = filtered.map((s, idx) => [
    idx + 1,
    s.nis || '-',
    s.name,
    s.gender === 'L' ? 'Laki-laki' : 'Perempuan',
    classMap.get(s.classId) || '-',
  ]);

  const slug = classRoom ? classRoom.name.replace(/\s+/g, '_') : 'Semua_Halaqah';

  if (format === 'pdf') {
    buildAndSaveOfficialPDF({
      branding,
      profile,
      documentTitle: 'Daftar Data Santri Ngaji (Murid Sekolah/Bimbel Terpadu)',
      metaLines,
      headers,
      rows,
      filename: `Data_Santri_Ngaji_${slug}.pdf`,
      options: options || { paperSize: 'a4', orientation: 'portrait' },
    });
  } else {
    saveOfficialExcel({
      branding,
      profile,
      sheetName: 'Data Santri Ngaji',
      documentTitle: 'Daftar Data Santri Ngaji (Murid Sekolah/Bimbel Terpadu)',
      metaLines,
      headers,
      rows,
      filename: `Data_Santri_Ngaji_${slug}.xlsx`,
    });
  }
}

/* ============================================================================
 * 4. TEMPLATE EXCEL SANTRI & PARSER IMPOR EXCEL (.xlsx / .csv)
 * ============================================================================ */
export function downloadStudentExcelTemplate(): void {
  const rows = [
    ['No', 'NIS', 'Nama', 'Jenis Kelamin (L/P)'],
    [1, '20260801', 'Alif Ramadhan', 'L'],
    [2, '20260802', 'Bella Kusuma', 'P'],
    [3, '20260803', 'Chandra Wijaya', 'L'],
    [4, '20260804', 'Dewi Anggraini', 'P'],
  ];
  const ws = XLSX.utils.aoa_to_sheet(rows);
  ws['!cols'] = [{ wch: 6 }, { wch: 14 }, { wch: 28 }, { wch: 22 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Daftar Santri Ngaji');
  XLSX.writeFile(wb, 'template_santri_ngaji.xlsx');
}

export interface ParsedStudentRow {
  rowNumber: number;
  nis: string;
  name: string;
  gender: Gender | null;
  valid: boolean;
  error?: string;
}

export async function parseStudentsFromExcel(file: File): Promise<ParsedStudentRow[]> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return [];

  const ws = wb.Sheets[sheetName];
  const matrix = XLSX.utils.sheet_to_json<Array<string | number>>(ws, { header: 1 });
  if (matrix.length <= 1) return [];

  const header = (matrix[0] || []).map((cell) => String(cell ?? '').toLowerCase().trim());
  let nameIdx = header.findIndex((h) => h.includes('nama'));
  let genderIdx = header.findIndex(
    (h) => h.includes('kelamin') || h === 'l/p' || h === 'jk' || h === 'gender'
  );
  const nisIdx = header.findIndex((h) => h.includes('nis'));

  if (nameIdx === -1) nameIdx = header.length >= 4 ? 2 : 1;
  if (genderIdx === -1) genderIdx = header.length >= 4 ? 3 : 2;

  const parsed: ParsedStudentRow[] = [];

  for (let i = 1; i < matrix.length; i++) {
    const row = matrix[i];
    if (!row || row.every((c) => String(c ?? '').trim() === '')) continue;

    const rawName = String(row[nameIdx] ?? '').trim();
    const rawNis = nisIdx >= 0 ? String(row[nisIdx] ?? '').trim() : '';
    const rawGender = String(row[genderIdx] ?? '').trim().toUpperCase();

    let gender: Gender | null = null;
    if (rawGender === 'L' || rawGender.startsWith('LAKI') || rawGender === 'M') gender = 'L';
    else if (
      rawGender === 'P' ||
      rawGender.startsWith('PEREM') ||
      rawGender === 'W' ||
      rawGender === 'F'
    )
      gender = 'P';

    if (!rawName) {
      parsed.push({
        rowNumber: i + 1,
        nis: rawNis,
        name: '(Nama kosong)',
        gender,
        valid: false,
        error: 'Nama santri kosong',
      });
    } else if (!gender) {
      parsed.push({
        rowNumber: i + 1,
        nis: rawNis,
        name: rawName,
        gender: null,
        valid: false,
        error: 'Jenis kelamin harus L atau P',
      });
    } else {
      parsed.push({
        rowNumber: i + 1,
        nis: rawNis,
        name: rawName,
        gender,
        valid: true,
      });
    }
  }

  return parsed;
}
