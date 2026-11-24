export interface PsychologistProfile {
  id: string;
  name: string;
  title: string;
  specialization: string[];
  primaryCategory: "Stres Akademik" | "Kecemasan" | "Karir & Jurusan" | "Burnout & Regulasi Emosi";
  experienceYears: number;
  almaMater: string;
  schedule: string;
  sessionType: string;
  bio: string;
}

export interface AppointmentRecord {
  id: string;
  psychologistId: string;
  psychologistName: string;
  studentName: string;
  preferredSlot: string;
  notes: string;
  bookedAt: string;
}

export const SEED_PSYCHOLOGISTS: PsychologistProfile[] = [
  {
    id: "psy-1",
    name: "Nadia Pramesti, M.Psi., Psikolog",
    title: "Psikolog Klinis Dewasa Muda",
    specialization: ["Stres Akademik", "Kecemasan Adaptasi", "Manajemen Beban Kuliah"],
    primaryCategory: "Stres Akademik",
    experienceYears: 7,
    almaMater: "Universitas Indonesia",
    schedule: "Senin dan Rabu, 13.00 sampai 17.00 WIB",
    sessionType: "Daring dan Tatap Muka Kampus",
    bio: "Berfokus mendampingi mahasiswa tahun pertama yang mengalami tekanan akademik, rasa takut gagal, serta kesulitan menyesuaikan ritme belajar di perguruan tinggi.",
  },
  {
    id: "psy-2",
    name: "Rendra Wijaya, M.Psi., Psikolog",
    title: "Psikolog Pendidikan dan Karir",
    specialization: ["Eksplorasi Jurusan", "Keraguan Pilihan Studi", "Perencanaan Karir"],
    primaryCategory: "Karir & Jurusan",
    experienceYears: 9,
    almaMater: "Universitas Gadjah Mada",
    schedule: "Selasa dan Kamis, 09.00 sampai 15.00 WIB",
    sessionType: "Daring melalui Video Konseling",
    bio: "Membantu calon mahasiswa dan mahasiswa baru memetakan profil minat RIASEC, mengatasi sindrom salah jurusan, serta menyusun strategi belajar jangka panjang.",
  },
  {
    id: "psy-3",
    name: "larasati Kusuma, M.Psi., Psikolog",
    title: "Psikolog Klinis",
    specialization: ["Kecemasan Sosial", "Gangguan Tidur", "Overthinking Berlebihan"],
    primaryCategory: "Kecemasan",
    experienceYears: 6,
    almaMater: "Universitas Padjadjaran",
    schedule: "Rabu dan Jumat, 10.00 sampai 16.00 WIB",
    sessionType: "Daring dan Tatap Muka",
    bio: "Berpengalaman menangani keluhan kecemasan sosial di lingkungan baru, ketegangan fisik akibat pikiran berulang, serta pemulihan pola tidur sehat.",
  },
  {
    id: "psy-4",
    name: "Dimas Arya Putra, M.Psi., Psikolog",
    title: "Psikolog Klinis dan Konselor Kampus",
    specialization: ["Burnout Akademik", "Regulasi Emosi", "Kelelahan Mental"],
    primaryCategory: "Burnout & Regulasi Emosi",
    experienceYears: 8,
    almaMater: "Universitas Airlangga",
    schedule: "Senin dan Kamis, 14.00 sampai 18.00 WIB",
    sessionType: "Daring melalui Video Konseling",
    bio: "Mendampingi mahasiswa yang mengalami kelelahan emosional berkepanjangan, kehilangan motivasi belajar, serta ketidakseimbangan antara organisasi dan akademik.",
  },
  {
    id: "psy-5",
    name: "Ayu Maharani, M.Pd., Kons.",
    title: "Konselor Akademik dan Kemahasiswaan",
    specialization: ["Strategi Belajar", "Adaptasi Merantau", "Manajemen Waktu"],
    primaryCategory: "Stres Akademik",
    experienceYears: 5,
    almaMater: "Universitas Negeri Malang",
    schedule: "Selasa dan Jumat, 08.30 sampai 14.30 WIB",
    sessionType: "Daring dan Tatap Muka Kampus",
    bio: "Membantu mahasiswa perantauan beradaptasi dengan budaya kampus, menyusun jadwal belajar realistis, dan membangun jejaring pertemanan yang sehat.",
  },
  {
    id: "psy-6",
    name: "Hendri Kurniawan, M.Psi., Psikolog",
    title: "Psikolog Industri dan Pengembangan Diri",
    specialization: ["Pemetaan Bakat", "Kesiapan Magang Awal", "Kepercayaan Diri"],
    primaryCategory: "Karir & Jurusan",
    experienceYears: 10,
    almaMater: "Institut Teknologi Bandung & Unpad",
    schedule: "Jumat dan Sabtu, 09.00 sampai 13.00 WIB",
    sessionType: "Daring melalui Video Konseling",
    bio: "Memfasilitasi asesmen potensi diri bagi mahasiswa yang ingin menyelaraskan pilihan program studi dengan kebutuhan kompetensi dunia kerja masa depan.",
  },
];

const STORAGE_KEY_APPOINTMENTS = "ruangmaba_appointments_v1";

export class PsychologistModel {
  static getAll(): PsychologistProfile[] {
    return SEED_PSYCHOLOGISTS.map((p) =>
      p.id === "psy-3" ? { ...p, name: "Larasati Kusuma, M.Psi., Psikolog" } : p
    );
  }

  static findByKeyword(keyword: string): PsychologistProfile {
    const all = this.getAll();
    const lower = keyword.toLowerCase();
    const matched = all.find(
      (p) =>
        p.title.toLowerCase().includes(lower) ||
        p.primaryCategory.toLowerCase().includes(lower) ||
        p.specialization.some((s) => s.toLowerCase().includes(lower))
    );
    return matched || all[0];
  }

  static getAppointments(): AppointmentRecord[] {
    if (typeof window === "undefined") return [];
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_APPOINTMENTS);
      return raw ? (JSON.parse(raw) as AppointmentRecord[]) : [];
    } catch {
      return [];
    }
  }

  static saveAppointment(record: AppointmentRecord): AppointmentRecord[] {
    const current = this.getAppointments();
    const updated = [record, ...current];
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY_APPOINTMENTS, JSON.stringify(updated));
      } catch {
        // Ignore quota errors
      }
    }
    return updated;
  }
}
