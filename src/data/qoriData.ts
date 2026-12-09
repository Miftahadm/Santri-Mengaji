import { QoriId } from '../types';
import { SURAH_CATALOG } from './quranUthmaniData';

export interface QoriInfo {
  id: QoriId;
  name: string;
  shortName: string;
  origin: string;
  style: string;
  everyayahFolder: string;
  islamicNetworkPath?: string;
}

export const QORI_CATALOG: QoriInfo[] = [
  {
    id: 'sudais',
    name: 'Syaikh Abdurrahman As-Sudais',
    shortName: 'As-Sudais',
    origin: 'Imam Masjidil Haram, Makkah',
    style: 'Merdu, berwibawa & jernih',
    everyayahFolder: 'Abdurrahmaan_As-Sudais_192kbps',
    islamicNetworkPath: '128/ar.abdurrahmaansudais',
  },
  {
    id: 'alafasy',
    name: 'Syaikh Mishary Rashid Alafasy',
    shortName: 'Mishary Alafasy',
    origin: 'Imam Masjid Al-Kabir, Kuwait',
    style: 'Syahdu, ritmis & populer untuk murojaah',
    everyayahFolder: 'Alafasy_128kbps',
    islamicNetworkPath: '128/ar.alafasy',
  },
  {
    id: 'maher',
    name: 'Syaikh Maher Al-Muaiqly',
    shortName: 'Maher Al-Muaiqly',
    origin: 'Imam Masjidil Haram, Makkah',
    style: 'Lembut, mengalir & menenangkan hati',
    everyayahFolder: 'MaherAlMuaiqly128kbps',
    islamicNetworkPath: '128/ar.mahermuaiqly',
  },
  {
    id: 'dosari',
    name: 'Syaikh Yasser Al-Dosari',
    shortName: 'Yasser Al-Dosari',
    origin: 'Imam Masjidil Haram, Makkah',
    style: 'Penuh penghayatan & menyentuh kalbu',
    everyayahFolder: 'Yasser_Ad-Dussary_128kbps',
  },
  {
    id: 'ghamdi',
    name: 'Syaikh Saad Al-Ghamdi',
    shortName: 'Saad Al-Ghamdi',
    origin: 'Madinah, Arab Saudi',
    style: 'Tartil seimbang, jernih & mudah diikuti santri',
    everyayahFolder: 'Ghamadi_40kbps',
  },
  {
    id: 'abdulbasit',
    name: 'Syaikh Abdul Basit Abdus Samad',
    shortName: 'Abdul Basit',
    origin: 'Qori Legendaris Mesir',
    style: 'Klasik berkarakter kuat & tartil mantap',
    everyayahFolder: 'Abdul_Basit_Murattal_192kbps',
    islamicNetworkPath: '192/ar.abdulbasitmurattal',
  },
  {
    id: 'husary',
    name: 'Syaikh Mahmoud Khalil Al-Husary',
    shortName: 'Al-Husary',
    origin: 'Syaikhul Maqari, Mesir',
    style: 'Sangat jelas makhraj & tajwidnya (ideal tahsin)',
    everyayahFolder: 'Husary_128kbps',
    islamicNetworkPath: '128/ar.husary',
  },
  {
    id: 'minshawi',
    name: 'Syaikh Muhammad Siddiq Al-Minshawi',
    shortName: 'Al-Minshawi',
    origin: 'Qori Legendaris Mesir',
    style: 'Sangat merdu, khusyuk & syahdu',
    everyayahFolder: 'Minshawy_Murattal_128kbps',
    islamicNetworkPath: '128/ar.minshawi',
  },
];

export const DEFAULT_QORI_ID: QoriId = 'sudais';

export function normalizeQoriId(value: unknown): QoriId {
  if (typeof value === 'string' && QORI_CATALOG.some((q) => q.id === value)) {
    return value as QoriId;
  }
  return DEFAULT_QORI_ID;
}

export function getQoriById(qoriId?: QoriId): QoriInfo {
  const id = normalizeQoriId(qoriId);
  return QORI_CATALOG.find((q) => q.id === id) || QORI_CATALOG[0];
}

export function getGlobalAyahNumber(surahNumber: number, ayahInSurah: number): number {
  let offset = 0;
  for (const s of SURAH_CATALOG) {
    if (s.number >= surahNumber) break;
    offset += s.ayahCount;
  }
  return offset + Math.max(1, ayahInSurah);
}

/**
 * Menghasilkan daftar URL audio MP3 ayat (utama & cadangan) untuk Qori terpilih.
 */
export function getAyahAudioUrls(
  qoriId: QoriId | undefined,
  surahNumber: number,
  ayahInSurah: number
): string[] {
  const qori = getQoriById(qoriId);
  const sPad = String(surahNumber).padStart(3, '0');
  const aPad = String(ayahInSurah).padStart(3, '0');
  const primary = `https://everyayah.com/data/${qori.everyayahFolder}/${sPad}${aPad}.mp3`;

  const urls = [primary];
  if (qori.islamicNetworkPath) {
    const globalNum = getGlobalAyahNumber(surahNumber, ayahInSurah);
    urls.push(`https://cdn.islamic.network/quran/audio/${qori.islamicNetworkPath}/${globalNum}.mp3`);
  }
  return urls;
}
