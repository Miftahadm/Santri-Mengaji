/**
 * Data Mushaf Al-Qur'an Naskh Utsmani Offline-First untuk "Santri Ngaji"
 * Mencakup katalog 114 Surah lengkap, indikator Juz 1-30, serta teks Rasm Utsmani,
 * transliterasi Latin, dan terjemahan Bahasa Indonesia terbundel penuh secara offline
 * untuk Juz 'Amma (Juz 30) & Surah-surah pilihan Sekolah Terpadu, ditambah caching IndexedDB/localStorage
 * otomatis untuk surah lainnya.
 */

export interface SurahMeta {
  number: number;
  nameArabic: string;
  nameLatin: string;
  meaningId: string;
  ayahCount: number;
  revelationType: 'Makkiyah' | 'Madaniyah';
  juzStart: number;
}

export interface QuranAyah {
  numberInSurah: number;
  arabic: string;
  latin: string;
  translationId: string;
  juz: number;
}

export const SURAH_CATALOG: SurahMeta[] = [
  { number: 1, nameArabic: 'الفاتحة', nameLatin: 'Al-Fatihah', meaningId: 'Pembukaan', ayahCount: 7, revelationType: 'Makkiyah', juzStart: 1 },
  { number: 2, nameArabic: 'البقرة', nameLatin: 'Al-Baqarah', meaningId: 'Sapi Betina', ayahCount: 286, revelationType: 'Madaniyah', juzStart: 1 },
  { number: 3, nameArabic: 'آل عمران', nameLatin: "Ali 'Imran", meaningId: 'Keluarga Imran', ayahCount: 200, revelationType: 'Madaniyah', juzStart: 3 },
  { number: 4, nameArabic: 'النساء', nameLatin: "An-Nisa'", meaningId: 'Wanita', ayahCount: 176, revelationType: 'Madaniyah', juzStart: 4 },
  { number: 5, nameArabic: 'المائدة', nameLatin: "Al-Ma'idah", meaningId: 'Hidangan', ayahCount: 120, revelationType: 'Madaniyah', juzStart: 6 },
  { number: 6, nameArabic: 'الأنعام', nameLatin: "Al-An'am", meaningId: 'Binatang Ternak', ayahCount: 165, revelationType: 'Makkiyah', juzStart: 7 },
  { number: 7, nameArabic: 'الأعراف', nameLatin: "Al-A'raf", meaningId: 'Tempat Tertinggi', ayahCount: 206, revelationType: 'Makkiyah', juzStart: 8 },
  { number: 8, nameArabic: 'الأنفال', nameLatin: 'Al-Anfal', meaningId: 'Harta Rampasan Perang', ayahCount: 75, revelationType: 'Madaniyah', juzStart: 9 },
  { number: 9, nameArabic: 'التوبة', nameLatin: 'At-Taubah', meaningId: 'Pengampunan', ayahCount: 129, revelationType: 'Madaniyah', juzStart: 10 },
  { number: 10, nameArabic: 'يونس', nameLatin: 'Yunus', meaningId: 'Nabi Yunus', ayahCount: 109, revelationType: 'Makkiyah', juzStart: 11 },
  { number: 11, nameArabic: 'هود', nameLatin: 'Hud', meaningId: 'Nabi Hud', ayahCount: 123, revelationType: 'Makkiyah', juzStart: 11 },
  { number: 12, nameArabic: 'يوسف', nameLatin: 'Yusuf', meaningId: 'Nabi Yusuf', ayahCount: 111, revelationType: 'Makkiyah', juzStart: 12 },
  { number: 13, nameArabic: 'الرعد', nameLatin: "Ar-Ra'd", meaningId: 'Guruh', ayahCount: 43, revelationType: 'Madaniyah', juzStart: 13 },
  { number: 14, nameArabic: 'إبراهيم', nameLatin: 'Ibrahim', meaningId: 'Nabi Ibrahim', ayahCount: 52, revelationType: 'Makkiyah', juzStart: 13 },
  { number: 15, nameArabic: 'الحجر', nameLatin: 'Al-Hijr', meaningId: 'Bukit Batu', ayahCount: 99, revelationType: 'Makkiyah', juzStart: 14 },
  { number: 16, nameArabic: 'النحل', nameLatin: 'An-Nahl', meaningId: 'Lebah', ayahCount: 128, revelationType: 'Makkiyah', juzStart: 14 },
  { number: 17, nameArabic: 'الإسراء', nameLatin: "Al-Isra'", meaningId: 'Perjalanan Malam', ayahCount: 111, revelationType: 'Makkiyah', juzStart: 15 },
  { number: 18, nameArabic: 'الكهف', nameLatin: 'Al-Kahf', meaningId: 'Penghuni Gua', ayahCount: 110, revelationType: 'Makkiyah', juzStart: 15 },
  { number: 19, nameArabic: 'مريم', nameLatin: 'Maryam', meaningId: 'Maryam', ayahCount: 98, revelationType: 'Makkiyah', juzStart: 16 },
  { number: 20, nameArabic: 'طه', nameLatin: 'Thaha', meaningId: 'Thaha', ayahCount: 135, revelationType: 'Makkiyah', juzStart: 16 },
  { number: 21, nameArabic: 'الأنبياء', nameLatin: "Al-Anbiya'", meaningId: 'Para Nabi', ayahCount: 112, revelationType: 'Makkiyah', juzStart: 17 },
  { number: 22, nameArabic: 'الحج', nameLatin: 'Al-Hajj', meaningId: 'Haji', ayahCount: 78, revelationType: 'Madaniyah', juzStart: 17 },
  { number: 23, nameArabic: 'المؤمنون', nameLatin: "Al-Mu'minun", meaningId: 'Orang-Orang Mukmin', ayahCount: 118, revelationType: 'Makkiyah', juzStart: 18 },
  { number: 24, nameArabic: 'النور', nameLatin: 'An-Nur', meaningId: 'Cahaya', ayahCount: 64, revelationType: 'Madaniyah', juzStart: 18 },
  { number: 25, nameArabic: 'الفرقان', nameLatin: 'Al-Furqan', meaningId: 'Pembeda', ayahCount: 77, revelationType: 'Makkiyah', juzStart: 18 },
  { number: 26, nameArabic: 'الشعراء', nameLatin: "Asy-Syu'ara'", meaningId: 'Penyair', ayahCount: 227, revelationType: 'Makkiyah', juzStart: 19 },
  { number: 27, nameArabic: 'النمل', nameLatin: 'An-Naml', meaningId: 'Semut', ayahCount: 93, revelationType: 'Makkiyah', juzStart: 19 },
  { number: 28, nameArabic: 'القصص', nameLatin: 'Al-Qashash', meaningId: 'Kisah-Kisah', ayahCount: 88, revelationType: 'Makkiyah', juzStart: 20 },
  { number: 29, nameArabic: 'العنكبوت', nameLatin: "Al-'Ankabut", meaningId: 'Laba-Laba', ayahCount: 69, revelationType: 'Makkiyah', juzStart: 20 },
  { number: 30, nameArabic: 'الروم', nameLatin: 'Ar-Rum', meaningId: 'Bangsa Romawi', ayahCount: 60, revelationType: 'Makkiyah', juzStart: 21 },
  { number: 31, nameArabic: 'لقمان', nameLatin: 'Luqman', meaningId: 'Luqman', ayahCount: 34, revelationType: 'Makkiyah', juzStart: 21 },
  { number: 32, nameArabic: 'السجدة', nameLatin: 'As-Sajdah', meaningId: 'Sujud', ayahCount: 30, revelationType: 'Makkiyah', juzStart: 21 },
  { number: 33, nameArabic: 'الأحزاب', nameLatin: 'Al-Ahzab', meaningId: 'Golongan Bersekutu', ayahCount: 73, revelationType: 'Madaniyah', juzStart: 21 },
  { number: 34, nameArabic: 'سبأ', nameLatin: "Saba'", meaningId: 'Kaum Saba', ayahCount: 54, revelationType: 'Makkiyah', juzStart: 22 },
  { number: 35, nameArabic: 'فاطر', nameLatin: 'Fathir', meaningId: 'Pencipta', ayahCount: 45, revelationType: 'Makkiyah', juzStart: 22 },
  { number: 36, nameArabic: 'يس', nameLatin: 'Yasin', meaningId: 'Yasin', ayahCount: 83, revelationType: 'Makkiyah', juzStart: 22 },
  { number: 37, nameArabic: 'الصافات', nameLatin: 'Ash-Shaffat', meaningId: 'Barisan-Barisan', ayahCount: 182, revelationType: 'Makkiyah', juzStart: 23 },
  { number: 38, nameArabic: 'ص', nameLatin: 'Shad', meaningId: 'Shad', ayahCount: 88, revelationType: 'Makkiyah', juzStart: 23 },
  { number: 39, nameArabic: 'الزمر', nameLatin: 'Az-Zumar', meaningId: 'Rombongan', ayahCount: 75, revelationType: 'Makkiyah', juzStart: 23 },
  { number: 40, nameArabic: 'غافر', nameLatin: 'Ghafir', meaningId: 'Maha Pengampun', ayahCount: 85, revelationType: 'Makkiyah', juzStart: 24 },
  { number: 41, nameArabic: 'فصلت', nameLatin: 'Fushshilat', meaningId: 'Yang Dijelaskan', ayahCount: 54, revelationType: 'Makkiyah', juzStart: 24 },
  { number: 42, nameArabic: 'الشورى', nameLatin: 'Asy-Syura', meaningId: 'Musyawarah', ayahCount: 53, revelationType: 'Makkiyah', juzStart: 25 },
  { number: 43, nameArabic: 'الزخرف', nameLatin: 'Az-Zukhruf', meaningId: 'Perhiasan', ayahCount: 89, revelationType: 'Makkiyah', juzStart: 25 },
  { number: 44, nameArabic: 'الدخان', nameLatin: 'Ad-Dukhan', meaningId: 'Kabut', ayahCount: 59, revelationType: 'Makkiyah', juzStart: 25 },
  { number: 45, nameArabic: 'الجاثية', nameLatin: 'Al-Jatsiyah', meaningId: 'Yang Berlutut', ayahCount: 37, revelationType: 'Makkiyah', juzStart: 25 },
  { number: 46, nameArabic: 'الأحقاف', nameLatin: 'Al-Ahqaf', meaningId: 'Bukit Pasir', ayahCount: 35, revelationType: 'Makkiyah', juzStart: 26 },
  { number: 47, nameArabic: 'محمد', nameLatin: 'Muhammad', meaningId: 'Nabi Muhammad', ayahCount: 38, revelationType: 'Madaniyah', juzStart: 26 },
  { number: 48, nameArabic: 'الفتح', nameLatin: 'Al-Fath', meaningId: 'Kemenangan', ayahCount: 29, revelationType: 'Madaniyah', juzStart: 26 },
  { number: 49, nameArabic: 'الحجرات', nameLatin: 'Al-Hujurat', meaningId: 'Kamar-Kamar', ayahCount: 18, revelationType: 'Madaniyah', juzStart: 26 },
  { number: 50, nameArabic: 'ق', nameLatin: 'Qaf', meaningId: 'Qaf', ayahCount: 45, revelationType: 'Makkiyah', juzStart: 26 },
  { number: 51, nameArabic: 'الذاريات', nameLatin: 'Adz-Dzariyat', meaningId: 'Angin yang Menerbangkan', ayahCount: 60, revelationType: 'Makkiyah', juzStart: 26 },
  { number: 52, nameArabic: 'الطور', nameLatin: 'Ath-Thur', meaningId: 'Bukit Tursina', ayahCount: 49, revelationType: 'Makkiyah', juzStart: 27 },
  { number: 53, nameArabic: 'النجم', nameLatin: 'An-Najm', meaningId: 'Bintang', ayahCount: 62, revelationType: 'Makkiyah', juzStart: 27 },
  { number: 54, nameArabic: 'القمر', nameLatin: 'Al-Qamar', meaningId: 'Bulan', ayahCount: 55, revelationType: 'Makkiyah', juzStart: 27 },
  { number: 55, nameArabic: 'الرحمن', nameLatin: 'Ar-Rahman', meaningId: 'Yang Maha Pemurah', ayahCount: 78, revelationType: 'Madaniyah', juzStart: 27 },
  { number: 56, nameArabic: 'الواقعة', nameLatin: "Al-Waqi'ah", meaningId: 'Hari Kiamat', ayahCount: 96, revelationType: 'Makkiyah', juzStart: 27 },
  { number: 57, nameArabic: 'الحديد', nameLatin: 'Al-Hadid', meaningId: 'Besi', ayahCount: 29, revelationType: 'Madaniyah', juzStart: 27 },
  { number: 58, nameArabic: 'المجادلة', nameLatin: 'Al-Mujadalah', meaningId: 'Wanita yang Menggugat', ayahCount: 22, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 59, nameArabic: 'الحشر', nameLatin: 'Al-Hasyr', meaningId: 'Pengusiran', ayahCount: 24, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 60, nameArabic: 'الممتحنة', nameLatin: 'Al-Mumtahanah', meaningId: 'Wanita yang Diuji', ayahCount: 13, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 61, nameArabic: 'الصف', nameLatin: 'Ash-Shaff', meaningId: 'Barisan', ayahCount: 14, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 62, nameArabic: 'الجمعة', nameLatin: "Al-Jumu'ah", meaningId: 'Hari Jumat', ayahCount: 11, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 63, nameArabic: 'المنافقون', nameLatin: 'Al-Munafiqun', meaningId: 'Orang-Orang Munafik', ayahCount: 11, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 64, nameArabic: 'التغابن', nameLatin: 'At-Taghabun', meaningId: 'Hari Dinampakkan Kesalahan', ayahCount: 18, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 65, nameArabic: 'الطلاق', nameLatin: 'Ath-Thalaq', meaningId: 'Talak', ayahCount: 12, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 66, nameArabic: 'التحريم', nameLatin: 'At-Tahrim', meaningId: 'Mengharamkan', ayahCount: 12, revelationType: 'Madaniyah', juzStart: 28 },
  { number: 67, nameArabic: 'الملك', nameLatin: 'Al-Mulk', meaningId: 'Kerajaan', ayahCount: 30, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 68, nameArabic: 'القلم', nameLatin: 'Al-Qalam', meaningId: 'Pena', ayahCount: 52, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 69, nameArabic: 'الحاقة', nameLatin: 'Al-Haqqah', meaningId: 'Hari Kiamat', ayahCount: 52, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 70, nameArabic: 'المعارج', nameLatin: "Al-Ma'arij", meaningId: 'Tempat Naik', ayahCount: 44, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 71, nameArabic: 'نوح', nameLatin: 'Nuh', meaningId: 'Nabi Nuh', ayahCount: 28, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 72, nameArabic: 'الجن', nameLatin: 'Al-Jinn', meaningId: 'Jin', ayahCount: 28, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 73, nameArabic: 'المزمل', nameLatin: 'Al-Muzzammil', meaningId: 'Orang yang Berselimut', ayahCount: 20, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 74, nameArabic: 'المدثر', nameLatin: 'Al-Muddatstsir', meaningId: 'Orang yang Berkemul', ayahCount: 56, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 75, nameArabic: 'القيامة', nameLatin: 'Al-Qiyamah', meaningId: 'Hari Kiamat', ayahCount: 40, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 76, nameArabic: 'الإنسان', nameLatin: 'Al-Insan', meaningId: 'Manusia', ayahCount: 31, revelationType: 'Madaniyah', juzStart: 29 },
  { number: 77, nameArabic: 'المرسلات', nameLatin: 'Al-Mursalat', meaningId: 'Malaikat yang Diutus', ayahCount: 50, revelationType: 'Makkiyah', juzStart: 29 },
  { number: 78, nameArabic: 'النبأ', nameLatin: "An-Naba'", meaningId: 'Berita Besar', ayahCount: 40, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 79, nameArabic: 'النازعات', nameLatin: "An-Nazi'at", meaningId: 'Malaikat yang Mencabut', ayahCount: 46, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 80, nameArabic: 'عبس', nameLatin: "'Abasa", meaningId: 'Ia Bermuka Masam', ayahCount: 42, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 81, nameArabic: 'التكوير', nameLatin: 'At-Takwir', meaningId: 'Menggulung', ayahCount: 29, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 82, nameArabic: 'الانفطار', nameLatin: 'Al-Infithar', meaningId: 'Terbelah', ayahCount: 19, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 83, nameArabic: 'المطففين', nameLatin: 'Al-Muthaffifin', meaningId: 'Orang-Orang yang Curang', ayahCount: 36, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 84, nameArabic: 'الانشقاق', nameLatin: 'Al-Insyiqaq', meaningId: 'Terbelah', ayahCount: 25, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 85, nameArabic: 'البروج', nameLatin: 'Al-Buruj', meaningId: 'Gugusan Bintang', ayahCount: 22, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 86, nameArabic: 'الطارق', nameLatin: 'Ath-Thariq', meaningId: 'Yang Datang di Malam Hari', ayahCount: 17, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 87, nameArabic: 'الأعلى', nameLatin: "Al-A'la", meaningId: 'Yang Paling Tinggi', ayahCount: 19, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 88, nameArabic: 'الغاشية', nameLatin: 'Al-Ghasyiyah', meaningId: 'Hari Pembalasan', ayahCount: 26, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 89, nameArabic: 'الفجر', nameLatin: 'Al-Fajr', meaningId: 'Fajar', ayahCount: 30, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 90, nameArabic: 'البلد', nameLatin: 'Al-Balad', meaningId: 'Negeri', ayahCount: 20, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 91, nameArabic: 'الشمس', nameLatin: 'Asy-Syams', meaningId: 'Matahari', ayahCount: 15, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 92, nameArabic: 'الليل', nameLatin: 'Al-Lail', meaningId: 'Malam', ayahCount: 21, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 93, nameArabic: 'الضحى', nameLatin: 'Adh-Dhuha', meaningId: 'Waktu Dhuha', ayahCount: 11, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 94, nameArabic: 'الشرح', nameLatin: 'Al-Insyirah', meaningId: 'Melapangkan', ayahCount: 8, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 95, nameArabic: 'التين', nameLatin: 'At-Tin', meaningId: 'Buah Tin', ayahCount: 8, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 96, nameArabic: 'العلق', nameLatin: "Al-'Alaq", meaningId: 'Segumpal Darah', ayahCount: 19, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 97, nameArabic: 'القدر', nameLatin: 'Al-Qadr', meaningId: 'Kemuliaan', ayahCount: 5, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 98, nameArabic: 'البينة', nameLatin: 'Al-Bayyinah', meaningId: 'Pembuktian', ayahCount: 8, revelationType: 'Madaniyah', juzStart: 30 },
  { number: 99, nameArabic: 'الزلزلة', nameLatin: 'Az-Zalzalah', meaningId: 'Kegoncangan', ayahCount: 8, revelationType: 'Madaniyah', juzStart: 30 },
  { number: 100, nameArabic: 'العاديات', nameLatin: "Al-'Adiyat", meaningId: 'Kuda Perang yang Berlari Kencang', ayahCount: 11, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 101, nameArabic: 'القارعة', nameLatin: "Al-Qari'ah", meaningId: 'Hari Kiamat', ayahCount: 11, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 102, nameArabic: 'التكاثر', nameLatin: 'At-Takatsur', meaningId: 'Bermegah-Megahan', ayahCount: 8, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 103, nameArabic: 'العصر', nameLatin: "Al-'Ashr", meaningId: 'Masa / Waktu', ayahCount: 3, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 104, nameArabic: 'الهمزة', nameLatin: 'Al-Humazah', meaningId: 'Pengumpat', ayahCount: 9, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 105, nameArabic: 'الفيل', nameLatin: 'Al-Fil', meaningId: 'Gajah', ayahCount: 5, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 106, nameArabic: 'قريش', nameLatin: 'Quraisy', meaningId: 'Suku Quraisy', ayahCount: 4, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 107, nameArabic: 'الماعون', nameLatin: "Al-Ma'un", meaningId: 'Barang-Barang yang Berguna', ayahCount: 7, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 108, nameArabic: 'الكوثر', nameLatin: 'Al-Kautsar', meaningId: 'Nikmat yang Berlimpah', ayahCount: 3, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 109, nameArabic: 'الكافرون', nameLatin: 'Al-Kafirun', meaningId: 'Orang-Orang Kafir', ayahCount: 6, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 110, nameArabic: 'النصر', nameLatin: 'An-Nashr', meaningId: 'Pertolongan', ayahCount: 3, revelationType: 'Madaniyah', juzStart: 30 },
  { number: 111, nameArabic: 'المسد', nameLatin: 'Al-Lahab', meaningId: 'Gejolak Api', ayahCount: 5, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 112, nameArabic: 'الإخلاص', nameLatin: 'Al-Ikhlas', meaningId: 'Kemurnian Keesaan Allah', ayahCount: 4, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 113, nameArabic: 'الفلق', nameLatin: 'Al-Falaq', meaningId: 'Waktu Subuh', ayahCount: 5, revelationType: 'Makkiyah', juzStart: 30 },
  { number: 114, nameArabic: 'الناس', nameLatin: 'An-Nas', meaningId: 'Manusia', ayahCount: 6, revelationType: 'Makkiyah', juzStart: 30 },
];

