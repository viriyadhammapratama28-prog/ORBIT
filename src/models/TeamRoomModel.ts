// ============================================================================
// TeamRoomModel.ts — Data model, interfaces & Supabase + localStorage persistence
// for the "Ruang Tim" collaborative workspace feature.
// ============================================================================

import {
  canUseSupabase,
  getSupabaseClient,
  logSupabaseError,
} from "@/lib/supabaseClient";
import { AuthModel } from "./AuthModel";

// --------------- Interfaces ---------------

export type TaskStatus = "todo" | "in-progress" | "done";
export type MemberRole = "Ketua Tim" | "Anggota";
export type DocCategory = "Dokumen Teks" | "Presentasi" | "Data & Grafik" | "Referensi";

export interface TeamMember {
  id: string;
  name: string;
  role: MemberRole;
  dotColor: string; // Tailwind bg- class for identity dot
  focusArea: string; // e.g. "BAB I & BAB II"
}

export interface TaskComment {
  id: string;
  authorId: string;
  text: string;
  createdAt: string; // ISO or WIB string
}

export interface TaskCard {
  id: string;
  title: string;
  assigneeId: string;
  status: TaskStatus;
  weight: number; // 2, 3, or 4
  comments: TaskComment[];
}

export interface DiscussionReply {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface DiscussionThread {
  id: string;
  title: string;
  authorId: string;
  createdAt: string;
  replies: DiscussionReply[];
}

export interface DocLink {
  id: string;
  title: string;
  url: string;
  category: DocCategory;
  addedBy: string; // member id
}

export interface TeamProject {
  id: string;
  title: string;
  courseName: string;
  deadline: string; // e.g. "15 Desember 2026"
  members: TeamMember[];
  tasks: TaskCard[];
  discussions: DiscussionThread[];
  docs: DocLink[];
}

interface TeamProjectRow {
  id: string;
  user_id: string;
  project_id: string;
  title: string;
  course_name: string;
  deadline: string;
  members: TeamMember[];
  tasks: TaskCard[];
  discussions: DiscussionThread[];
  docs: DocLink[];
  updated_at?: string;
}

function toSupabaseRow(project: TeamProject, userId: string): TeamProjectRow {
  return {
    id: `${userId}::${project.id}`,
    user_id: userId,
    project_id: project.id,
    title: project.title,
    course_name: project.courseName,
    deadline: project.deadline,
    members: project.members,
    tasks: project.tasks,
    discussions: project.discussions,
    docs: project.docs,
    updated_at: new Date().toISOString(),
  };
}

function fromSupabaseRow(row: TeamProjectRow): TeamProject {
  return {
    id: row.project_id || row.id,
    title: row.title,
    courseName: row.course_name,
    deadline: row.deadline,
    members: Array.isArray(row.members) ? row.members : [],
    tasks: Array.isArray(row.tasks) ? row.tasks : [],
    discussions: Array.isArray(row.discussions) ? row.discussions : [],
    docs: Array.isArray(row.docs) ? row.docs : [],
  };
}

// --------------- Status column metadata ---------------

export const TASK_COLUMNS: { id: TaskStatus; label: string; accent: string }[] = [
  { id: "todo", label: "Belum dikerjakan", accent: "slate" },
  { id: "in-progress", label: "Sedang dikerjakan", accent: "blue" },
  { id: "done", label: "Selesai", accent: "emerald" },
];

export const DOC_CATEGORIES: DocCategory[] = [
  "Dokumen Teks",
  "Presentasi",
  "Data & Grafik",
  "Referensi",
];

// --------------- Helpers ---------------

let _idCounter = Date.now();
export function generateId(prefix = "t"): string {
  return `${prefix}-${(++_idCounter).toString(36)}`;
}

/** Calculate contribution % for every member of a project based on completed task weights. */
export function calcContributions(
  members: TeamMember[],
  tasks: TaskCard[]
): Record<string, { done: number; total: number; pct: number }> {
  const result: Record<string, { done: number; total: number; pct: number }> = {};
  const totalDoneWeight = tasks
    .filter((t) => t.status === "done")
    .reduce((s, t) => s + t.weight, 0);

  for (const m of members) {
    const memberTasks = tasks.filter((t) => t.assigneeId === m.id);
    const memberDone = memberTasks.filter((t) => t.status === "done");
    const doneWeight = memberDone.reduce((s, t) => s + t.weight, 0);
    result[m.id] = {
      done: memberDone.length,
      total: memberTasks.length,
      pct: totalDoneWeight > 0 ? Math.round((doneWeight / totalDoneWeight) * 100) : 0,
    };
  }
  return result;
}

/** Overall project progress % (done weight / total weight). */
export function calcOverallProgress(tasks: TaskCard[]): number {
  const totalWeight = tasks.reduce((s, t) => s + t.weight, 0);
  if (totalWeight === 0) return 0;
  const doneWeight = tasks.filter((t) => t.status === "done").reduce((s, t) => s + t.weight, 0);
  return Math.round((doneWeight / totalWeight) * 100);
}

// --------------- Seed Data ---------------

function buildSeedProjects(): TeamProject[] {
  return [
    {
      id: "proj-metlit",
      title: "Proposal Penelitian Kuantitatif",
      courseName: "Metodologi Riset",
      deadline: "15 Desember 2026",
      members: [
        { id: "m-andi", name: "Andi Pratama", role: "Ketua Tim", dotColor: "bg-blue-500", focusArea: "BAB I & BAB II" },
        { id: "m-sari", name: "Sari Dewi", role: "Anggota", dotColor: "bg-rose-500", focusArea: "BAB III (Metodologi)" },
        { id: "m-budi", name: "Budi Santoso", role: "Anggota", dotColor: "bg-amber-500", focusArea: "Kuesioner & Data" },
        { id: "m-rina", name: "Rina Cahyani", role: "Anggota", dotColor: "bg-violet-500", focusArea: "Presentasi & Sitasi" },
      ],
      tasks: [
        { id: "tk-1", title: "Susun latar belakang masalah (BAB I)", assigneeId: "m-andi", status: "done", weight: 4, comments: [{ id: "c1", authorId: "m-sari", text: "Sudah oke, tinggal tambahkan data BPS terbaru.", createdAt: "20 Nov 2026, 14:00" }] },
        { id: "tk-2", title: "Kajian pustaka minimal 10 jurnal", assigneeId: "m-andi", status: "done", weight: 3, comments: [] },
        { id: "tk-3", title: "Desain instrumen kuesioner", assigneeId: "m-budi", status: "done", weight: 3, comments: [{ id: "c2", authorId: "m-andi", text: "Gunakan skala Likert 1-5 ya.", createdAt: "18 Nov 2026, 09:30" }] },
        { id: "tk-4", title: "Tulis BAB III: Metodologi Penelitian", assigneeId: "m-sari", status: "in-progress", weight: 4, comments: [] },
        { id: "tk-5", title: "Buat slide presentasi proposal", assigneeId: "m-rina", status: "in-progress", weight: 3, comments: [] },
        { id: "tk-6", title: "Validasi kuesioner ke dosen pembimbing", assigneeId: "m-budi", status: "todo", weight: 2, comments: [] },
        { id: "tk-7", title: "Rapikan daftar pustaka format APA 7", assigneeId: "m-rina", status: "todo", weight: 2, comments: [] },
      ],
      discussions: [
        {
          id: "disc-1",
          title: "Kesepakatan format sitasi APA 7",
          authorId: "m-rina",
          createdAt: "16 Nov 2026, 10:00",
          replies: [
            { id: "r1", authorId: "m-andi", text: "Setuju pakai APA 7th Edition. Semua sumber wajib doi ya.", createdAt: "16 Nov 2026, 10:15" },
            { id: "r2", authorId: "m-sari", text: "Siap. Sumber lama yang belum ada doi, cukup URL saja?", createdAt: "16 Nov 2026, 11:00" },
            { id: "r3", authorId: "m-rina", text: "Betul, URL retrieval date cukup.", createdAt: "16 Nov 2026, 11:30" },
          ],
        },
        {
          id: "disc-2",
          title: "Pembagian urutan presentasi",
          authorId: "m-andi",
          createdAt: "19 Nov 2026, 09:00",
          replies: [
            { id: "r4", authorId: "m-budi", text: "Aku ambil bagian penjelasan instrumen kuesioner dan metode sampling.", createdAt: "19 Nov 2026, 09:20" },
            { id: "r5", authorId: "m-sari", text: "Aku menjelaskan metodologi dan analisis data.", createdAt: "19 Nov 2026, 09:45" },
          ],
        },
      ],
      docs: [
        { id: "doc-1", title: "Draft Proposal BAB I-II (Google Docs)", url: "https://docs.google.com/document/d/contoh-proposal", category: "Dokumen Teks", addedBy: "m-andi" },
        { id: "doc-2", title: "Slide Presentasi Proposal (Canva)", url: "https://canva.com/design/contoh-slide", category: "Presentasi", addedBy: "m-rina" },
        { id: "doc-3", title: "Template Kuesioner (Google Form)", url: "https://forms.google.com/contoh-kuesioner", category: "Data & Grafik", addedBy: "m-budi" },
        { id: "doc-4", title: "Panduan APA 7th Edition (Purdue OWL)", url: "https://owl.purdue.edu/owl/research_and_citation/apa_style/apa_formatting_and_style_guide/general_format.html", category: "Referensi", addedBy: "m-rina" },
      ],
    },
    {
      id: "proj-sbd",
      title: "Aplikasi Perpustakaan Digital",
      courseName: "Sistem Basis Data",
      deadline: "22 Desember 2026",
      members: [
        { id: "m-dian", name: "Dian Lestari", role: "Ketua Tim", dotColor: "bg-teal-500", focusArea: "ERD & Normalisasi" },
        { id: "m-fajar", name: "Fajar Nugroho", role: "Anggota", dotColor: "bg-orange-500", focusArea: "Backend & Query SQL" },
        { id: "m-mega", name: "Mega Puspita", role: "Anggota", dotColor: "bg-pink-500", focusArea: "Frontend & UI" },
      ],
      tasks: [
        { id: "tk-s1", title: "Desain ERD relasi 8 tabel", assigneeId: "m-dian", status: "done", weight: 4, comments: [] },
        { id: "tk-s2", title: "Normalisasi sampai 3NF", assigneeId: "m-dian", status: "done", weight: 3, comments: [{ id: "cs1", authorId: "m-fajar", text: "Tabel transaksi sudah 3NF, cek lagi tabel anggota.", createdAt: "17 Nov 2026, 15:00" }] },
        { id: "tk-s3", title: "Buat stored procedure peminjaman", assigneeId: "m-fajar", status: "in-progress", weight: 3, comments: [] },
        { id: "tk-s4", title: "Desain wireframe halaman pencarian", assigneeId: "m-mega", status: "in-progress", weight: 2, comments: [] },
        { id: "tk-s5", title: "Implementasi CRUD anggota perpustakaan", assigneeId: "m-fajar", status: "todo", weight: 3, comments: [] },
        { id: "tk-s6", title: "Landing page dan dashboard statistik", assigneeId: "m-mega", status: "todo", weight: 3, comments: [] },
      ],
      discussions: [
        {
          id: "disc-s1",
          title: "Pilihan DBMS: MySQL atau PostgreSQL?",
          authorId: "m-fajar",
          createdAt: "14 Nov 2026, 13:00",
          replies: [
            { id: "rs1", authorId: "m-dian", text: "Pakai MySQL saja karena lab sudah terinstall XAMPP.", createdAt: "14 Nov 2026, 13:20" },
            { id: "rs2", authorId: "m-mega", text: "Setuju, plus banyak tutorial MySQL untuk student project.", createdAt: "14 Nov 2026, 14:00" },
          ],
        },
      ],
      docs: [
        { id: "doc-s1", title: "Diagram ERD (draw.io)", url: "https://app.diagrams.net/contoh-erd", category: "Data & Grafik", addedBy: "m-dian" },
        { id: "doc-s2", title: "Repo GitHub Backend", url: "https://github.com/contoh-repo/perpus-digital", category: "Dokumen Teks", addedBy: "m-fajar" },
        { id: "doc-s3", title: "Figma Wireframe UI", url: "https://figma.com/file/contoh-wireframe", category: "Presentasi", addedBy: "m-mega" },
      ],
    },
  ];
}

// --------------- Persistence ---------------

const TABLE_NAME = "team_projects";

export class TeamRoomModel {
  private static readonly STORAGE_KEY = "ruangmaba_team_rooms";

