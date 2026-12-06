import {
  canUseSupabase,
  getSupabaseClient,
  logSupabaseError,
} from "@/lib/supabaseClient";
import { AuthModel } from "./AuthModel";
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

interface AcademicStateRow {
  id: string;
  user_id: string;
  cards: CardItem[];
  updated_at?: string;
}

const STORAGE_KEY_CARDS = "ruangmaba_cards_v1";
const TABLE_NAME = "academic_states";

export class BoardModel {
  static getBoardDefinition(boardId: BoardId): BoardDefinition {
    return BOARD_DEFINITIONS[boardId];
  }

  static getAllBoards(): BoardDefinition[] {
    return [BOARD_DEFINITIONS.major, BOARD_DEFINITIONS.mental];
  }

  private static resolveUserId(userId?: string): string {
    return userId || AuthModel.getCachedUserId();
  }

  private static getStorageKey(userId: string): string {
    return userId === "default" ? STORAGE_KEY_CARDS : `${STORAGE_KEY_CARDS}_${userId}`;
  }

  private static getLocalCards(userId: string): CardItem[] {
    if (typeof window === "undefined") {
      return SEED_CARDS;
    }
    const key = this.getStorageKey(userId);
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) {
        window.localStorage.setItem(key, JSON.stringify(SEED_CARDS));
        return SEED_CARDS;
      }
      const parsed = JSON.parse(raw) as CardItem[];
      if (!Array.isArray(parsed) || parsed.length === 0) {
        window.localStorage.setItem(key, JSON.stringify(SEED_CARDS));
        return SEED_CARDS;
      }
      return parsed;
    } catch {
      return SEED_CARDS;
    }
  }

  private static setLocalCards(cards: CardItem[], userId: string): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(this.getStorageKey(userId), JSON.stringify(cards));
    } catch {
      // Ignore quota errors
    }
  }

  static async getCards(userId?: string): Promise<CardItem[]> {
    const uid = this.resolveUserId(userId);

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { data, error } = await client
            .from(TABLE_NAME)
            .select("*")
            .eq("id", uid)
            .maybeSingle();

          if (error) {
            logSupabaseError("BoardModel.getCards.select", error);
          } else {
            const row = data as AcademicStateRow | null;
            if (row && Array.isArray(row.cards) && row.cards.length > 0) {
              this.setLocalCards(row.cards, uid);
              return row.cards;
            }

            // State not yet in Supabase: seed & upsert
            const initial = this.getLocalCards(uid);
            const { error: seedError } = await client.from(TABLE_NAME).upsert(
              {
                id: uid,
                user_id: uid,
                cards: initial,
                updated_at: new Date().toISOString(),
              },
              { onConflict: "id" }
            );
            if (seedError) {
              logSupabaseError("BoardModel.getCards.seedUpsert", seedError);
            }
            return initial;
          }
        } catch (err) {
          logSupabaseError("BoardModel.getCards", err);
          // Fallback to localStorage
        }
      }
    }

    return this.getLocalCards(uid);
  }

  static async saveCards(cards: CardItem[], userId?: string): Promise<void> {
    const uid = this.resolveUserId(userId);
    this.setLocalCards(cards, uid);

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { error } = await client.from(TABLE_NAME).upsert(
            {
              id: uid,
              user_id: uid,
              cards,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" }
          );
          if (error) {
            logSupabaseError("BoardModel.saveCards.upsert", error);
          }
        } catch (err) {
          logSupabaseError("BoardModel.saveCards", err);
          // Already saved to localStorage fallback
        }
      }
    }
  }

  static async resetToSeed(userId?: string): Promise<CardItem[]> {
    const uid = this.resolveUserId(userId);
    this.setLocalCards(SEED_CARDS, uid);

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { error } = await client.from(TABLE_NAME).upsert(
            {
              id: uid,
              user_id: uid,
              cards: SEED_CARDS,
              updated_at: new Date().toISOString(),
            },
            { onConflict: "id" }
          );
          if (error) {
            logSupabaseError("BoardModel.resetToSeed.upsert", error);
          }
        } catch (err) {
          logSupabaseError("BoardModel.resetToSeed", err);
          // Already reset in localStorage fallback
        }
      }
    }

    return SEED_CARDS;
  }
}
