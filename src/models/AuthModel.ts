export type EducationStatus = "camaba" | "mahasiswa";

export interface UserContextData {
  hasCompletedContext?: boolean;
  educationStatus?: EducationStatus;
  
  // Camaba (SMA/SMK)
  gradeLevel?: string; // "Kelas 10" | "Kelas 11" | "Kelas 12"
  majorSpecialization?: string; // "IPA / Saintek" | "IPS / Soshum" | "Bahasa / Kejuruan SMK"
  
  // Mahasiswa Aktif
  studyProgram?: string; // e.g. "Teknik Informatika"
  semester?: string; // "Semester 1–2" | "Semester 3–4" | "Semester 5–6" | "Semester 7+"
  
  // Target & Fokus Belajar
  academicFocus?: string;
  extracurricularActivity?: string;
  learningBarrier?: string;

  // Tahap 2: Keseharian & Kondisi Diri
  livingCondition?: string; // "Tinggal bersama orang tua / keluarga" | "Ngekos sendiri (perantau)" | "Asrama / kontrakan bersama teman"
  additionalRoles?: string[]; // multi-select
  supportSystem?: string[]; // multi-select
  sleepAndPhysicalRhythm?: string[]; // multi-select
  aiCompanionStyle?: string; // "Analisis Pola Pikir & Reframing Ilmiah" | "Langkah Praktis Menenangkan Diri" | "Validasi Empatik & Ruang Cerita Aman"
}

export interface UserProfile extends UserContextData {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  institution?: string;
  interestField?: string;
  statusBadge?: string;
}

export function formatUserRole(user?: UserProfile | null): string {
  if (!user) return "Pengunjung";
  
  if (user.educationStatus === "camaba") {
    const spec = user.majorSpecialization ? user.majorSpecialization.split(" / ")[0] : "SMA";
    const grade = user.gradeLevel || "Kelas 12";
    return `${grade} ${spec} • Camaba`;
  }
  
  if (user.educationStatus === "mahasiswa") {
    const prodi = user.studyProgram || "Mahasiswa Aktif";
    let smt = user.semester || "Smt 1";
    smt = smt.replace("Semester ", "Smt ");
    return `${prodi} • ${smt}`;
  }

  return user.role || "Calon Mahasiswa Baru";
}

export const DEMO_ACCOUNTS: UserProfile[] = [
  {
    id: "user-demo-1",
    name: "Ahmad Danu Pratama",
    email: "ahmad.danu@student.ac.id",
    role: "Kelas 12 IPA • Camaba",
    institution: "Target: Teknik Informatika UI",
    interestField: "Sains Komputer & AI",
    statusBadge: "Eksplorasi Aktif",
    hasCompletedContext: true,
    educationStatus: "camaba",
    gradeLevel: "Kelas 12",
    majorSpecialization: "IPA / Saintek",
    academicFocus: "Persiapan seleksi masuk (SNBP / SNBT)",
    extracurricularActivity: "Ikut bimbel / kursus tambahan",
    learningBarrier: "Susah mulai karena kewalahan (procrastination)",
    livingCondition: "Tinggal bersama orang tua / keluarga",
    additionalRoles: ["Tumpuan harapan keluarga (anak pertama / sandwich)"],
    supportSystem: ["Ada keluarga/teman tempat bercerita terbuka"],
    sleepAndPhysicalRhythm: ["Sering begadang / jam tidur berantakan"],
    aiCompanionStyle: "Analisis Pola Pikir & Reframing Ilmiah",
  },
  {
    id: "user-demo-2",
    name: "Nadia Safitri",
    email: "nadia.safitri@student.ac.id",
    role: "Kelas 12 IPS • Camaba",
    institution: "Target: Psikologi UGM",
    interestField: "Humaniora & Konseling",
    statusBadge: "Eksplorasi Aktif",
    hasCompletedContext: true,
    educationStatus: "camaba",
    gradeLevel: "Kelas 12",
    majorSpecialization: "IPS / Soshum",
    academicFocus: "Menentukan jurusan kuliah yang sesuai minat",
    extracurricularActivity: "Aktif organisasi / kepanitiaan",
    learningBarrier: "Keteteran membagi waktu & deadline tim",
    livingCondition: "Tinggal bersama orang tua / keluarga",
    additionalRoles: ["Tanggung jawab organisasi / kepanitiaan berat"],
    supportSystem: ["Punya teman tapi sungkan cerita masalah berat"],
    sleepAndPhysicalRhythm: ["Jam tidur cukup teratur"],
    aiCompanionStyle: "Validasi Empatik & Ruang Cerita Aman",
  },
  {
    id: "user-demo-3",
    name: "Bima Arya Wijaya",
    email: "bima.arya@kampus.id",
    role: "Teknik Sipil • Smt 1-2",
    institution: "Institut Teknologi Bandung",
    interestField: "Teknik Sipil & Lingkungan",
    statusBadge: "Pendampingan Mental",
    hasCompletedContext: true,
    educationStatus: "mahasiswa",
    studyProgram: "Teknik Sipil",
    semester: "Semester 1–2",
    academicFocus: "Menguasai mata kuliah inti & IPK",
    extracurricularActivity: "Fokus penuh akademik",
    learningBarrier: "Gampang lupa / blank saat ujian",
    livingCondition: "Ngekos sendiri (perantau)",
    additionalRoles: ["Fokus penuh sebagai pelajar/mahasiswa"],
    supportSystem: ["Cenderung memendam sendiri / merasa terasing"],
    sleepAndPhysicalRhythm: [
      "Mudah lelah fisik & kehilangan energi",
      "Sering sakit kepala / tegang otot saat stres",
    ],
    aiCompanionStyle: "Langkah Praktis Menenangkan Diri",
  },
];

const STORAGE_KEY_AUTH = "ruangmaba_auth_user_v1";

export class AuthModel {
  static getDemoAccounts(): UserProfile[] {
    return DEMO_ACCOUNTS;
  }

  static getCurrentUser(): UserProfile | null {
    if (typeof window === "undefined") {
      return null;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_AUTH);
      if (!raw) return null;
      const parsed = JSON.parse(raw) as UserProfile;
      if (!parsed || !parsed.name) return null;
      return parsed;
    } catch {
      return null;
    }
  }

  static setCurrentUser(user: UserProfile): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
    } catch {
      // Ignore quota errors
    }
  }

  static clearCurrentUser(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch {
      // Ignore
    }
  }
}
