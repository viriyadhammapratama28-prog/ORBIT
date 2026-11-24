export type FlashcardCategory =
  | "tips-belajar"
  | "slide-presentasi"
  | "dokumen-akademik"
  | "prompt-ai";

export interface FlashcardItem {
  id: string;
  category: FlashcardCategory;
  categoryTitle: string;
  title: string;
  frontSubtitle: string;
  frontSummary: string;
  frontKeyPoints: string[];
  backTitle: string;
  backDescription: string;
  backActionSteps: string[];
  backProTip: string;
  tag: string;
}

export const FLASHCARD_CATEGORIES: {
  id: FlashcardCategory | "all";
  label: string;
  description: string;
  color: string;
}[] = [
  {
    id: "all",
    label: "Semua Kategori",
    description: "Kumpulan seluruh kartu panduan belajar, presentasi, dan riset",
    color: "slate",
  },
  {
    id: "tips-belajar",
    label: "Tips Teknis Belajar",
    description: "Metode kognitif efisien: Feynman, Spaced Repetition, Active Recall",
    color: "indigo",
  },
  {
    id: "slide-presentasi",
    label: "Aturan Slide Presentasi",
    description: "Desain slide profesional, aturan 10/20/30, visual anchor & tipografi",
    color: "amber",
  },
  {
    id: "dokumen-akademik",
    label: "Penulisan Dokumen",
    description: "Standar IMRAD, formula abstrak 5 kalimat, sitasi APA 7th & parafrase",
    color: "teal",
  },
  {
    id: "prompt-ai",
    label: "Menyusun Prompt AI",
    description: "Framework CARE, RACE, RTF, Few-Shot prompting untuk riset perkuliahan",
    color: "emerald",
  },
];