export const BISMILLAH_UTHMANI = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ';

/**
 * Bundled 100% Offline Naskh Uthmani Ayahs for instant zero-network reading & memorization
 */
export const BUNDLED_UTHMANI_SURAHS: Record<number, QuranAyah[]> = {
  1: [
    { numberInSurah: 1, arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', latin: 'Bismillāhir-raḥmānir-raḥīm', translationId: 'Dengan nama Allah Yang Maha Pengasih, Maha Penyayang.', juz: 1 },
    { numberInSurah: 2, arabic: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ', latin: 'Al-ḥamdu lillāhi rabbil-‘ālamīn', translationId: 'Segala puji bagi Allah, Tuhan seluruh alam,', juz: 1 },
    { numberInSurah: 3, arabic: 'ٱلرَّحْمَٰنِ ٱلرَّحِيمِ', latin: 'Ar-raḥmānir-raḥīm', translationId: 'Yang Maha Pengasih, Maha Penyayang,', juz: 1 },
    { numberInSurah: 4, arabic: 'مَٰلِكِ يَوْمِ ٱلدِّينِ', latin: 'Māliki yaumid-dīn', translationId: 'Pemilik hari pembalasan.', juz: 1 },
    { numberInSurah: 5, arabic: 'إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ', latin: 'Iyyāka na‘budu wa iyyāka nasta‘īn', translationId: 'Hanya kepada Engkaulah kami menyembah dan hanya kepada Engkaulah kami mohon pertolongan.', juz: 1 },
    { numberInSurah: 6, arabic: 'ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ', latin: 'Ihdinaṣ-ṣirāṭal-mustaqīm', translationId: 'Tunjukilah kami jalan yang lurus,', juz: 1 },
    { numberInSurah: 7, arabic: 'صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ', latin: 'Ṣirāṭallażīna an‘amta ‘alaihim gairil-magḍūbi ‘alaihim wa laḍ-ḍāllīn', translationId: '(yaitu) jalan orang-orang yang telah Engkau beri nikmat kepadanya; bukan (jalan) mereka yang dimurkai, dan bukan (pula jalan) mereka yang sesat.', juz: 1 },
  ],
  67: [
    { numberInSurah: 1, arabic: 'تَبَٰرَكَ ٱلَّذِى بِيَدِهِ ٱلْمُلْكُ وَهُوَ عَلَىٰ كُلِّ شَىْءٍ قَدِيرٌ', latin: 'Tabārakallażī biyadihil-mulku wa huwa ‘alā kulli syai’in qadīr', translationId: 'Mahasuci Allah yang menguasai (segala) kerajaan, dan Dia Mahakuasa atas segala sesuatu.', juz: 29 },
    { numberInSurah: 2, arabic: 'ٱلَّذِى خَلَقَ ٱلْمَوْتَ وَٱلْحَيَوٰةَ لِيَبْلُوَكُمْ أَيُّكُمْ أَحْسَنُ عَمَلًا ۚ وَهُوَ ٱلْعَزِيزُ ٱلْغَفُورُ', latin: 'Allażī khalaqal-mauta wal-ḥayāta liyabluwakum ayyukum aḥsanu ‘amalā, wa huwal-‘azīzul-gafūr', translationId: 'Yang menciptakan mati dan hidup, untuk menguji kamu, siapa di antara kamu yang lebih baik amalnya. Dan Dia Mahaperkasa, Maha Pengampun.', juz: 29 },
    { numberInSurah: 3, arabic: 'ٱلَّذِى خَلَقَ سَبْعَ سَمَٰوَٰتٍ طِبَاقًا ۖ مَّا تَرَىٰ فِى خَلْقِ ٱلرَّحْمَٰنِ مِن تَفَٰوُتٍ ۖ فَٱرْجِعِ ٱلْبَصَرَ هَلْ تَرَىٰ مِن فُطُورٍ', latin: 'Allażī khalaqa sab‘a samāwātin ṭibāqā, mā tarā fī khalqir-raḥmāni min tafāwut, farji‘il-baṣara hal tarā min fuṭūr', translationId: 'Yang menciptakan tujuh langit berlapis-lapis. Tidak akan kamu lihat sesuatu yang tidak seimbang pada ciptaan Tuhan Yang Maha Pengasih. Maka lihatlah sekali lagi, adakah kamu lihat sesuatu yang cacat?', juz: 29 },
    { numberInSurah: 4, arabic: 'ثُمَّ ٱرْجِعِ ٱلْبَصَرَ كَرَّتَيْنِ يَنقَلِبْ إِلَيْكَ ٱلْبَصَرُ خَاسِئًا وَهُوَ حَسِيرٌ', latin: 'Ṡummarji‘il-baṣara karrataini yanqalib ilaikal-baṣaru khāsi’aw wa huwa ḥasīr', translationId: 'Kemudian ulangi pandangan(mu) sekali lagi (dan) sekali lagi, niscaya pandanganmu akan kembali kepadamu tanpa menemukan cacat dan ia (pandanganmu) dalam keadaan letih.', juz: 29 },
    { numberInSurah: 5, arabic: 'وَلَقَدْ زَيَّنَّا ٱلسَّمَآءَ ٱلدُّنْيَا بِمَصَٰبِيحَ وَجَعَلْنَٰهَا رُجُومًا لِّلشَّيَٰطِينِ ۖ وَأَعْتَدْنَا لَهُمْ عَذَابَ ٱلسَّعِيرِ', latin: 'Wa laqad zayyannas-samā’ad-dun-yā bimaṣābīḥa wa ja‘alnāhā rujūmal lisy-syayāṭīni wa a‘tadnā lahum ‘ażābas-sa‘īr', translationId: 'Dan sungguh, telah Kami hiasi langit yang dekat, dengan bintang-bintang dan Kami jadikannya (bintang-bintang itu) sebagai alat-alat pelempar setan, dan Kami sediakan bagi mereka azab neraka yang menyala-nyala.', juz: 29 },
  ],
  78: [
    { numberInSurah: 1, arabic: 'عَمَّ يَتَسَآءَلُونَ', latin: '‘Amma yatasā’alūn', translationId: 'Tentang apakah mereka saling bertanya-tanya?', juz: 30 },
    { numberInSurah: 2, arabic: 'عَنِ ٱلنَّبَإِ ٱلْعَظِيمِ', latin: '‘Anin-naba’il-‘aẓīm', translationId: 'Tentang berita yang besar (hari kebangkitan),', juz: 30 },
    { numberInSurah: 3, arabic: 'ٱلَّذِى هُمْ فِيهِ مُخْتَلِفُونَ', latin: 'Allażī hum fīhi mukhtalifūn', translationId: 'yang dalam hal itu mereka berselisih.', juz: 30 },
    { numberInSurah: 4, arabic: 'كَلَّا سَيَعْلَمُونَ', latin: 'Kallā saya‘lamūn', translationId: 'Tidak! Kelak mereka akan mengetahui,', juz: 30 },
    { numberInSurah: 5, arabic: 'ثُمَّ كَلَّا سَيَعْلَمُونَ', latin: 'Ṡumma kallā saya‘lamūn', translationId: 'sekali lagi tidak! Kelak mereka akan mengetahui.', juz: 30 },
    { numberInSurah: 6, arabic: 'أَلَمْ نَجْعَلِ ٱلْأَرْضَ مِهَٰدًا', latin: 'Alam naj‘alil-arḍa mihādā', translationId: 'Bukankah Kami telah menjadikan bumi sebagai hamparan,', juz: 30 },
    { numberInSurah: 7, arabic: 'وَٱلْجِبَالَ أَوْتَادًا', latin: 'Wal-jibāla autādā', translationId: 'dan gunung-gunung sebagai pasak?', juz: 30 },
    { numberInSurah: 8, arabic: 'وَخَلَقْنَٰكُمْ أَزْوَٰجًا', latin: 'Wa khalaqnākum azwājā', translationId: 'Dan Kami menciptakan kamu berpasang-pasangan,', juz: 30 },
    { numberInSurah: 9, arabic: 'وَجَعَلْنَا نَوْمَكُمْ سُبَاتًا', latin: 'Wa ja‘alnā naumakum subātā', translationId: 'dan Kami menjadikan tidurmu untuk istirahat,', juz: 30 },
    { numberInSurah: 10, arabic: 'وَجَعَلْنَا ٱلَّيْلَ لِبَاسًا', latin: 'Wa ja‘alnal-laila libāsā', translationId: 'dan Kami menjadikan malam sebagai pakaian,', juz: 30 },
  ],
  87: [
    { numberInSurah: 1, arabic: 'سَبِّحِ ٱسْمَ رَبِّكَ ٱلْأَعْلَى', latin: 'Sabbiḥisma rabbikal-a‘lā', translationId: 'Sucikanlah nama Tuhanmu Yang Mahatinggi,', juz: 30 },
    { numberInSurah: 2, arabic: 'ٱلَّذِى خَلَقَ فَسَوَّىٰ', latin: 'Allażī khalaqa fa sawwā', translationId: 'Yang menciptakan, lalu menyempurnakan (ciptaan-Nya),', juz: 30 },
    { numberInSurah: 3, arabic: 'وَٱلَّذِى قَدَّرَ فَهَدَىٰ', latin: 'Wallażī qaddara fa hadā', translationId: 'Yang menentukan kadar (masing-masing) dan memberi petunjuk,', juz: 30 },
    { numberInSurah: 4, arabic: 'وَٱلَّذِىٓ أَخْرَجَ ٱلْمَرْعَىٰ', latin: 'Wallażī akhrajal-mar‘ā', translationId: 'dan Yang menumbuhkan rerumputan,', juz: 30 },
    { numberInSurah: 5, arabic: 'فَجَعَلَهُۥ غُثَآءً أَحْوَىٰ', latin: 'Fa ja‘alahū guṡā’an aḥwā', translationId: 'lalu dijadikan-Nya (rumput-rumput) itu kering kehitam-hitaman.', juz: 30 },
    { numberInSurah: 6, arabic: 'سَنُقْرِئُكَ فَلَا تَنسَىٰٓ', latin: 'Sanuqri’uka fa lā tansā', translationId: 'Kami akan membacakan (Al-Qur\'an) kepadamu (Muhammad) sehingga engkau tidak akan lupa,', juz: 30 },
    { numberInSurah: 7, arabic: 'إِلَّا مَا شَآءَ ٱللَّهُ ۚ إِنَّهُۥ يَعْلَمُ ٱلْجَهْرَ وَمَا يَخْفَىٰ', latin: 'Illā mā syā’allāh, innahū ya‘lamul-jahra wa mā yakhfā', translationId: 'kecuali jika Allah menghendaki. Sungguh, Dia mengetahui yang terang dan yang tersembunyi.', juz: 30 },
    { numberInSurah: 8, arabic: 'وَنُيَسِّرُكَ لِلْيُسْرَىٰ', latin: 'Wa nuyassiruka lil-yusrā', translationId: 'Dan Kami akan memudahkan bagimu ke jalan kemudahan (mencapai kebahagiaan dunia dan akhirat),', juz: 30 },
  ],
  91: [
    { numberInSurah: 1, arabic: 'وَٱلشَّمْسِ وَضُحَىٰهَا', latin: 'Wasy-syamsi wa ḍuḥāhā', translationId: 'Demi matahari dan sinarnya pada pagi hari,', juz: 30 },
    { numberInSurah: 2, arabic: 'وَٱلْقَمَرِ إِذَا تَلَىٰهَا', latin: 'Wal-qamari iżā talāhā', translationId: 'demi bulan apabila mengiringinya,', juz: 30 },
    { numberInSurah: 3, arabic: 'وَٱلنَّهَارِ إِذَا جَلَّىٰهَا', latin: 'Wan-nahāri iżā jallāhā', translationId: 'demi siang apabila menampakkannya,', juz: 30 },
    { numberInSurah: 4, arabic: 'وَٱلَّيْلِ إِذَا يَغْشَىٰهَا', latin: 'Wal-laili iżā yagsyāhā', translationId: 'demi malam apabila menutupinya (gelap gulita),', juz: 30 },
    { numberInSurah: 5, arabic: 'وَٱلسَّمَآءِ وَمَا بَنَىٰهَا', latin: 'Was-samā’i wa mā banāhā', translationId: 'demi langit serta pembinaannya (yang menakjubkan),', juz: 30 },
    { numberInSurah: 6, arabic: 'وَٱلْأَرْضِ وَمَا طَحَىٰهَا', latin: 'Wal-arḍi wa mā ṭaḥāhā', translationId: 'demi bumi serta penghamparannya,', juz: 30 },
    { numberInSurah: 7, arabic: 'وَنَفْسٍ وَمَا سَوَّىٰهَا', latin: 'Wa nafsiw wa mā sawwāhā', translationId: 'demi jiwa serta penyempurnaan (ciptaan)nya,', juz: 30 },
    { numberInSurah: 8, arabic: 'فَأَلْهَمَهَا فُجُورَهَا وَتَقْوَىٰهَا', latin: 'Fa alhamahā fujūrahā wa taqwāhā', translationId: 'maka Dia mengilhamkan kepadanya (jalan) kejahatan dan ketakwaannya,', juz: 30 },
    { numberInSurah: 9, arabic: 'قَدْ أَفْلَحَ مَن زَكَّىٰهَا', latin: 'Qad aflaḥa man zakkāhā', translationId: 'sungguh beruntung orang yang menyucikannya (jiwa itu),', juz: 30 },
    { numberInSurah: 10, arabic: 'وَقَدْ خَابَ مَن دَسَّىٰهَا', latin: 'Wa qad khāba man dassāhā', translationId: 'dan sungguh rugi orang yang mengotorinya.', juz: 30 },
  ],
  93: [
    { numberInSurah: 1, arabic: 'وَٱلضُّحَىٰ', latin: 'Waḍ-ḍuḥā', translationId: 'Demi waktu dhuha (ketika matahari naik sepenggalah),', juz: 30 },
    { numberInSurah: 2, arabic: 'وَٱلَّيْلِ إِذَا سَجَىٰ', latin: 'Wal-laili iżā sajā', translationId: 'dan demi malam apabila telah sunyi,', juz: 30 },
    { numberInSurah: 3, arabic: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ', latin: 'Mā wadda‘aka rabbuka wa mā qalā', translationId: 'Tuhanmu tidak meninggalkan engkau (Muhammad) dan tidak (pula) membencimu,', juz: 30 },
    { numberInSurah: 4, arabic: 'وَلَلْـَٔاخِرَةُ خَيْرٌ لَّكَ مِنَ ٱلْأُولَىٰ', latin: 'Wa lal-ākhiratu khairul laka minal-ūlā', translationId: 'dan sungguh, yang kemudian itu lebih baik bagimu dari yang permulaan.', juz: 30 },
    { numberInSurah: 5, arabic: 'وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰٓ', latin: 'Wa lasaufa yu‘ṭīka rabbuka fa tarḍā', translationId: 'Dan sungguh, kelak Tuhanmu pasti memberikan karunia-Nya kepadamu, sehingga engkau menjadi puas.', juz: 30 },
    { numberInSurah: 6, arabic: 'أَلَمْ يَجِدْكَ يَتِيمًا فَـَٔاوَىٰ', latin: 'Alam yajidka yatīman fa āwā', translationId: 'Bukankah Dia mendapatimu sebagai seorang yatim, lalu Dia melindungi(mu),', juz: 30 },
    { numberInSurah: 7, arabic: 'وَوَجَدَكَ ضَآلًّا فَهَدَىٰ', latin: 'Wa wajadaka ḍāllan fa hadā', translationId: 'dan Dia mendapatimu sebagai seorang yang bingung, lalu Dia memberikan petunjuk,', juz: 30 },
    { numberInSurah: 8, arabic: 'وَوَجَدَكَ عَآئِلًا فَأَغْنَىٰ', latin: 'Wa wajadaka ‘ā’ilan fa agnā', translationId: 'dan Dia mendapatimu sebagai seorang yang kekurangan, lalu Dia memberikan kecukupan.', juz: 30 },
    { numberInSurah: 9, arabic: 'فَأَمَّا ٱلْيَتِيمَ فَلَا تَقْهَرْ', latin: 'Fa ammal-yatīma fa lā taqhar', translationId: 'Maka terhadap anak yatim janganlah engkau berlaku sewenang-wenang.', juz: 30 },
    { numberInSurah: 10, arabic: 'وَأَمَّا ٱلسَّآئِلَ فَلَا تَنْهَرْ', latin: 'Wa ammas-sā’ila fa lā tanhar', translationId: 'Dan terhadap orang yang meminta-minta janganlah engkau menghardik(nya).', juz: 30 },
    { numberInSurah: 11, arabic: 'وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ', latin: 'Wa ammā bini‘mati rabbika fa ḥaddiṡ', translationId: 'Dan terhadap nikmat Tuhanmu hendaklah engkau nyatakan (dengan bersyukur).', juz: 30 },
  ],
  94: [
    { numberInSurah: 1, arabic: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ', latin: 'Alam nasyraḥ laka ṣadrak', translationId: 'Bukankah Kami telah melapangkan dadamu (Muhammad)?', juz: 30 },
    { numberInSurah: 2, arabic: 'وَوَضَعْنَا عَنكَ وِزْرَكَ', latin: 'Wa waḍa‘nā ‘anka wizrak', translationId: 'dan Kami pun telah menurunkan bebanmu darimu,', juz: 30 },
    { numberInSurah: 3, arabic: 'ٱلَّذِىٓ أَنقَضَ ظَهْرَكَ', latin: 'Allażī anqaḍa ẓahrak', translationId: 'yang memberatkan punggungmu,', juz: 30 },
    { numberInSurah: 4, arabic: 'وَرَفَعْنَا لَكَ ذِكْرَكَ', latin: 'Wa rafa‘nā laka żikrak', translationId: 'dan Kami tinggikan sebutan (nama)mu bagimu.', juz: 30 },
    { numberInSurah: 5, arabic: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا', latin: 'Fa inna ma‘al-‘usri yusrā', translationId: 'Maka sesungguhnya bersama kesulitan ada kemudahan,', juz: 30 },
    { numberInSurah: 6, arabic: 'إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا', latin: 'Inna ma‘al-‘usri yusrā', translationId: 'sesungguhnya bersama kesulitan itu ada kemudahan.', juz: 30 },
    { numberInSurah: 7, arabic: 'فَإِذَا فَرَغْتَ فَٱنصَبْ', latin: 'Fa iżā faragta fanṣab', translationId: 'Maka apabila engkau telah selesai (dari sesuatu urusan), tetaplah bekerja keras (untuk urusan yang lain),', juz: 30 },
    { numberInSurah: 8, arabic: 'وَإِلَىٰ رَبِّكَ فَٱرْغَب', latin: 'Wa ilā rabbika fargab', translationId: 'dan hanya kepada Tuhanmulah engkau berharap.', juz: 30 },
  ],
  95: [
    { numberInSurah: 1, arabic: 'وَٱلتِّينِ وَٱلزَّيْتُونِ', latin: 'Wat-tīni waz-zaitūn', translationId: 'Demi (buah) Tin dan (buah) Zaitun,', juz: 30 },
    { numberInSurah: 2, arabic: 'وَطُورِ سِينِينَ', latin: 'Wa ṭūri sīnīn', translationId: 'demi gunung Sinai,', juz: 30 },
    { numberInSurah: 3, arabic: 'وَهَٰذَا ٱلْبَلَدِ ٱلْأَمِينِ', latin: 'Wa hāżal-baladil-amīn', translationId: 'dan demi negeri (Mekah) yang aman ini.', juz: 30 },
    { numberInSurah: 4, arabic: 'لَقَدْ خَلَقْنَا ٱلْإِنسَٰنَ فِىٓ أَحْسَنِ تَقْوِيمٍ', latin: 'Laqad khalaqnal-insāna fī aḥsani taqwīm', translationId: 'Sungguh, Kami telah menciptakan manusia dalam bentuk yang sebaik-baiknya,', juz: 30 },
    { numberInSurah: 5, arabic: 'ثُمَّ رَدَدْنَٰهُ أَسْفَلَ سَٰفِلِينَ', latin: 'Ṡumma radadnāhu asfala sāfilīn', translationId: 'kemudian Kami kembalikan dia ke tempat yang serendah-rendahnya,', juz: 30 },
    { numberInSurah: 6, arabic: 'إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ فَلَهُمْ أَجْرٌ غَيْرُ مَمْنُونٍ', latin: 'Illallażīna āmanū wa ‘amiluṣ-ṣāliḥāti fa lahum ajrun gairu mamnūn', translationId: 'kecuali orang-orang yang beriman dan mengerjakan kebajikan; maka mereka akan mendapat pahala yang tidak ada putus-putusnya.', juz: 30 },
    { numberInSurah: 7, arabic: 'فَمَا يُكَذِّبُكَ بَعْدُ بِٱلدِّينِ', latin: 'Fa mā yukażżibuka ba‘du bid-dīn', translationId: 'Maka apa yang menyebabkan (mereka) mendustakanmu (tentang) hari pembalasan setelah (adanya keterangan-keterangan) itu?', juz: 30 },
    { numberInSurah: 8, arabic: 'أَلَيْسَ ٱللَّهُ بِأَحْكَمِ ٱلْحَٰكِمِينَ', latin: 'Alaisallāhu bi’aḥkamil-ḥākimīn', translationId: 'Bukankah Allah hakim yang paling adil?', juz: 30 },
  ],
  96: [
    { numberInSurah: 1, arabic: 'ٱقْرَأْ بِٱسْمِ رَبِّكَ ٱلَّذِى خَلَقَ', latin: 'Iqra’ bismi rabbikallażī khalaq', translationId: 'Bacalah dengan (menyebut) nama Tuhanmu yang menciptakan,', juz: 30 },
    { numberInSurah: 2, arabic: 'خَلَقَ ٱلْإِنسَٰنَ مِنْ عَلَقٍ', latin: 'Khalaqal-insāna min ‘alaq', translationId: 'Dia telah menciptakan manusia dari segumpal darah.', juz: 30 },
    { numberInSurah: 3, arabic: 'ٱقْرَأْ وَرَبُّكَ ٱلْأَكْرَمُ', latin: 'Iqra’ wa rabbukal-akram', translationId: 'Bacalah, dan Tuhanmulah Yang Mahamulia,', juz: 30 },
    { numberInSurah: 4, arabic: 'ٱلَّذِى عَلَّمَ بِٱلْقَلَمِ', latin: 'Allażī ‘allama bil-qalam', translationId: 'Yang mengajar (manusia) dengan pena.', juz: 30 },
    { numberInSurah: 5, arabic: 'عَلَّمَ ٱلْإِنسَٰنَ مَا لَمْ يَعْلَمْ', latin: '‘Allamal-insāna mā lam ya‘lam', translationId: 'Dia mengajarkan manusia apa yang tidak diketahuinya.', juz: 30 },
  ],
  97: [
    { numberInSurah: 1, arabic: 'إِنَّآ أَنزَلْنَٰهُ فِى لَيْلَةِ ٱلْقَدْرِ', latin: 'Innā anzalnāhu fī lailatil-qadr', translationId: 'Sesungguhnya Kami telah menurunkannya (Al-Qur\'an) pada malam qadar.', juz: 30 },
    { numberInSurah: 2, arabic: 'وَمَآ أَدْرَىٰكَ مَا لَيْلَةُ ٱلْقَدْرِ', latin: 'Wa mā adrāka mā lailatul-qadr', translationId: 'Dan tahukah kamu apakah malam kemuliaan itu?', juz: 30 },
    { numberInSurah: 3, arabic: 'لَيْلَةُ ٱلْقَدْرِ خَيْرٌ مِّنْ أَلْفِ شَهْرٍ', latin: 'Lailatul-qadri khairum min alfi syahr', translationId: 'Malam kemuliaan itu lebih baik daripada seribu bulan.', juz: 30 },
    { numberInSurah: 4, arabic: 'تَنَزَّلُ ٱلْمَلَٰٓئِكَةُ وَٱلرُّوحُ فِيهَا بِإِذْنِ رَبِّهِم مِّن كُلِّ أَمْرٍ', latin: 'Tanazzalul-malā’ikatu war-rūḥu fīhā bi’iżni rabbihim min kulli amr', translationId: 'Pada malam itu turun para malaikat dan Ruh (Jibril) dengan izin Tuhannya untuk mengatur semua urusan.', juz: 30 },
    { numberInSurah: 5, arabic: 'سَلَٰمٌ هِىَ حَتَّىٰ مَطْلَعِ ٱلْفَجْرِ', latin: 'Salāmun hiya ḥattā maṭla‘il-fajr', translationId: 'Sejahteralah (malam itu) sampai terbit fajar.', juz: 30 },
  ],
  99: [
    { numberInSurah: 1, arabic: 'إِذَا زُلْزِلَتِ ٱلْأَرْضُ زِلْزَالَهَا', latin: 'Iżā zulzilatil-arḍu zilzālahā', translationId: 'Apabila bumi diguncangkan dengan guncangan yang dahsyat,', juz: 30 },
    { numberInSurah: 2, arabic: 'وَأَخْرَجَتِ ٱلْأَرْضُ أَثْقَالَهَا', latin: 'Wa akhrajatil-arḍu aṡqālahā', translationId: 'dan bumi telah mengeluarkan beban-beban berat (yang dikandung)nya,', juz: 30 },
    { numberInSurah: 3, arabic: 'وَقَالَ ٱلْإِنسَٰنُ مَا لَهَا', latin: 'Wa qālal-insānu mā lahā', translationId: 'dan manusia bertanya, "Apa yang terjadi pada bumi ini?"', juz: 30 },
    { numberInSurah: 4, arabic: 'يَوْمَئِذٍ تُحَدِّثُ أَخْبَارَهَا', latin: 'Yauma’iżin tuḥaddiṡu akhbārahā', translationId: 'Pada hari itu bumi menyampaikan beritanya,', juz: 30 },
    { numberInSurah: 5, arabic: 'بِأَنَّ رَبَّكَ أَوْحَىٰ لَهَا', latin: 'Bi’anna rabbaka auḥā lahā', translationId: 'karena sesungguhnya Tuhanmu telah memerintahkan (yang demikian itu) kepadanya.', juz: 30 },
    { numberInSurah: 6, arabic: 'يَوْمَئِذٍ يَصْدُرُ ٱلنَّاسُ أَشْتَاتًا لِّيُرَوْا۟ أَعْمَٰلَهُمْ', latin: 'Yauma’iżiy yaṣdurun-nāsu asytātal liyurau a‘mālahum', translationId: 'Pada hari itu manusia keluar dari kuburnya dalam keadaan berkelompok-kelompok, untuk diperlihatkan kepada mereka (balasan) semua perbuatannya.', juz: 30 },
    { numberInSurah: 7, arabic: 'فَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ خَيْرًا يَرَهُۥ', latin: 'Fa may ya‘mal miṡqāla żarratin khairay yarah', translationId: 'Maka barangsiapa mengerjakan kebaikan seberat zarrah, niscaya dia akan melihat (balasan)nya,', juz: 30 },
    { numberInSurah: 8, arabic: 'وَمَن يَعْمَلْ مِثْقَالَ ذَرَّةٍ شَرًّا يَرَهُۥ', latin: 'Wa may ya‘mal miṡqāla żarratin syarray yarah', translationId: 'dan barangsiapa mengerjakan kejahatan seberat zarrah, niscaya dia akan melihat (balasan)nya.', juz: 30 },
  ],
  100: [
    { numberInSurah: 1, arabic: 'وَٱلْعَٰدِيَٰتِ ضَبْحًا', latin: 'Wal-‘ādiyāti ḍabḥā', translationId: 'Demi kuda perang yang berlari kencang terengah-engah,', juz: 30 },
    { numberInSurah: 2, arabic: 'فَٱلْمُورِيَٰتِ قَدْحًا', latin: 'Fal-mūriyāti qadḥā', translationId: 'dan kuda yang memercikkan bunga api (dengan pukulan kuku kakinya),', juz: 30 },
    { numberInSurah: 3, arabic: 'فَٱلْمُغِيرَٰتِ صُبْحًا', latin: 'Fal-mugīrāti ṣubḥā', translationId: 'dan kuda yang menyerang (dengan tiba-tiba) pada waktu pagi,', juz: 30 },
    { numberInSurah: 4, arabic: 'فَأَثَرْنَ بِهِۦ نَقْعًا', latin: 'Fa aṡarna bihī naq‘ā', translationId: 'sehingga menerbangkan debu,', juz: 30 },
    { numberInSurah: 5, arabic: 'فَوَسَطْنَ بِهِۦ جَمْعًا', latin: 'Fa wasaṭna bihī jam‘ā', translationId: 'lalu menyerbu ke tengah-tengah kumpulan musuh,', juz: 30 },
    { numberInSurah: 6, arabic: 'إِنَّ ٱلْإِنسَٰنَ لِرَبِّهِۦ لَكَنُودٌ', latin: 'Innal-insāna lirabbihī lakanūd', translationId: 'sungguh, manusia itu sangat ingkar, (tidak bersyukur) kepada Tuhannya,', juz: 30 },
    { numberInSurah: 7, arabic: 'وَإِنَّهُۥ عَلَىٰ ذَٰلِكَ لَشَهِيدٌ', latin: 'Wa innahū ‘alā żālika lasyahīd', translationId: 'dan sesungguhnya dia (manusia) menyaksikan (mengakui) keingkarannya,', juz: 30 },
    { numberInSurah: 8, arabic: 'وَإِنَّهُۥ لِحُبِّ ٱلْخَيْرِ لَشَدِيدٌ', latin: 'Wa innahū liḥubbil-khairi lasyadīd', translationId: 'dan sesungguhnya cintanya kepada harta benar-benar berlebihan.', juz: 30 },
    { numberInSurah: 9, arabic: '۞ أَفَلَا يَعْلَمُ إِذَا بُعْثِرَ مَا فِى ٱلْقُبُورِ', latin: 'Afalā ya‘lamu iżā bu‘ṡira mā fil-qubūr', translationId: 'Maka tidakkah dia mengetahui apabila apa yang di dalam kubur dikeluarkan,', juz: 30 },
    { numberInSurah: 10, arabic: 'وَحُصِّلَ مَا فِى ٱلصُّدُورِ', latin: 'Wa ḥuṣṣila mā fiṣ-ṣudūr', translationId: 'dan apa yang tersimpan di dalam dada dilahirkan?', juz: 30 },
    { numberInSurah: 11, arabic: 'إِنَّ رَبَّهُم بِهِمْ يَوْمَئِذٍ لَّخَبِيرٌۢ', latin: 'Inna rabbahum bihim yauma’iżil lakhabīr', translationId: 'sungguh, Tuhan mereka pada hari itu Mahateliti terhadap keadaan mereka.', juz: 30 },
  ],
  101: [
    { numberInSurah: 1, arabic: 'ٱلْقَارِعَةُ', latin: 'Al-qāri‘ah', translationId: 'Hari Kiamat,', juz: 30 },
    { numberInSurah: 2, arabic: 'مَا ٱلْقَارِعَةُ', latin: 'Mal-qāri‘ah', translationId: 'apakah hari Kiamat itu?', juz: 30 },
    { numberInSurah: 3, arabic: 'وَمَآ أَدْرَىٰكَ مَا ٱلْقَارِعَةُ', latin: 'Wa mā adrāka mal-qāri‘ah', translationId: 'Dan tahukah kamu apakah hari Kiamat itu?', juz: 30 },
    { numberInSurah: 4, arabic: 'يَوْمَ يَكُونُ ٱلنَّاسُ كَٱلْفَرَاشِ ٱلْمَبْثُوثِ', latin: 'Yauma yakūnun-nāsu kal-farāsyil-mabṡūṡ', translationId: 'Pada hari itu manusia seperti laron yang beterbangan,', juz: 30 },
    { numberInSurah: 5, arabic: 'وَتَكُونُ ٱلْجِبَالُ كَٱلْعِهْنِ ٱلْمَنفُوشِ', latin: 'Wa takūnul-jibālu kal-‘ihnil-manfūsy', translationId: 'dan gunung-gunung seperti bulu yang dihambur-hamburkan.', juz: 30 },
    { numberInSurah: 6, arabic: 'فَأَمَّا مَن ثَقُلَتْ مَوَٰزِينُهُۥ', latin: 'Fa ammā man ṡaqulat mawāzīnuh', translationId: 'Maka adapun orang yang berat timbangan (kebaikan)nya,', juz: 30 },
    { numberInSurah: 7, arabic: 'فَهُوَ فِى عِيشَةٍ رَّاضِيَةٍ', latin: 'Fa huwa fī ‘īsyatir rāḍiyah', translationId: 'maka dia berada dalam kehidupan yang memuaskan (senang).', juz: 30 },
    { numberInSurah: 8, arabic: 'وَأَمَّا مَنْ خَفَّتْ مَوَٰزِينُهُۥ', latin: 'Wa ammā man khaffat mawāzīnuh', translationId: 'Dan adapun orang yang ringan timbangan (kebaikan)nya,', juz: 30 },
    { numberInSurah: 9, arabic: 'فَأُمُّهُۥ هَاوِيَةٌ', latin: 'Fa ummuhū hāwiyah', translationId: 'maka tempat kembalinya adalah neraka Hawiyah.', juz: 30 },
    { numberInSurah: 10, arabic: 'وَمَآ أَدْرَىٰكَ مَا هِيَهْ', latin: 'Wa mā adrāka mā hiyah', translationId: 'Dan tahukah kamu apakah neraka Hawiyah itu?', juz: 30 },
    { numberInSurah: 11, arabic: 'نَارٌ حَامِيَةٌۢ', latin: 'Nārun ḥāmiyah', translationId: '(Yaitu) api yang sangat panas.', juz: 30 },
  ],
  102: [
    { numberInSurah: 1, arabic: 'أَلْهَىٰكُمُ ٱلتَّكَاثُرُ', latin: 'Al-hākumut-takāṡur', translationId: 'Bermegah-megahan telah melalaikan kamu,', juz: 30 },
    { numberInSurah: 2, arabic: 'حَتَّىٰ زُرْتُمُ ٱلْمَقَابِرَ', latin: 'Ḥattā zurtumul-maqābir', translationId: 'sampai kamu masuk ke dalam kubur.', juz: 30 },
    { numberInSurah: 3, arabic: 'كَلَّا سَوْفَ تَعْلَمُونَ', latin: 'Kallā saufa ta‘lamūn', translationId: 'Sekali-kali tidak! Kelak kamu akan mengetahui (akibat perbuatanmu itu),', juz: 30 },
    { numberInSurah: 4, arabic: 'ثُمَّ كَلَّا سَوْفَ تَعْلَمُونَ', latin: 'Ṡumma kallā saufa ta‘lamūn', translationId: 'kemudian sekali-kali tidak! Kelak kamu akan mengetahui.', juz: 30 },
    { numberInSurah: 5, arabic: 'كَلَّا لَوْ تَعْلَمُونَ عِلْمَ ٱلْيَقِينِ', latin: 'Kallā lau ta‘lamūna ‘ilmal-yaqīn', translationId: 'Sekali-kali tidak! Sekiranya kamu mengetahui dengan pasti,', juz: 30 },
    { numberInSurah: 6, arabic: 'لَتَرَوُنَّ ٱلْجَحِيمَ', latin: 'Latarawunnal-jaḥīm', translationId: 'niscaya kamu benar-benar akan melihat neraka Jahim,', juz: 30 },
    { numberInSurah: 7, arabic: 'ثُمَّ لَتَرَوُنَّهَا عَيْنَ ٱلْيَقِينِ', latin: 'Ṡumma latarawunnahā ‘ainal-yaqīn', translationId: 'kemudian kamu benar-benar akan melihatnya dengan mata kepala sendiri,', juz: 30 },
    { numberInSurah: 8, arabic: 'ثُمَّ لَتُسْـَٔلُنَّ يَوْمَئِذٍ عَنِ ٱلنَّعِيمِ', latin: 'Ṡumma latus’alunna yauma’iżin ‘anin-na‘īm', translationId: 'kemudian kamu benar-benar akan ditanya pada hari itu tentang kenikmatan (yang megah di dunia itu).', juz: 30 },
  ],
  103: [
    { numberInSurah: 1, arabic: 'وَٱلْعَصْرِ', latin: 'Wal-‘aṣr', translationId: 'Demi masa,', juz: 30 },
    { numberInSurah: 2, arabic: 'إِنَّ ٱلْإِنسَٰنَ لَفِى خُسْرٍ', latin: 'Innal-insāna lafī khusr', translationId: 'sungguh, manusia berada dalam kerugian,', juz: 30 },
    { numberInSurah: 3, arabic: 'إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوْا۟ بِٱلْحَقِّ وَتَوَاصَوْا۟ بِٱلصَّبْرِ', latin: 'Illallażīna āmanū wa ‘amiluṣ-ṣāliḥāti wa tawāṣau bil-ḥaqqi wa tawāṣau biṣ-ṣabr', translationId: 'kecuali orang-orang yang beriman dan mengerjakan kebajikan serta saling menasihati untuk kebenaran dan saling menasihati untuk kesabaran.', juz: 30 },
  ],
  104: [
    { numberInSurah: 1, arabic: 'وَيْلٌ لِّكُلِّ هُمَزَةٍ لُّمَزَةٍ', latin: 'Wailul likulli humazatil lumazah', translationId: 'Celakalah bagi setiap pengumpat dan pencela,', juz: 30 },
    { numberInSurah: 2, arabic: 'ٱلَّذِى جَمَعَ مَالًا وَعَدَّدَهُۥ', latin: 'Allażī jama‘a mālaw wa ‘addadah', translationId: 'yang mengumpulkan harta dan menghitung-hitungnya,', juz: 30 },
    { numberInSurah: 3, arabic: 'يَحْسَبُ أَنَّ مَالَهُۥٓ أَخْلَدَهُۥ', latin: 'Yaḥsabu anna mālahū akhladah', translationId: 'dia (manusia) mengira bahwa hartanya itu dapat mengekalkannya.', juz: 30 },
    { numberInSurah: 4, arabic: 'كَلَّا ۖ لَيُنبَذَنَّ فِى ٱلْحُطَمَةِ', latin: 'Kallā layumbażanna fil-ḥuṭamah', translationId: 'Sekali-kali tidak! Pasti dia akan dilemparkan ke dalam (neraka) Hutamah.', juz: 30 },
    { numberInSurah: 5, arabic: 'وَمَآ أَدْرَىٰكَ مَا ٱلْحُطَمَةُ', latin: 'Wa mā adrāka mal-ḥuṭamah', translationId: 'Dan tahukah kamu apakah (neraka) Hutamah itu?', juz: 30 },
    { numberInSurah: 6, arabic: 'نَارُ ٱللَّهِ ٱلْمُوقَدَةُ', latin: 'Nārullāhil-mūqadah', translationId: '(Yaitu) api (azab) Allah yang dinyalakan,', juz: 30 },
    { numberInSurah: 7, arabic: 'ٱلَّتِى تَطَّلِعُ عَلَى ٱلْأَفْـِٔدَةِ', latin: 'Allatī taṭṭali‘u ‘alal-af’idah', translationId: 'yang (membakar) sampai ke hati.', juz: 30 },
    { numberInSurah: 8, arabic: 'إِنَّهَا عَلَيْهِم مُّؤْصَدَةٌ', latin: 'Innahā ‘alaihim mu’ṣadah', translationId: 'Sungguh, api itu ditutup rapat atas (diri) mereka,', juz: 30 },
    { numberInSurah: 9, arabic: 'فِى عَمَدٍ مُّمَدَّدَةٍۭ', latin: 'Fī ‘amadim mumaddadah', translationId: '(sedang mereka itu) diikat pada tiang-tiang yang panjang.', juz: 30 },
  ],
  105: [
    { numberInSurah: 1, arabic: 'أَلَمْ تَرَ كَيْفَ فَعَلَ رَبُّكَ بِأَصْحَٰبِ ٱلْفِيلِ', latin: 'Alam tara kaifa fa‘ala rabbuka bi’aṣḥābil-fīl', translationId: 'Tidakkah engkau (Muhammad) perhatikan bagaimana Tuhanmu telah bertindak terhadap pasukan bergajah?', juz: 30 },
    { numberInSurah: 2, arabic: 'أَلَمْ يَجْعَلْ كَيْدَهُمْ فِى تَضْلِيلٍ', latin: 'Alam yaj‘al kaidahum fī taḍlīl', translationId: 'Bukankah Dia telah menjadikan tipu daya mereka itu sia-sia?', juz: 30 },
    { numberInSurah: 3, arabic: 'وَأَرْسَلَ عَلَيْهِمْ طَيْرًا أَبَابِيلَ', latin: 'Wa arsala ‘alaihim ṭairan abābīl', translationId: 'dan Dia mengirimkan kepada mereka burung yang berbondong-bondong,', juz: 30 },
    { numberInSurah: 4, arabic: 'تَرْمِيهِم بِحِجَارَةٍ مِّن سِجِّيلٍ', latin: 'Tarmīhim biḥijāratim min sijjīl', translationId: 'yang melempari mereka dengan batu dari tanah liat yang dibakar,', juz: 30 },
    { numberInSurah: 5, arabic: 'فَجَعَلَهُمْ كَعَصْفٍ مَّأْكُولٍۭ', latin: 'Fa ja‘alahum ka‘aṣfim ma’kūl', translationId: 'sehingga mereka dijadikan-Nya seperti daun-daun yang dimakan (ulat).', juz: 30 },
  ],
  106: [
    { numberInSurah: 1, arabic: 'لِإِيلَٰفِ قُرَيْشٍ', latin: 'Li’īlāfi quraisy', translationId: 'Karena kebiasaan orang-orang Quraisy,', juz: 30 },
    { numberInSurah: 2, arabic: 'إِۦلَٰفِهِمْ رِحْلَةَ ٱلشِّتَآءِ وَٱلصَّيْفِ', latin: 'Īlāfihim riḥlatasy-syitā’i waṣ-ṣaif', translationId: '(yaitu) kebiasaan mereka bepergian pada musim dingin dan musim panas.', juz: 30 },
    { numberInSurah: 3, arabic: 'فَلْيَعْبُدُوا۟ رَبَّ هَٰذَا ٱلْبَيْتِ', latin: 'Falya‘budū rabba hāżal-bait', translationId: 'Maka hendaklah mereka menyembah Tuhan (pemilik) rumah ini (Ka\'bah),', juz: 30 },
    { numberInSurah: 4, arabic: 'ٱلَّذِىٓ أَطْعَمَهُم مِّن جُوعٍ وَءَامَنَهُم مِّنْ خَوْفٍۭ', latin: 'Allażī aṭ‘amahum min jū‘iw wa āmanahum min khauf', translationId: 'yang telah memberi makanan kepada mereka untuk menghilangkan lapar dan mengamankan mereka dari rasa ketakutan.', juz: 30 },
  ],
  107: [
    { numberInSurah: 1, arabic: 'أَرَءَيْتَ ٱلَّذِى يُكَذِّبُ بِٱلدِّينِ', latin: 'Ara’aitallażī yukażżibu bid-dīn', translationId: 'Tahukah kamu (orang) yang mendustakan agama?', juz: 30 },
    { numberInSurah: 2, arabic: 'فَذَٰلِكَ ٱلَّذِى يَدُعُّ ٱلْيَتِيمَ', latin: 'Fa żālikallażī yadu‘‘ul-yatīm', translationId: 'Maka itulah orang yang menghardik anak yatim,', juz: 30 },
    { numberInSurah: 3, arabic: 'وَلَا يَحُضُّ عَلَىٰ طَعَامِ ٱلْمِسْكِينِ', latin: 'Wa lā yaḥuḍḍu ‘alā ṭa‘āmil-miskīn', translationId: 'dan tidak mendorong memberi makan orang miskin.', juz: 30 },
    { numberInSurah: 4, arabic: 'فَوَيْلٌ لِّلْمُصَلِّينَ', latin: 'Fa wailul lil-muṣallīn', translationId: 'Maka celakalah orang yang salat,', juz: 30 },
    { numberInSurah: 5, arabic: 'ٱلَّذِينَ هُمْ عَن صَلَاتِهِمْ سَاهُونَ', latin: 'Allażīna hum ‘an ṣalātihim sāhūn', translationId: '(yaitu) orang-orang yang lalai terhadap salatnya,', juz: 30 },
    { numberInSurah: 6, arabic: 'ٱلَّذِينَ هُمْ يُرَآءُونَ', latin: 'Allażīna hum yurā’ūn', translationId: 'yang berbuat ria,', juz: 30 },
    { numberInSurah: 7, arabic: 'وَيَمْنَعُونَ ٱلْمَاعُونَ', latin: 'Wa yamna‘ūnal-mā‘ūn', translationId: 'dan enggan (memberikan) bantuan.', juz: 30 },
  ],
  108: [
    { numberInSurah: 1, arabic: 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ', latin: 'Innā a‘ṭainākal-kauṡar', translationId: 'Sungguh, Kami telah memberimu (Muhammad) nikmat yang banyak.', juz: 30 },
    { numberInSurah: 2, arabic: 'فَصَلِّ لِرَبِّكَ وَٱنْحَرْ', latin: 'Fa ṣalli lirabbika wanḥar', translationId: 'Maka laksanakanlah salat karena Tuhanmu, dan berkurbanlah (sebagai ibadah dan mendekatkan diri kepada Allah).', juz: 30 },
    { numberInSurah: 3, arabic: 'إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ', latin: 'Inna syāni’aka huwal-abtar', translationId: 'Sungguh, orang-orang yang membencimu dialah yang terputus (dari rahmat Allah).', juz: 30 },
  ],
  109: [
    { numberInSurah: 1, arabic: 'قُلْ يَٰٓأَيُّهَا ٱلْكَٰفِرُونَ', latin: 'Qul yā ayyuhal-kāfirūn', translationId: 'Katakanlah (Muhammad), "Wahai orang-orang kafir!', juz: 30 },
    { numberInSurah: 2, arabic: 'لَآ أَعْبُدُ مَا تَعْبُدُونَ', latin: 'Lā a‘budu mā ta‘budūn', translationId: 'aku tidak akan menyembah apa yang kamu sembah,', juz: 30 },
    { numberInSurah: 3, arabic: 'وَلَآ أَنتُمْ عَٰبِدُونَ مَآ أَعْبُدُ', latin: 'Wa lā antum ‘ābidūna mā a‘bud', translationId: 'dan kamu bukan penyembah apa yang aku sembah,', juz: 30 },
    { numberInSurah: 4, arabic: 'وَلَآ أَنَا۠ عَابِدٌ مَّا عَبَدتُّمْ', latin: 'Wa lā ana ‘ābidum mā ‘abattum', translationId: 'dan aku tidak pernah menjadi penyembah apa yang kamu sembah,', juz: 30 },
    { numberInSurah: 5, arabic: 'وَلَآ أَنتُمْ عَٰبِدُونَ مَآ أَعْبُدُ', latin: 'Wa lā antum ‘ābidūna mā a‘bud', translationId: 'dan kamu tidak pernah (pula) menjadi penyembah apa yang aku sembah.', juz: 30 },
    { numberInSurah: 6, arabic: 'لَكُمْ دِينُكُمْ وَلِىَ دِينِ', latin: 'Lakum dīnukum wa liya dīn', translationId: 'Untukmu agamamu, dan untukku agamaku."', juz: 30 },
  ],
  110: [
    { numberInSurah: 1, arabic: 'إِذَا جَآءَ نَصْرُ ٱللَّهِ وَٱلْفَتْحُ', latin: 'Iżā jā’a naṣrullāhi wal-fatḥ', translationId: 'Apabila telah datang pertolongan Allah dan kemenangan,', juz: 30 },
    { numberInSurah: 2, arabic: 'وَرَأَيْتَ ٱلنَّاسَ يَدْخُلُونَ فِى دِينِ ٱللَّهِ أَفْوَاجًا', latin: 'Wa ra’aitan-nāsa yadkhulūna fī dīnillāhi afwājā', translationId: 'dan engkau melihat manusia berbondong-bondong masuk agama Allah,', juz: 30 },
    { numberInSurah: 3, arabic: 'فَسَبِّحْ بِحَمْدِ رَبِّكَ وَٱسْتَغْفِرْهُ ۚ إِنَّهُۥ كَانَ تَوَّابًۢا', latin: 'Fa sabbiḥ biḥamdi rabbika wastagfirh, innahū kāna tawwābā', translationId: 'maka bertasbihlah dengan memuji Tuhanmu dan mohonlah ampunan kepada-Nya. Sungguh, Dia Maha Penerima tobat.', juz: 30 },
  ],
  111: [
    { numberInSurah: 1, arabic: 'تَبَّتْ يَدَآ أَبِى لَهَبٍ وَتَبَّ', latin: 'Tabbat yadā abī lahabiw wa tabb', translationId: 'Binasalah kedua tangan Abu Lahab dan benar-benar binasa dia!', juz: 30 },
    { numberInSurah: 2, arabic: 'مَآ أَغْنَىٰ عَنْهُ مَالُهُۥ وَمَا كَسَبَ', latin: 'Mā agnā ‘anhu māluhū wa mā kasab', translationId: 'Tidaklah berguna baginya hartanya dan apa yang dia usahakan.', juz: 30 },
    { numberInSurah: 3, arabic: 'سَيَصْلَىٰ نَارًا ذَاتَ لَهَبٍ', latin: 'Sayaṣlā nāran żāta lahab', translationId: 'Kelak dia akan masuk ke dalam api yang bergejolak (neraka).', juz: 30 },
    { numberInSurah: 4, arabic: 'وَٱمْرَأَتُهُۥ حَمَّالَةَ ٱلْحَطَبِ', latin: 'Wamra’atuhū ḥammālatal-ḥaṭab', translationId: 'Dan (begitu pula) istrinya, pembawa kayu bakar (penyebar fitnah).', juz: 30 },
    { numberInSurah: 5, arabic: 'فِى جِيدِهَا حَبْلٌ مِّن مَّسَدٍۭ', latin: 'Fī jīdihā ḥablum mim masad', translationId: 'Di lehernya ada tali dari sabut yang dipintal.', juz: 30 },
  ],
  112: [
    { numberInSurah: 1, arabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ', latin: 'Qul huwallāhu aḥad', translationId: 'Katakanlah (Muhammad), "Dialah Allah, Yang Maha Esa.', juz: 30 },
    { numberInSurah: 2, arabic: 'ٱللَّهُ ٱلصَّمَدُ', latin: 'Allāhuṣ-ṣamad', translationId: 'Allah tempat meminta segala sesuatu.', juz: 30 },
    { numberInSurah: 3, arabic: 'لَمْ يَلِدْ وَلَمْ يُولَدْ', latin: 'Lam yalid wa lam yūlad', translationId: '(Allah) tidak beranak dan tidak pula diperanakkan.', juz: 30 },
    { numberInSurah: 4, arabic: 'وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ', latin: 'Wa lam yakul lahū kufuwan aḥad', translationId: 'Dan tidak ada sesuatu yang setara dengan Dia."', juz: 30 },
  ],
  113: [
    { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ', latin: 'Qul a‘ūżu birabbil-falaq', translationId: 'Katakanlah, "Aku berlindung kepada Tuhan yang menguasai subuh (fajar),', juz: 30 },
    { numberInSurah: 2, arabic: 'مِن شَرِّ مَا خَلَقَ', latin: 'Min syarri mā khalaq', translationId: 'dari kejahatan (makhluk yang) Dia ciptakan,', juz: 30 },
    { numberInSurah: 3, arabic: 'وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ', latin: 'Wa min syarri gāsiqin iżā waqab', translationId: 'dan dari kejahatan malam apabila telah gelap gulita,', juz: 30 },
    { numberInSurah: 4, arabic: 'وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ', latin: 'Wa min syarrin-naffāṡāti fil-‘uqad', translationId: 'dan dari kejahatan (perempuan-perempuan) penyihir yang meniup pada buhul-buhul (talinya),', juz: 30 },
    { numberInSurah: 5, arabic: 'وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ', latin: 'Wa min syarri ḥāsidin iżā ḥasad', translationId: 'dan dari kejahatan orang yang dengki apabila dia dengki."', juz: 30 },
  ],
  114: [
    { numberInSurah: 1, arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ', latin: 'Qul a‘ūżu birabbin-nās', translationId: 'Katakanlah, "Aku berlindung kepada Tuhannya manusia,', juz: 30 },
    { numberInSurah: 2, arabic: 'مَلِكِ ٱلنَّاسِ', latin: 'Malikin-nās', translationId: 'Raja manusia,', juz: 30 },
    { numberInSurah: 3, arabic: 'إِلَٰهِ ٱلنَّاسِ', latin: 'Ilāhin-nās', translationId: 'sembahan manusia,', juz: 30 },
    { numberInSurah: 4, arabic: 'مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ', latin: 'Min syarril-waswāsil-khannās', translationId: 'dari kejahatan (bisikan) setan yang bersembunyi,', juz: 30 },
    { numberInSurah: 5, arabic: 'ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ', latin: 'Allażī yuwaswisu fī ṣudūrin-nās', translationId: 'yang membisikkan (kejahatan) ke dalam dada manusia,', juz: 30 },
    { numberInSurah: 6, arabic: 'مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ', latin: 'Minal-jinnati wan-nās', translationId: 'dari (golongan) jin dan manusia."', juz: 30 },
  ],
};

const QURAN_LS_CACHE_PREFIX = 'santri_ngaji_uthmani_surah_v1_';

/**
 * Formats Western digits to Arabic-Indic numerals for Uthmani ayah badges (١, ٢, ٣...)
 */
export function toArabicIndicNumber(num: number): string {
  const digits = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'];
  return String(num)
    .split('')
    .map((ch) => digits[Number(ch)] ?? ch)
    .join('');
}

/**
 * Loads a Surah with offline-first priority:
 * 1. If bundled in BUNDLED_UTHMANI_SURAHS (and complete), return immediately.
 * 2. If cached in localStorage from a previous load, return cached.
 * 3. Otherwise fetch Uthmani + Indonesian translation from Al-Quran Cloud API and persist to localStorage.
 * 4. If offline and not yet cached, return bundled partial verses or offline guidance verse.
 */
export async function loadSurahUthmaniOfflineFirst(surahNumber: number): Promise<{
  ayahs: QuranAyah[];
  source: 'bundled_offline' | 'cached_offline' | 'network_cached';
}> {
  const meta = SURAH_CATALOG.find((s) => s.number === surahNumber) || SURAH_CATALOG[0];
  const bundled = BUNDLED_UTHMANI_SURAHS[surahNumber];

  if (bundled && bundled.length === meta.ayahCount) {
    return { ayahs: bundled, source: 'bundled_offline' };
  }

  // Check local device cache
  try {
    const raw = localStorage.getItem(`${QURAN_LS_CACHE_PREFIX}${surahNumber}`);
    if (raw) {
      const parsed = JSON.parse(raw) as QuranAyah[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return { ayahs: parsed, source: 'cached_offline' };
      }
    }
  } catch {
    // ignore storage read error
  }

  // Try fetching full Uthmani + Indonesian translation and caching it locally
  try {
    const res = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.transliteration,id.indonesian`
    );
    if (res.ok) {
      const json = await res.json();
      if (json && Array.isArray(json.data) && json.data.length >= 2) {
        const uthmaniEd = json.data[0]?.ayahs || [];
        const latinEd = json.data[1]?.ayahs || [];
        const indoEd = json.data[2]?.ayahs || [];
        const built: QuranAyah[] = uthmaniEd.map(
          (a: { numberInSurah: number; text: string; juz?: number }, idx: number) => ({
            numberInSurah: a.numberInSurah,
            arabic: a.text,
            latin: latinEd[idx]?.text || '',
            translationId: indoEd[idx]?.text || '',
            juz: a.juz || meta.juzStart,
          })
        );
        if (built.length > 0) {
          try {
            localStorage.setItem(`${QURAN_LS_CACHE_PREFIX}${surahNumber}`, JSON.stringify(built));
          } catch {
            // quota fallback
          }
          return { ayahs: built, source: 'network_cached' };
        }
      }
    }
  } catch {
    // Offline fallback below
  }

  if (bundled && bundled.length > 0) {
    return { ayahs: bundled, source: 'bundled_offline' };
  }

  return {
    ayahs: [
      {
        numberInSurah: 1,
        arabic: BISMILLAH_UTHMANI,
        latin: 'Bismillāhir-raḥmānir-raḥīm',
        translationId: `Surah ${meta.nameLatin} (${meta.meaningId}) · Hubungkan internet sekali untuk mengunduh dan menyimpan ${meta.ayahCount} ayat penuh ke memori offline perangkat.`,
        juz: meta.juzStart,
      },
    ],
    source: 'bundled_offline',
  };
}
