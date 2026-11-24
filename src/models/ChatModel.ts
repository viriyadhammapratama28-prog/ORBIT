export type ChatMode = "mental" | "major";

export interface ScreeningActionCard {
  target_column: "Keluhan & Pemicu" | "Langkah Mandiri" | "Rujukan Psikolog";
  title: string;
  subtitle: string;
  description: string;
  label: string;
  checklist: string[];
}

export interface MentalScreeningResult {
  reply: string;
  is_crisis: boolean;
  indication: string;
  severity_level: "ringan" | "sedang" | "berat" | "krisis";
  scale_evaluation: {
    phq9_level: string; // e.g. "Skala PHQ-9: Indikasi Depresi Ringan" | "Skala PHQ-9: Indikasi Depresi Sedang"
    dass21_level: string; // e.g. "Skala DASS-21: Stres & Kecemasan Akademik Sedang"
    trauma_pc_ptsd5_note: string; // trauma-informed note
  };
  recommended_specialist: string;
  show_psychologist_referral_card: boolean;
  bpjs_guidance?: {
    title: string;
    steps: string[];
  };
  emergency_contacts?: {
    name: string;
    contact: string;
    note: string;
  }[];
  action_cards: ScreeningActionCard[];
}

export interface MajorConsultationResult {
  reply: string;
  related_majors?: string[];
  career_opportunities?: string[];
  snbp_snbt_strategy?: string;
  riasec_alignment?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  mode: ChatMode;
  content: string;
  createdAt: string;
  screeningResult?: MentalScreeningResult;
  majorResult?: MajorConsultationResult;
  savedToBoard?: boolean;
}

export const STORAGE_KEY_CHAT_MENTAL = "ruangmaba_chat_mental_v2";
export const STORAGE_KEY_CHAT_MAJOR = "ruangmaba_chat_major_v2";

export const INITIAL_MENTAL_MESSAGES: ChatMessage[] = [
  {
    id: "msg-welcome-mental",
    role: "assistant",
    mode: "mental",
    content:
      "Halo, selamat datang di Asisten AI Skrining Mental ORBIT. Saya di sini untuk mendampingi refleksi emosional dan kesehatan mentalmu selama masa perkuliahan. Kamu bisa menceritakan beban pikiran, kecemasan adaptasi, gangguan tidur, atau rasa lelah yang sedang kamu alami. Saya akan membantu memetakan indikasi awal berbasis skala resmi PHQ-9, DASS-21, dan prinsip trauma-informed secara aman, serta menyiapkan langkah regulasi diri yang realistis.",
    createdAt: "2026-11-20T08:00:00.000Z",
  },
];

export const INITIAL_MAJOR_MESSAGES: ChatMessage[] = [
  {
    id: "msg-welcome-major",
    role: "assistant",
    mode: "major",
    content:
      "Halo! Saya Konselor Tanya Jurusan AI ORBIT. Saya siap membantumu berkonsultasi seputar pemilihan program studi, perbandingan kurikulum antar jurusan, prospek karier di industri, kecocokan dengan hasil Tes Minat Bakat RIASEC, hingga strategi rasional persiapan SNBP dan SNBT. Ada prodi atau topik perkuliahan yang ingin kamu bedah bersama hari ini?",
    createdAt: "2026-11-20T08:00:00.000Z",
  },
];

export class ChatModel {
  // Mental Messages
  static getMentalMessages(): ChatMessage[] {
    if (typeof window === "undefined") return INITIAL_MENTAL_MESSAGES;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_CHAT_MENTAL);
      if (!raw) {
        window.localStorage.setItem(STORAGE_KEY_CHAT_MENTAL, JSON.stringify(INITIAL_MENTAL_MESSAGES));
        return INITIAL_MENTAL_MESSAGES;
      }
      const parsed = JSON.parse(raw) as ChatMessage[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MENTAL_MESSAGES;
    } catch {
      return INITIAL_MENTAL_MESSAGES;
    }
  }

  static saveMentalMessages(messages: ChatMessage[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY_CHAT_MENTAL, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }

  static clearMentalHistory(): ChatMessage[] {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY_CHAT_MENTAL, JSON.stringify(INITIAL_MENTAL_MESSAGES));
    }
    return INITIAL_MENTAL_MESSAGES;
  }

  // Major Messages
  static getMajorMessages(): ChatMessage[] {
    if (typeof window === "undefined") return INITIAL_MAJOR_MESSAGES;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_CHAT_MAJOR);
      if (!raw) {
        window.localStorage.setItem(STORAGE_KEY_CHAT_MAJOR, JSON.stringify(INITIAL_MAJOR_MESSAGES));
        return INITIAL_MAJOR_MESSAGES;
      }
      const parsed = JSON.parse(raw) as ChatMessage[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_MAJOR_MESSAGES;
    } catch {
      return INITIAL_MAJOR_MESSAGES;
    }
  }

  static saveMajorMessages(messages: ChatMessage[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY_CHAT_MAJOR, JSON.stringify(messages));
    } catch {
      // ignore
    }
  }

  static clearMajorHistory(): ChatMessage[] {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY_CHAT_MAJOR, JSON.stringify(INITIAL_MAJOR_MESSAGES));
    }
    return INITIAL_MAJOR_MESSAGES;
  }
}
