export interface DailyMoodOption {
  id: string;
  label: string;
  dotColor: string;
  selectedBg: string;
  badgeBg: string;
}

export const MOOD_OPTIONS: DailyMoodOption[] = [
  {
    id: "calm",
    label: "Tenang",
    dotColor: "bg-[#10B981]",
    selectedBg: "bg-emerald-50/80 border-emerald-500 text-emerald-950 font-medium",
    badgeBg: "bg-emerald-500",
  },
  {
    id: "energetic",
    label: "Bersemangat",
    dotColor: "bg-[#2563EB]",
    selectedBg: "bg-blue-50/80 border-blue-500 text-blue-950 font-medium",
    badgeBg: "bg-blue-600",
  },
  {
    id: "tired",
    label: "Lelah / Low Batt",
    dotColor: "bg-[#64748B]",
    selectedBg: "bg-slate-100 border-slate-500 text-slate-900 font-medium",
    badgeBg: "bg-slate-500",
  },
  {
    id: "anxious",
    label: "Cemas / Overthinking",
    dotColor: "bg-[#D97706]",
    selectedBg: "bg-amber-50/80 border-amber-500 text-amber-950 font-medium",
    badgeBg: "bg-amber-500",
  },
  {
    id: "down",
    label: "Sedih / Hampa",
    dotColor: "bg-[#6366F1]",
    selectedBg: "bg-indigo-50/80 border-indigo-500 text-indigo-950 font-medium",
    badgeBg: "bg-indigo-500",
  },
];

export interface AIJournalValidation {
  validatedAt: string;
  response: string;
  shortAffirmation?: string;
  hasHeavyDistress?: boolean;
  suggestedPath?: "mental-ai" | "psychologist-directory";
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  moodId?: string;
  moodLabel?: string;
  moodNote?: string;
  checkinTime?: string;
  journalText?: string;
  journalTime?: string;
  aiValidation?: AIJournalValidation;
}

export type DailyRecordsMap = Record<string, DailyRecord>;

export class DailyRecordModel {
  private static readonly STORAGE_KEY = "ruangmaba_daily_records";

  static formatDateKey(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  static formatIndonesianDate(dateStr: string): string {
    try {
      const [y, m, d] = dateStr.split("-").map(Number);
      const date = new Date(y, m - 1, d);
      const dayNames = [
        "Minggu",
        "Senin",
        "Selasa",
        "Rabu",
        "Kamis",
        "Jumat",
        "Sabtu",
      ];
      const monthNames = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ];
      const dayName = dayNames[date.getDay()];
      const monthName = monthNames[m - 1];
      return `${dayName}, ${d} ${monthName} ${y}`;
    } catch {
      return dateStr;
    }
  }

  static formatTimeShort(date: Date = new Date()): string {
    const hours = String(date.getHours()).padStart(2, "0");
    const mins = String(date.getMinutes()).padStart(2, "0");
    return `${hours}:${mins} WIB`;
  }

  private static addDays(baseDate: Date, days: number): Date {
    const result = new Date(baseDate);
    result.setDate(result.getDate() + days);
    return result;
  }