  private static resolveUserId(userId?: string): string {
    return userId || AuthModel.getCachedUserId();
  }

  private static getStorageKey(userId: string): string {
    return userId === "default" ? this.STORAGE_KEY : `${this.STORAGE_KEY}_${userId}`;
  }

  private static getLocalProjects(userId: string): TeamProject[] {
    if (typeof window === "undefined") return buildSeedProjects();
    const key = this.getStorageKey(userId);
    try {
      const stored = window.localStorage.getItem(key);
      if (!stored) {
        const seed = buildSeedProjects();
        window.localStorage.setItem(key, JSON.stringify(seed));
        return seed;
      }
      return JSON.parse(stored) as TeamProject[];
    } catch {
      return buildSeedProjects();
    }
  }

  private static setLocalProjects(projects: TeamProject[], userId: string): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(this.getStorageKey(userId), JSON.stringify(projects));
    } catch {
      // Ignore quota errors
    }
  }

  static async getAllProjects(userId?: string): Promise<TeamProject[]> {
    const uid = this.resolveUserId(userId);

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { data, error } = await client
            .from(TABLE_NAME)
            .select("*")
            .eq("user_id", uid);

          if (error) {
            logSupabaseError("TeamRoomModel.getAllProjects.select", error);
          } else if (Array.isArray(data)) {
            if (data.length > 0) {
              const projects = (data as TeamProjectRow[]).map(fromSupabaseRow);
              this.setLocalProjects(projects, uid);
              return projects;
            }

            // Table empty for this user: seed initial data & upsert
            const initial = this.getLocalProjects(uid);
            const rows = initial.map((p) => toSupabaseRow(p, uid));
            if (rows.length > 0) {
              const { error: seedError } = await client
                .from(TABLE_NAME)
                .upsert(rows, { onConflict: "id" });
              if (seedError) {
                logSupabaseError("TeamRoomModel.getAllProjects.seedUpsert", seedError);
              }
            }
            return initial;
          }
        } catch (err) {
          logSupabaseError("TeamRoomModel.getAllProjects", err);
          // Fallback to localStorage
        }
      }
    }

    return this.getLocalProjects(uid);
  }

  static async saveProjects(projects: TeamProject[], userId?: string): Promise<void> {
    const uid = this.resolveUserId(userId);
    this.setLocalProjects(projects, uid);

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const rows = projects.map((p) => toSupabaseRow(p, uid));
          if (rows.length > 0) {
            const { error } = await client
              .from(TABLE_NAME)
              .upsert(rows, { onConflict: "id" });
            if (error) {
              logSupabaseError("TeamRoomModel.saveProjects.upsert", error);
            }
          }
        } catch (err) {
          logSupabaseError("TeamRoomModel.saveProjects", err);
          // Already persisted in localStorage fallback
        }
      }
    }
  }

  static async saveProject(project: TeamProject, userId?: string): Promise<TeamProject[]> {
    const uid = this.resolveUserId(userId);
    const all = this.getLocalProjects(uid);
    const idx = all.findIndex((p) => p.id === project.id);
    if (idx >= 0) {
      all[idx] = project;
    } else {
      all.push(project);
    }
    this.setLocalProjects(all, uid);

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { error } = await client
            .from(TABLE_NAME)
            .upsert(toSupabaseRow(project, uid), { onConflict: "id" });
          if (error) {
            logSupabaseError("TeamRoomModel.saveProject.upsert", error);
          }
        } catch (err) {
          logSupabaseError("TeamRoomModel.saveProject", err);
          // Already persisted in localStorage fallback
        }
      }
    }

    return all;
  }

  static async resetToSeed(userId?: string): Promise<TeamProject[]> {
    const uid = this.resolveUserId(userId);
    const seed = buildSeedProjects();
    this.setLocalProjects(seed, uid);

    if (canUseSupabase()) {
      const client = getSupabaseClient();
      if (client) {
        try {
          const { error: deleteError } = await client
            .from(TABLE_NAME)
            .delete()
            .eq("user_id", uid);
          if (deleteError) {
            logSupabaseError("TeamRoomModel.resetToSeed.delete", deleteError);
          }
          const { error: upsertError } = await client
            .from(TABLE_NAME)
            .upsert(seed.map((p) => toSupabaseRow(p, uid)), { onConflict: "id" });
          if (upsertError) {
            logSupabaseError("TeamRoomModel.resetToSeed.upsert", upsertError);
          }
        } catch (err) {
          logSupabaseError("TeamRoomModel.resetToSeed", err);
          // Already reset in localStorage fallback
        }
      }
    }

    return seed;
  }
}
