import {
  canUseSupabase,
  getSupabaseClient,
  logSupabaseError,
} from "@/lib/supabaseClient";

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

interface UserProfileRow {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: string;
  institution: string | null;
  interest_field: string | null;
  status_badge: string | null;
  has_completed_context: boolean | null;
  education_status: EducationStatus | null;
  grade_level: string | null;
  major_specialization: string | null;
  study_program: string | null;
  semester: string | null;
  academic_focus: string | null;
  extracurricular_activity: string | null;
  learning_barrier: string | null;
  living_condition: string | null;
  additional_roles: string[] | null;
  support_system: string[] | null;
  sleep_and_physical_rhythm: string[] | null;
  ai_companion_style: string | null;
  updated_at?: string;
}

function toSupabaseRow(user: UserProfile): UserProfileRow {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? null,
    role: user.role,
    institution: user.institution ?? null,
    interest_field: user.interestField ?? null,
    status_badge: user.statusBadge ?? null,
    has_completed_context: Boolean(user.hasCompletedContext),
    education_status: user.educationStatus ?? null,
    grade_level: user.gradeLevel ?? null,
    major_specialization: user.majorSpecialization ?? null,
    study_program: user.studyProgram ?? null,
    semester: user.semester ?? null,
    academic_focus: user.academicFocus ?? null,
    extracurricular_activity: user.extracurricularActivity ?? null,
    learning_barrier: user.learningBarrier ?? null,
    living_condition: user.livingCondition ?? null,
    additional_roles: user.additionalRoles ?? [],
    support_system: user.supportSystem ?? [],
    sleep_and_physical_rhythm: user.sleepAndPhysicalRhythm ?? [],
    ai_companion_style: user.aiCompanionStyle ?? null,
    updated_at: new Date().toISOString(),
  };
}

function fromSupabaseRow(row: UserProfileRow): UserProfile {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    avatar: row.avatar ?? undefined,
    role: row.role,
    institution: row.institution ?? undefined,
    interestField: row.interest_field ?? undefined,
    statusBadge: row.status_badge ?? undefined,
    hasCompletedContext: Boolean(row.has_completed_context),
    educationStatus: row.education_status ?? undefined,
    gradeLevel: row.grade_level ?? undefined,
    majorSpecialization: row.major_specialization ?? undefined,
    studyProgram: row.study_program ?? undefined,
    semester: row.semester ?? undefined,
    academicFocus: row.academic_focus ?? undefined,
    extracurricularActivity: row.extracurricular_activity ?? undefined,
    learningBarrier: row.learning_barrier ?? undefined,
    livingCondition: row.living_condition ?? undefined,
    additionalRoles: Array.isArray(row.additional_roles) ? row.additional_roles : undefined,
    supportSystem: Array.isArray(row.support_system) ? row.support_system : undefined,
    sleepAndPhysicalRhythm: Array.isArray(row.sleep_and_physical_rhythm)
      ? row.sleep_and_physical_rhythm
      : undefined,
    aiCompanionStyle: row.ai_companion_style ?? undefined,
  };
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
const TABLE_NAME = "user_profiles";

export class AuthModel {
  static getDemoAccounts(): UserProfile[] {
    return DEMO_ACCOUNTS;
  }

  static getCachedUser(): UserProfile | null {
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

  static getCachedUserId(): string {
    return this.getCachedUser()?.id || "default";
  }

  private static setCachedUser(user: UserProfile): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY_AUTH, JSON.stringify(user));
    } catch {
      // Ignore quota errors
    }
  }

  static async getCurrentUser(): Promise<UserProfile | null> {
    const cached = this.getCachedUser();
    if (!cached) {
      return null;
    }

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { data, error } = await client
            .from(TABLE_NAME)
            .select("*")
            .eq("id", cached.id)
            .maybeSingle();

          if (error) {
            logSupabaseError("AuthModel.getCurrentUser.select", error);
          } else if (data) {
            const mapped = fromSupabaseRow(data as UserProfileRow);
            this.setCachedUser(mapped);
            return mapped;
          }
        } catch (err) {
          logSupabaseError("AuthModel.getCurrentUser", err);
          // Fallback to localStorage cache when offline/unreachable
        }
      }
    }

    return cached;
  }

  static async findUserById(id: string): Promise<UserProfile | null> {
    if (!canUseSupabase()) {
      return null;
    }
    const client = getSupabaseClient();
    if (!client) {
      return null;
    }

    try {
      const { data, error } = await client
        .from(TABLE_NAME)
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) {
        logSupabaseError("AuthModel.findUserById.select", error);
      } else if (data) {
        return fromSupabaseRow(data as UserProfileRow);
      }
    } catch (err) {
      logSupabaseError("AuthModel.findUserById", err);
      // Fallback handled by caller
    }
    return null;
  }

  static async findUserByEmail(email: string): Promise<UserProfile | null> {
    if (!canUseSupabase()) {
      return null;
    }
    const client = getSupabaseClient();
    if (!client) {
      return null;
    }

    try {
      const { data, error } = await client
        .from(TABLE_NAME)
        .select("*")
        .ilike("email", email.trim())
        .maybeSingle();

      if (error) {
        logSupabaseError("AuthModel.findUserByEmail.select", error);
      } else if (data) {
        return fromSupabaseRow(data as UserProfileRow);
      }
    } catch (err) {
      logSupabaseError("AuthModel.findUserByEmail", err);
      // Fallback handled by caller
    }
    return null;
  }

  static async setCurrentUser(user: UserProfile): Promise<void> {
    this.setCachedUser(user);

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { error } = await client
            .from(TABLE_NAME)
            .upsert(toSupabaseRow(user), { onConflict: "id" });

          if (error) {
            logSupabaseError("AuthModel.setCurrentUser.upsert", error);
          }
        } catch (err) {
          logSupabaseError("AuthModel.setCurrentUser", err);
          // Already persisted in localStorage fallback
        }
      }
    }
  }

  static async clearCurrentUser(): Promise<void> {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(STORAGE_KEY_AUTH);
    } catch {
      // Ignore
    }
  }
}
