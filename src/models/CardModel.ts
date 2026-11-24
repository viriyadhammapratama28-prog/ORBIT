export type LabelColor = "indigo" | "teal" | "slate" | "amber" | "rose" | "emerald";

export interface CardLabel {
  id: string;
  text: string;
  color: LabelColor;
}

export interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

export interface CardItem {
  id: string;
  boardId: "major" | "mental";
  columnId: string;
  title: string;
  subtitle?: string;
  description: string;
  matchPercentage?: number;
  coursePreview?: string[];
  labels: CardLabel[];
  checklist: ChecklistItem[];
  order: number;
  createdAt: string;
}

export const SEED_CARDS: CardItem[] = [
  {
    id: "card-major-1",
    boardId: "major",
    columnId: "col-major-rec",
    title: "Teknik Informatika",
    subtitle: "Fakultas Ilmu Komputer",
    description:
      "Program studi yang mempelajari prinsip ilmu komputer, pengembangan perangkat lunak, algoritma pemrograman, dan arsitektur sistem cerdas untuk memecahkan masalah industri modern.",
    matchPercentage: 92,
    coursePreview: [
      "Struktur Data dan Algoritma",
      "Rekayasa Perangkat Lunak",
      "Kecerdasan Buatan",
      "Sistem Basis Data",
    ],
    labels: [
      { id: "lbl-1", text: "Teknologi", color: "indigo" },
      { id: "lbl-2", text: "Prospek Tinggi", color: "teal" },
    ],
    checklist: [
      { id: "chk-1", text: "Pelajari kurikulum semester 1 hingga 4 di kampus tujuan", completed: true },
      { id: "chk-2", text: "Coba latihan logika pemrograman dasar dengan Python", completed: false },
      { id: "chk-3", text: "Bandingkan akreditasi dan fasilitas laboratorium kampus", completed: false },
    ],
    order: 0,
    createdAt: "2026-11-20T08:00:00.000Z",
  },
  {
    id: "card-major-2",
    boardId: "major",
    columnId: "col-major-rec",
    title: "Psikologi",
    subtitle: "Fakultas Psikologi",
    description:
      "Mempelajari perilaku manusia, proses mental, asesmen psikologis, serta dinamika perkembangan individu dalam konteks klinis, pendidikan, maupun industri dan organisasi.",
    matchPercentage: 87,
    coursePreview: [
      "Psikologi Perkembangan",
      "Psikodiagnostika",
      "Psikologi Klinis",
      "Psikologi Industri dan Organisasi",
    ],
    labels: [
      { id: "lbl-3", text: "Sosial Humaniora", color: "teal" },
      { id: "lbl-4", text: "Riset Manusia", color: "slate" },
    ],
    checklist: [
      { id: "chk-4", text: "Pahami perbedaan peminatan Psikologi Sains dan Sosial", completed: true },
      { id: "chk-5", text: "Cari tahu jenjang profesi Psikolog setelah lulus S1", completed: true },
      { id: "chk-6", text: "Diskusi dengan kakak tingkat mengenai beban laporan praktikum", completed: false },
    ],
    order: 1,
    createdAt: "2026-11-20T08:15:00.000Z",
  },
  {
    id: "card-major-3",
    boardId: "major",
    columnId: "col-major-res",
    title: "Sistem Informasi",
    subtitle: "Fakultas Ilmu Komputer dan Bisnis",
    description:
      "Menggabungkan ilmu teknologi informasi dengan manajemen proses bisnis agar organisasi dapat merancang tata kelola digital dan analisis data yang efektif.",
    matchPercentage: 89,
    coursePreview: [
      "Analisis dan Desain Sistem",
      "Manajemen Proses Bisnis",
      "Enterprise Resource Planning",
      "Tata Kelola Teknologi Informasi",
    ],
    labels: [
      { id: "lbl-5", text: "Bisnis Digital", color: "indigo" },
      { id: "lbl-6", text: "Manajemen", color: "amber" },
    ],
    checklist: [
      { id: "chk-7", text: "Identifikasi porsi mata kuliah pemrograman dibanding bisnis", completed: true },
      { id: "chk-8", text: "Telusuri profil lulusan seperti System Analyst dan Product Manager", completed: false },
      { id: "chk-9", text: "Cek daya tampung jalur SNBP dan SNBT tahun terakhir", completed: false },
    ],
    order: 0,
    createdAt: "2026-11-20T08:30:00.000Z",
  },
  {
    id: "card-major-4",
    boardId: "major",
    columnId: "col-major-main",
    title: "Desain Komunikasi Visual",
    subtitle: "Fakultas Seni Rupa dan Desain",
    description:
      "Berfokus pada penyampaian pesan visual secara kreatif dan strategis melalui desain grafis, antarmuka pengguna, ilustrasi, tipografi, serta media interaktif.",
    matchPercentage: 84,
    coursePreview: [
      "Tipografi Dasar dan Terapan",
      "Desain Antarmuka Pengguna",
      "Metodologi Desain",
      "Komunikasi Visual Periklanan",
    ],
    labels: [
      { id: "lbl-7", text: "Kreatif", color: "emerald" },
      { id: "lbl-8", text: "Portofolio", color: "indigo" },
    ],
    checklist: [
      { id: "chk-10", text: "Siapkan karya gambar observasi untuk syarat portofolio", completed: true },
      { id: "chk-11", text: "Riset estimasi biaya peralatan studio dan perangkat lunak", completed: true },
      { id: "chk-12", text: "Kunjungi pameran tugas akhir mahasiswa DKV secara daring", completed: false },
    ],
    order: 0,
    createdAt: "2026-11-20T09:00:00.000Z",
  },
  {
    id: "card-mental-1",
    boardId: "mental",
    columnId: "col-mental-trigger",
    title: "Kewalahan Adaptasi Tugas Kuliah Minggu Pertama",
    subtitle: "Catatan Refleksi Mahasiswa",
    description:
      "Merasa kaget dengan ritme perkuliahan yang cepat, ekspektasi dosen yang tinggi, serta kekhawatiran tertinggal dari teman sekelas saat mengerjakan tugas individu.",
    labels: [
      { id: "lbl-m1", text: "Adaptasi Kampus", color: "amber" },
      { id: "lbl-m2", text: "Stres Akademik", color: "slate" },
    ],
    checklist: [
      { id: "chk-m1", text: "Catat tiga mata kuliah yang terasa paling membebani minggu ini", completed: true },
      { id: "chk-m2", text: "Pecah tugas besar menjadi target bacaan kecil berdurasi 25 menit", completed: false },
    ],
    order: 0,
    createdAt: "2026-11-20T10:00:00.000Z",
  },
  {
    id: "card-mental-2",
    boardId: "mental",
    columnId: "col-mental-self",
    title: "Rutinitas Regulasi Tidur dan Jeda Layar",
    subtitle: "Langkah Mandiri Harian",
    description:
      "Menjaga kualitas istirahat malam agar kapasitas fokus dan kestabilan emosi tetap terjaga selama masa transisi perkuliahan awal semester.",
    labels: [
      { id: "lbl-m3", text: "Regulasi Diri", color: "teal" },
    ],
    checklist: [
      { id: "chk-m3", text: "Matikan notifikasi grup kuliah 45 menit sebelum waktu tidur", completed: true },
      { id: "chk-m4", text: "Lakukan latihan pernapasan diafragma selama 5 menit", completed: false },
      { id: "chk-m5", text: "Batasi konsumsi kafein setelah pukul 3 sore", completed: false },
    ],
    order: 0,
    createdAt: "2026-11-20T10:30:00.000Z",
  },
];
