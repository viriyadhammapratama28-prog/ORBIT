import { CardItem, SEED_CARDS } from "./CardModel";

export type BoardId = "major" | "mental";

export interface BoardColumn {
  id: string;
  boardId: BoardId;
  title: string;
  subtitle: string;
  order: number;
}

export interface BoardDefinition {
  id: BoardId;
  name: string;
  tagline: string;
  columns: BoardColumn[];
}

export const BOARD_DEFINITIONS: Record<BoardId, BoardDefinition> = {
  major: {
    id: "major",
    name: "Eksplorasi Jurusan",
    tagline: "Peta riset program studi, kurikulum, dan pencocokan minat bakat",
    columns: [
      {
        id: "col-major-rec",
        boardId: "major",
        title: "Rekomendasi AI",
        subtitle: "Hasil analisis minat dan potensi",
        order: 0,
      },
      {
        id: "col-major-res",
        boardId: "major",
        title: "Sedang Diriset",
        subtitle: "Eksplorasi kurikulum dan kampus",
        order: 1,
      },
      {
        id: "col-major-main",
        boardId: "major",
        title: "Pilihan Utama",
        subtitle: "Target prioritas pendaftaran",
        order: 2,
      },
      {
        id: "col-major-skip",
        boardId: "major",
        title: "Tidak Cocok",
        subtitle: "Kurang sesuai dengan profil",
        order: 3,
      },
    ],
  },
  mental: {
    id: "mental",
    name: "Ruang Pulih",
    tagline: "Pemantauan kesejahteraan mental, regulasi mandiri, dan tindak lanjut konseling",
    columns: [
      {
        id: "col-mental-trigger",
        boardId: "mental",
        title: "Keluhan & Pemicu",
        subtitle: "Catatan kondisi dan beban pikiran",
        order: 0,
      },
      {
        id: "col-mental-self",
        boardId: "mental",
        title: "Langkah Mandiri",
        subtitle: "Praktik regulasi dan perawatan diri",
        order: 1,
      },
      {
        id: "col-mental-ref",
        boardId: "mental",
        title: "Rujukan Psikolog",
        subtitle: "Saran konsultasi profesional",
        order: 2,
      },
      {
        id: "col-mental-done",
        boardId: "mental",
        title: "Sudah Teratasi",
        subtitle: "Kondisi yang telah membaik",
        order: 3,
      },
    ],
  },
};

const STORAGE_KEY_CARDS = "ruangmaba_cards_v1";

export class BoardModel {
  static getBoardDefinition(boardId: BoardId): BoardDefinition {
    return BOARD_DEFINITIONS[boardId];
  }

  static getAllBoards(): BoardDefinition[] {
    return [BOARD_DEFINITIONS.major, BOARD_DEFINITIONS.mental];
  }

  static getCards(): CardItem[] {
    if (typeof window === "undefined") {
      return SEED_CARDS;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_CARDS);
      if (!raw) {
        window.localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(SEED_CARDS));
        return SEED_CARDS;
      }
      const parsed = JSON.parse(raw) as CardItem[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        window.localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(SEED_CARDS));
        return SEED_CARDS;
      }
      return parsed;
    } catch {
      return SEED_CARDS;
    }
  }

  static saveCards(cards: CardItem[]): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(cards));
    } catch {
      // Ignore quota errors
    }
  }

  static resetToSeed(): CardItem[] {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(STORAGE_KEY_CARDS, JSON.stringify(SEED_CARDS));
    }
    return SEED_CARDS;
  }
}