export const INITIAL_FLASHCARDS: FlashcardItem[] = [
  // Tips Teknis Belajar
  {
    id: "fc-1",
    category: "tips-belajar",
    categoryTitle: "Tips Teknis Belajar",
    title: "Teknik Feynman 4 Langkah",
    frontSubtitle: "Uji Pemahaman Mendalam Tanpa Jargon Rumit",
    frontSummary:
      "Jika kamu tidak bisa menjelaskan suatu konsep kepada anak usia 12 tahun dengan bahasa sederhana, berarti kamu belum benar-benar memahaminya.",
    frontKeyPoints: [
      "Pilih 1 konsep spesifik di lembar kosong",
      "Jelaskan seolah-olah mengajar orang awam",
      "Identifikasi bagian yang tersendat / rumit",
      "Kembali ke buku referensi dan sederhanakan",
    ],
    backTitle: "Cara Menerapkan di Perkuliahan:",
    backDescription:
      "Bagus diterapkan setelah membaca bab materi rumit (seperti Kalkulus, Teori Kepribadian, atau Struktur Data). Jangan hanya membaca ulang catatan berkali-kali.",
    backActionSteps: [
      "Tuliskan judul materi di kertas kosong tanpa melihat modul.",
      "Gunakan analogi kehidupan sehari-hari (contoh: ibaratkan antrean bank untuk konsep Queue pada algoritma).",
      "Garis bawahi jargon teknis yang tidak sengaja kamu tulis, lalu ganti dengan padanan kata umum.",
    ],
    backProTip:
      "Jika tersendat lebih dari 10 detik di bagian tertentu, itu adalah celah pemahaman utamamu yang wajib ditinjau ulang.",
    tag: "Kognitif",
  },
  {
    id: "fc-2",
    category: "tips-belajar",
    categoryTitle: "Tips Teknis Belajar",
    title: "Spaced Repetition & Sistem Leitner",
    frontSubtitle: "Melawan Kurva Lupa Ebbinghaus Secara Terukur",
    frontSummary:
      "Otak manusia melupakan hingga 70% materi baru dalam 24 jam pertama jika tidak diulang secara berkala dengan interval yang makin renggang.",
    frontKeyPoints: [
      "Review 1: Hari ke-1 (setelah kelas)",
      "Review 2: Hari ke-3",
      "Review 3: Hari ke-7",
      "Review 4: Hari ke-21",
    ],
    backTitle: "Implementasi Kotak Leitner (3 Kotak):",
    backDescription:
      "Bagi materi hafalan dan pemahaman ke dalam 3 kotak frekuensi. Setiap kali kartu berhasil ditebak, pindahkan ke kotak berikutnya.",
    backActionSteps: [
      "Kotak 1: Materi yang belum dikuasai (diulang setiap hari).",
      "Kotak 2: Materi yang mulai dipahami (diulang setiap 3 hari).",
      "Kotak 3: Materi yang sudah mahir (diulang setiap minggu/2 minggu).",
      "Jika salah menjawab di Kotak 2 atau 3, kembalikan kartu tersebut ke Kotak 1.",
    ],
    backProTip:
      "Gunakan aplikasi digital seperti Anki atau kartu fisik index card ukuran A7 untuk efisiensi maksimal.",
    tag: "Retensi",
  },
  {
    id: "fc-3",
    category: "tips-belajar",
    categoryTitle: "Tips Teknis Belajar",
    title: "Active Recall & Blurting Method",
    frontSubtitle: "Tarik Informasi Keluar, Bukan Hanya Menelan Pasif",
    frontSummary:
      "Membaca ulang catatan (re-reading) memberi ilusi penguasaan semu (illusion of competence). Pembelajaran sejati terjadi saat otak dipaksa memanggil memori.",
    frontKeyPoints: [
      "Tutup buku dan modul",
      "Tuliskan / ucapkan semua yang kamu ingat (blurting)",
      "Bandingkan dengan materi asli",
      "Tandai kesalahan dengan tinta merah",
    ],
    backTitle: "Protokol Blurting 20 Menit:",
    backDescription:
      "Metode tercepat sebelum kuis mingguan atau ujian tengah semester untuk memeriksa kesiapan ingatanmu.",
    backActionSteps: [
      "Baca modul selama 15 menit secara fokus tanpa distraksi.",
      "Tutup buku, ambil kertas kosong, dan 'muntahkan' semua bagan, rumus, dan definisi selama 5 menit.",
      "Buka kembali modul dengan pena merah, lalu lengkapi poin-poin yang terlewat.",
    ],
    backProTip:
      "Gunakan lembar perbandingan pena merah tersebut sebagai 'cheat sheet' belajar utama pada sesi malam hari.",
    tag: "Ujian",
  },
  {
    id: "fc-4",
    category: "tips-belajar",
    categoryTitle: "Tips Teknis Belajar",
    title: "Time Blocking & Pomodoro 50/10",
    frontSubtitle: "Manajemen Siklus Fokus Alami Mahasiswa",
    frontSummary:
      "Otak dewasa mengalami penurunan fokus tajam setelah 45-50 menit kerja kognitif intens. Ritme 50 menit deep work + 10 menit jeda biologis adalah rasio optimal.",
    frontKeyPoints: [
      "50 Menit: 1 tugas tunggal, notifikasi mati, no multitasking",
      "10 Menit: Tinggalkan meja, minum air putih, regangkan leher",
      "Setelah 3 siklus: Istirahat panjang 30-45 menit",
    ],
    backTitle: "Aturan Emas Selama Jeda 10 Menit:",
    backDescription:
      "Jeda biologis bukan berarti membuka TikTok atau scrolling media sosial karena media sosial justru membanjiri dopamin dan melelahkan korteks prefrontal.",
    backActionSteps: [
      "Berdiri dari kursi dan lakukan peregangan bahu serta pergelangan tangan.",
      "Lihat objek di kejauhan (jarak 6 meter selama 20 detik) untuk mengistirahatkan otot mata.",
      "Minum segelas air putih dan atur pernapasan lambat.",
    ],
    backProTip:
      "Jika muncul ide liar di luar tugas saat sesi 50 menit berlangsung, catat di lembar 'Distraction Notepad' lalu lanjutkan tugas utamamu.",
    tag: "Fokus",
  },

  // Aturan Slide Presentasi
  {
    id: "fc-5",
    category: "slide-presentasi",
    categoryTitle: "Aturan Slide Presentasi",
    title: "Aturan Guy Kawasaki 10/20/30",
    frontSubtitle: "Standar Emas Presentasi yang Efektif & Tidak Membosankan",
    frontSummary:
      "Dosen dan audiens tidak datang untuk membaca novel di proyektor. Mereka mendengarkan penjelasanmu yang didukung oleh slide visual yang ringkas.",
    frontKeyPoints: [
      "10 Slide: Jumlah slide maksimal untuk 1 topik inti",
      "20 Menit: Durasi berbicara maksimal agar atensi terjaga",
      "30 Poin: Ukuran font minimum agar terbaca dari baris belakang",
    ],
    backTitle: "Alasan Font Minimal 30pt Bekerja Sangat Baik:",
    backDescription:
      "Font ukuran 30pt memaksamu hanya mencantumkan kata kunci paling esensial dan mencegahmu menyalin satu paragraf penuh ke slide.",
    backActionSteps: [
      "Gunakan ukuran 40-44pt untuk judul slide.",
      "Gunakan ukuran 30-32pt untuk poin-poin penjelasan penting.",
      "Gunakan visual pendukung (foto resolusi tinggi atau grafik) yang relevan, bukan sekadar dekorasi klip art.",
    ],
    backProTip:
      "Jika kamu merasa harus memperkecil font menjadi 16pt agar teks muat, potong 60% kalimatmu dan jadikan kalimat lisan.",
    tag: "Presentasi",
  },
  {
    id: "fc-6",
    category: "slide-presentasi",
    categoryTitle: "Aturan Slide Presentasi",
    title: "Prinsip 5x5 dan Hierarki Warna 60-30-10",
    frontSubtitle: "Mencegah Cognitive Overload pada Audiens",
    frontSummary:
      "Slide yang penuh sesak memicu kelelahan visual seketika. Terapkan batas baris dan aturan proporsi warna desainer profesional.",
    frontKeyPoints: [
      "Maksimal 5 baris bullet point per slide",
      "Maksimal 5 kata dalam setiap baris",
      "Warna 60%: Warna dasar netral (putih / off-white)",
      "Warna 30%: Warna sekunder kontras (slate gelap / navy)",
      "Warna 10%: Warna aksen penarik fokus (oranye / emerald)",
    ],
    backTitle: "Penerapan Tata Letak yang Bersih:",
    backDescription:
      "Pastikan setiap slide hanya menyampaikan SATU pesan utama (One Idea per Slide).",
    backActionSteps: [
      "Cek rasio kontras warna teks dan latar belakang (minimal rasio 4.5:1 untuk keterbacaan).",
      "Beri ruang kosong (white space) minimal 25% dari total luas slide.",
      "Gunakan warna aksen 10% HANYA pada angka capaian, kesimpulan penting, atau data pembanding.",
    ],
    backProTip:
      "Tanyakan pada dirimu: 'Jika audiens hanya melihat slide ini selama 3 detik, apakah mereka menangkap pesannya?'",
    tag: "Desain",
  },
  {
    id: "fc-7",
    category: "slide-presentasi",
    categoryTitle: "Aturan Slide Presentasi",
    title: "Struktur Pembuka Hook-Story-Offer",
    frontSubtitle: "Memikat Perhatian Dosen & Teman dalam 60 Detik Pertama",
    frontSummary:
      "Jangan buka presentasi dengan 'Selamat pagi, kami dari kelompok 3 akan mempresentasikan...'. Mulailah dengan stimulasi rasa ingin tahu.",
    frontKeyPoints: [
      "Detik 0-30 (Hook): Data mengejutkan, pertanyaan retoris, atau kontradiksi umum",
      "Detik 31-90 (Story/Problem): Masalah riil yang sedang dihadapi industri / masyarakat",
      "Detik 91-120 (Offer): Solusi atau temuan riset yang kelompokmu bawakan",
    ],
    backTitle: "Contoh Naskah Pembuka yang Kuat:",
    backDescription:
      "Bandingkan dua cara membuka presentasi topik Kesehatan Mental Mahasiswa:",
    backActionSteps: [
      "Hindari: 'Halo teman-teman, hari ini kita bahas depresi mahasiswa baru.'",
      "Terapkan: 'Tahukah kalian bahwa 6 dari 10 mahasiswa baru di Indonesia pernah merasa salah jurusan pada 3 bulan pertama? Hari ini kami mengupas pemicunya dan 3 solusi konkretnya.'",
      "Jaga kontak mata dengan 3 sisi audiens (kiri, tengah, kanan).",
    ],
    backProTip:
      "Kuasai 60 detik pertama ini di luar kepala tanpa melihat catatan kecil (cue card).",
    tag: "Komunikasi",
  },

  // Penulisan Dokumen
  {
    id: "fc-8",
    category: "dokumen-akademik",
    categoryTitle: "Penulisan Dokumen",
    title: "Struktur IMRAD untuk Makalah & Skripsi",
    frontSubtitle: "Arsitektur Baku Publikasi Ilmiah Internasional",
    frontSummary:
      "Semua jurnal bereputasi dan skripsi berkualitas mengikuti kerangka IMRAD: Introduction, Methods, Results, and Discussion.",
    frontKeyPoints: [
      "Introduction: Mengapa topik ini penting dan apa riset gap-nya?",
      "Methods: Bagaimana kamu mengumpulkan dan menguji data?",
      "Results: Apa temuan objektif yang diperoleh?",
      "Discussion: Apa makna temuan tersebut dibandingkan riset terdahulu?",
    ],
    backTitle: "Panduan Penulisan Setiap Bab:",
    backDescription:
      "IMRAD memastikan pembaca akademisi dapat mereplikasi dan memverifikasi risetmu secara metodologis.",
    backActionSteps: [
      "Pendahuluan (I): Gunakan pola corong terbalik (umum ke spesifik).",
      "Metodologi (M): Tulis dengan jelas agar peneliti lain bisa mengulang eksperimenmu.",
      "Hasil (R): Tampilkan tabel dan grafik tanpa opini pribadi.",
      "Pembahasan (D): Hubungkan hasil risetmu dengan 5-10 literatur ilmiah terkini.",
    ],
    backProTip:
      "Tulis bagian Metodologi dan Hasil terlebih dahulu sebelum menulis Pendahuluan dan Kesimpulan.",
    tag: "Metodologi",
  },
  {
    id: "fc-9",
    category: "dokumen-akademik",
    categoryTitle: "Penulisan Dokumen",
    title: "Formula Abstrak 5 Kalimat",
    frontSubtitle: "Menyusun Ringkasan Paper Sempurna dalam 150-250 Kata",
    frontSummary:
      "Abstrak adalah etalase utama karyamu. Dosen penguji dan reviewer jurnal memutuskan membaca paper dari kualitas abstraknya.",
    frontKeyPoints: [
      "Kalimat 1: Latar belakang masalah & urgensi",
      "Kalimat 2: Tujuan utama riset yang dilakukan",
      "Kalimat 3: Metode, sampel, atau instrumen yang digunakan",
      "Kalimat 4: Temuan kunci / hasil statistik utama",
      "Kalimat 5: Implikasi praktis atau kontribusi ilmiah",
    ],
    backTitle: "Contoh Penerapan Formula 5 Kalimat:",
    backDescription:
      "Setiap kalimat memiliki fungsi strategis yang tidak boleh saling tumpang tindih.",
    backActionSteps: [
      "K1: Transisi menuju perkuliahan memicu peningkatan beban stres pada mahasiswa baru.",
      "K2: Penelitian ini bertujuan mengidentifikasi korelasi antara kecemasan adaptasi dengan performa akademik semester satu.",
      "K3: Menggunakan metode kuantitatif survei terhadap 350 mahasiswa baru dengan instrumen DASS-21.",
      "K4: Hasil uji regresi menunjukkan bahwa kecemasan adaptasi berkontribusi signifikan sebesar 38% terhadap IPK.",
      "K5: Temuan ini mendasari perlunya program pendampingan konseling sebaya sejak masa orientasi kampus.",
    ],
    backProTip:
      "Jangan pernah mencantumkan sitasi pustaka (contoh: [1] atau Sutrisno, 2024) di dalam abstrak.",
    tag: "Penulisan",
  },
  {
    id: "fc-10",
    category: "dokumen-akademik",
    categoryTitle: "Penulisan Dokumen",
    title: "Parafrase 3 Langkah & Turnitin Safe",
    frontSubtitle: "Menghindari Jebakan Plagiarisme Tanpa Mengubah Makna",
    frontSummary:
      "Plagiarisme bukan hanya mencuri ide, tetapi juga menyalin susunan kata secara verbatim. Parafrase yang baik menyerap ide lalu menyusun ulang kalimat secara orisinal.",
    frontKeyPoints: [
      "Langkah 1: Baca paragraf sumber 2-3 kali hingga paham saripatinya",
      "Langkah 2: Tutup dokumen sumber, tulis intinya dengan bahasamu sendiri",
      "Langkah 3: Ubah struktur kalimat (aktif ke pasif, atau sebaliknya) & cantumkan sitasi",
    ],
    backTitle: "Checklist Kelolosan Cek Kemiripan (Turnitin):",
    backDescription:
      "Banyak mahasiswa gagal uji Turnitin karena hanya mengganti sinonim kata dengan kamus thesaurus (patchwriting).",
    backActionSteps: [
      "Ubah urutan penyampaian premis dan kesimpulan kalimat.",
      "Gunakan kata kerja operasional akademik yang berbeda (misal: 'mengindikasikan', 'menegaskan', 'menggarisbawahi').",
      "Selalu sertakan sitasi formal: (Nama Penulis, Tahun) di akhir kalimat.",
    ],
    backProTip:
      "Jika ada definisi undang-undang atau istilah hukum yang tidak boleh diubah, gunakan tanda kutip dua langsung dengan format sitasi kutipan langsung.",
    tag: "Integritas",
  },

  // Menyusun Prompt AI
  {
    id: "fc-11",
    category: "prompt-ai",
    categoryTitle: "Menyusun Prompt AI",
    title: "Framework CARE untuk Tugas Kuliah",
    frontSubtitle: "Struktur Prompt Presisi: Context, Action, Result, Example",
    frontSummary:
      "Memberi instruksi ke AI seperti memberi tugas pada asisten riset cerdas. Tanpa konteks dan batasan format, AI akan memberikan jawaban generik dan klise.",
    frontKeyPoints: [
      "C - Context: Siapa kamu dan apa situasi tugasmu",
      "A - Action: Apa tugas spesifik yang wajib dikerjakan AI",
      "R - Result: Seperti apa format luaran (tabel, bullet point, jumlah kata)",
      "E - Example: Berikan contoh gaya bahasa atau nada yang diinginkan",
    ],
    backTitle: "Contoh Prompt Format CARE:",
    backDescription:
      "Gunakan template ini untuk meminta AI menganalisis bahan bacaan atau membandingkan teori:",
    backActionSteps: [
      "Konteks: 'Saya mahasiswa semester 1 Teknik Informatika yang sedang menyusun makalah Etika Profesi Komputasi.'",
      "Aksi: 'Bandingkan 3 dilema etis kecerdasan buatan dalam privasi data pengguna dan sertakan studi kasus nyata di Indonesia.'",
      "Hasil: 'Sajikan dalam bentuk tabel perbandingan 4 kolom: Dilema, Dampak, Regulasi UU PDP, dan Solusi Teknis. Maksimal 400 kata.'",
      "Contoh: 'Tulis dengan nada ilmiah akademis tanpa kata-kata berbunga dan tanpa emoticon.'",
    ],
    backProTip:
      "Sertakan batasan negatif seperti 'Dilarang menggunakan kata klise seperti revolusioner atau spektakuler'.",
    tag: "AI Prompt",
  },
  {
    id: "fc-12",
    category: "prompt-ai",
    categoryTitle: "Menyusun Prompt AI",
    title: "Framework RACE untuk Riset Literatur",
    frontSubtitle: "Role, Action, Context, Expectation",
    frontSummary:
      "Framework RACE sangat efektif ketika kamu butuh AI berperan sebagai pakar metodologi atau dosen pembimbing kritis untuk mereview rancangan judul atau ide makalah.",
    frontKeyPoints: [
      "R - Role: Tetapkan persona pakar (contoh: Dosen Penguji Metodologi Penelitian)",
      "A - Action: Instruksikan untuk mencari kelemahan logis dan celah metodologi",
      "C - Context: Jelaskan rumusan masalah dan target subjek penelitianmu",
      "E - Expectation: Minta 3 kritik konstruktif dan rekomendasi perbaikan konkret",
    ],
    backTitle: "Contoh Template RACE:",
    backDescription:
      "Cocok dipakai sebelum mengajukan judul tugas akhir atau proposal proyek:",
    backActionSteps: [
      "R: 'Bertindaklah sebagai Dosen Penilai Metodologi Penelitian Sosial yang kritis dan teliti.'",
      "A: 'Evaluasi instrumen kuesioner yang saya lampirkan berikut ini.'",
      "C: 'Penelitian ini meneliti tingkat kecemasan akademik 200 mahasiswa baru tahun ajaran 2026.'",
      "E: 'Tunjukkan 3 pertanyaan yang berpotensi bias (leading questions) dan tuliskan revisi redaksi pertanyaannya.'",
    ],
    backProTip:
      "Minta AI bersikap skeptis daripada sekadar memuji ide yang kamu ajukan.",
    tag: "Riset AI",
  },
  {
    id: "fc-13",
    category: "prompt-ai",
    categoryTitle: "Menyusun Prompt AI",
    title: "Framework RTF & Few-Shot Prompting",
    frontSubtitle: "Role-Task-Format & Memberi Contoh Konkret",
    frontSummary:
      "Few-shot prompting adalah teknik memberikan 1-2 contoh pasangan (input-output) kepada AI sebelum meminta AI mengerjakan tugas utama. Akurasi meningkat hingga 80%.",
    frontKeyPoints: [
      "R (Role): Persona spesialis",
      "T (Task): Perintah singkat padat",
      "F (Format): Markdown tabel / JSON / numbered list",
      "Few-Shot: Beri Contoh 1 dan Contoh 2 sebagai acuan standar",
    ],
    backTitle: "Contoh Skrip Few-Shot Prompting:",
    backDescription:
      "Gunakan saat meminta AI mengekstrak data dari modul kuliah panjang:",
    backActionSteps: [
      "'Peran: Editor Jurnal Ilmiah.'",
      "'Tugas: Ekstrak hipotesis dan variabel penelitian dari teks terlampir.'",
      "'Format: Daftar berpoin dengan pola: [Variabel Bebas] -> [Variabel Terikat].'",
      "'Contoh 1: Pelatihan Mindfulness -> Penurunan Kortisol Saliva.'",
      "'Sekarang proses teks berikut: [tempel teks modulmu di sini]'",
    ],
    backProTip:
      "Jika hasil pertama kurang memuaskan, jangan ganti prompt secara total; berikan koreksi spesifik di chat lanjutan.",
    tag: "Teknik AI",
  },
];