  static getInitialSeedData(): DailyRecordsMap {
    const now = new Date();
    const seed: DailyRecordsMap = {};

    // 1 hari lalu (Kemarin) - Jurnal tersimpan TANPA validasi AI agar user bisa mencoba "Minta Validasi AI"
    const d1 = this.formatDateKey(this.addDays(now, -1));
    seed[d1] = {
      date: d1,
      moodId: "tired",
      moodLabel: "Lelah / Low Batt",
      moodNote: "Selesai praktikum sampai sore, energi terkuras habis tapi laporan selesai dikumpulkan.",
      checkinTime: "17:35 WIB",
      journalText:
        "Hari ini bener-bener padat dari pagi kuliah teori lalu lanjut praktikum 4 jam di lab. Sempat ngerasa overwhelm waktu alat ukur sempat error, untung teman sekelompok saling bantu. Malam ini rasanya otak mau istirahat total dulu sebelum besok mulai lagi.",
      journalTime: "19:15 WIB",
      // aiValidation sengaja kosong agar user bisa menguji fitur "Minta Validasi AI"
    };

    // 2 hari lalu - Check-in Cemas & Jurnal dengan Validasi AI yang sudah ada
    const d2 = this.formatDateKey(this.addDays(now, -2));
    seed[d2] = {
      date: d2,
      moodId: "anxious",
      moodLabel: "Cemas / Overthinking",
      moodNote: "Mikirin presentasi tugas kelompok minggu depan di depan dosen pengampu.",
      checkinTime: "14:10 WIB",
      journalText:
        "Rasanya cemas banget tiap kali kepikiran harus presentasi di depan dosen dan satu angkatan. Takut salah ngomong atau ditanya hal yang nggak bisa kujawab. Padahal materi sudah disiapin setengah jalan, tapi rasa deg-degan ini susah hilang.",
      journalTime: "19:40 WIB",
      aiValidation: {
        validatedAt: "19:45 WIB",
        response:
          "Sangat wajar dan manusiawi merasa cemas menjelang presentasi besar di hadapan dosen dan teman seangkatan. Rasa gugup ini adalah tanda bahwa kamu sangat peduli dan ingin memberikan yang terbaik. Materi sudah kamu siapkan setengah jalan, dan kamu tidak sendirian menghadapinya. Tarik napas perlahan, fokus pada satu slide demi satu slide saat hari H nanti.",
        shortAffirmation:
          "Kecemasanmu valid, dan persiapanmu jauh lebih kuat dari keraguanmu.",
        hasHeavyDistress: false,
      },
    };

    // 3 hari lalu - Check-in Bersemangat & Jurnal dengan Validasi AI
    const d3 = this.formatDateKey(this.addDays(now, -3));
    seed[d3] = {
      date: d3,
      moodId: "energetic",
      moodLabel: "Bersemangat",
      moodNote: "Diskusi seru di perpustakaan bareng teman baru seputar tugas proyek kampus.",
      checkinTime: "15:20 WIB",
      journalText:
        "Hari ini ketemu beberapa teman baru di perpustakaan pusat. Kita bahas materi kuliah umum dan ternyata seru banget bertukar pandangan. Merasa lebih bersemangat dan percaya diri menjalani semester awal ini.",
      journalTime: "16:15 WIB",
      aiValidation: {
        validatedAt: "16:20 WIB",
        response:
          "Senang sekali membaca bahwa kamu menemukan energi positif dan teman bertukar pikiran di lingkungan kampus baru. Membangun koneksi dan saling mendukung di masa awal kuliah adalah langkah berharga yang membuat perjalanan akademik terasa jauh lebih bermakna dan menyenangkan.",
        shortAffirmation:
          "Langkah kecil dalam membuka diri membuka jalan pertemanan yang luas.",
        hasHeavyDistress: false,
      },
    };

    // 4 hari lalu - Check-in Tenang & Jurnal Santai
    const d4 = this.formatDateKey(this.addDays(now, -4));
    seed[d4] = {
      date: d4,
      moodId: "calm",
      moodLabel: "Tenang",
      moodNote: "Hari santai membaca buku dan merapikan kamar kos.",
      checkinTime: "11:00 WIB",
      journalText:
        "Hari yang damai. Memutuskan untuk jalan pagi sebentar, sarapan bubur hangat, lalu merapikan meja belajar. Rasanya pikiran jadi lebih lega dan siap menyambut jadwal perkuliahan minggu ini.",
      journalTime: "20:05 WIB",
      aiValidation: {
        validatedAt: "20:10 WIB",
        response:
          "Mengambil waktu untuk melambat, merawat diri, dan merapikan ruang di sekitarmu adalah bentuk regulasi diri yang sangat baik. Menjaga ritme tenang seperti ini akan membantumu tetap seimbang di tengah kesibukan kuliah.",
        shortAffirmation:
          "Ketenangan adalah fondasi terbaik untuk melangkah kembali.",
        hasHeavyDistress: false,
      },
    };

    return seed;
  }

  static getAllRecords(): DailyRecordsMap {
    if (typeof window === "undefined") {
      return this.getInitialSeedData();
    }
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (!stored) {
        const seed = this.getInitialSeedData();
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(stored);
    } catch {
      return this.getInitialSeedData();
    }
  }

  static getRecordByDate(dateStr: string): DailyRecord | undefined {
    const all = this.getAllRecords();
    return all[dateStr];
  }

  static saveRecord(record: DailyRecord): DailyRecordsMap {
    const all = this.getAllRecords();
    all[record.date] = record;
    if (typeof window !== "undefined") {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(all));
    }
    return all;
  }

  static resetToSeed(): DailyRecordsMap {
    const seed = this.getInitialSeedData();
    if (typeof window !== "undefined") {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(seed));
      localStorage.removeItem("ruangmaba_daily_mood");
    }
    return seed;
  }
}