const STORAGE_KEY_FLASHCARDS = "ruangmaba_flashcards_progress_v1";

export interface FlashcardProgress {
  masteredIds: string[];
  reviewNeededIds: string[];
}

export class FlashcardModel {
  static getAllCards(): FlashcardItem[] {
    return INITIAL_FLASHCARDS;
  }

  static getCardsByCategory(category: FlashcardCategory | "all"): FlashcardItem[] {
    if (category === "all") return INITIAL_FLASHCARDS;
    return INITIAL_FLASHCARDS.filter((c) => c.category === category);
  }

  static getProgress(): FlashcardProgress {
    if (typeof window === "undefined") {
      return { masteredIds: [], reviewNeededIds: [] };
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_FLASHCARDS);
      if (!raw) return { masteredIds: [], reviewNeededIds: [] };
      return JSON.parse(raw);
    } catch {
      return { masteredIds: [], reviewNeededIds: [] };
    }
  }

  static markMastered(cardId: string): FlashcardProgress {
    const current = this.getProgress();
    const mastered = Array.from(new Set([...current.masteredIds, cardId]));
    const review = current.reviewNeededIds.filter((id) => id !== cardId);
    const updated = { masteredIds: mastered, reviewNeededIds: review };
    this.saveProgress(updated);
    return updated;
  }

  static markReviewNeeded(cardId: string): FlashcardProgress {
    const current = this.getProgress();
    const review = Array.from(new Set([...current.reviewNeededIds, cardId]));
    const mastered = current.masteredIds.filter((id) => id !== cardId);
    const updated = { masteredIds: mastered, reviewNeededIds: review };
    this.saveProgress(updated);
    return updated;
  }

  static resetProgress(): FlashcardProgress {
    const empty: FlashcardProgress = { masteredIds: [], reviewNeededIds: [] };
    this.saveProgress(empty);
    return empty;
  }

  private static saveProgress(progress: FlashcardProgress): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY_FLASHCARDS, JSON.stringify(progress));
    } catch {
      // ignore
    }
  }
}
