export type LearningStyleType =
  | "visual"
  | "kinesthetic"
  | "auditory"
  | "reading";

export interface LearningStyleDetail {
  id: LearningStyleType;
  title: string;
  tagline: string;
  badgeColor: string;
  characteristics: string[];
  classroomStrategies: string[];
  selfStudyStrategies: string[];
  examPreparation: string[];
  recommendedTools: { name: string; description: string }[];
  trapsToAvoid: string[];
}

export interface DiagnosticQuestionOption {
  text: string;
  style: LearningStyleType;
  explanation: string;
}

export interface DiagnosticQuestion {
  id: string;
  question: string;
  scenario: string;
  options: DiagnosticQuestionOption[];
}

export interface LearningStyleResult {
  primaryStyle: LearningStyleType;
  secondaryStyle: LearningStyleType;
  scores: Record<LearningStyleType, number>;
  totalQuestions: number;
  completedAt: string;
}

export const LEARNING_STYLES_DATA: Record<LearningStyleType, LearningStyleDetail> = {
  visual: {
    id: "visual",
    title: "Gaya Belajar Visual",
    tagline: "Memahami konsep melalui ruang grafis, warna, diagram, dan peta pemikiran",
    badgeColor: "indigo",
    characteristics: [
      "Lebih mudah mengingat informasi yang digambarkan dalam diagram alir, grafik, dan bagan.",
      "Kerap mencoret-coret (doodling) atau membuat panah keterhubungan saat mencatat materi kuliah.",
      "Sangat terbantu oleh penggunaan stabilo (highlighter) aneka warna untuk membedakan kategori konsep.",
      "Mudah terdistraksi jika ruangan belajar berantakan atau visual slide presentasi terlalu padat.",
    ],
    classroomStrategies: [
      "Duduk di baris depan agar slide presentasi dosen dan coretan papan tulis terlihat jelas.",
      "Gunakan metode Sketchnote atau diagram alir daripada menulis paragraf panjang di buku catatan.",
      "Minta izin dosen atau asisten untuk memotret diagram arsitektur materi sebelum dihapus.",
    ],
    selfStudyStrategies: [
      "Ubah rangkuman teks menjadi Mind Map besar menggunakan spidol aneka warna.",
      "Gunakan kode warna (Color-coding): Biru untuk definisi, Kuning untuk rumus/teori, Hijau untuk contoh kasus.",
      "Tonton video animasi penjelasan konsep (3Blue1Brown, CrashCourse, dsb.) untuk materi yang abstrak.",
    ],
    examPreparation: [
      "Gambarkan kembali bagan alir proses dari ingatan di kertas kosong sebelum ujian.",
      "Tempelkan diagram ringkasan di dinding dekat meja belajar selama minggu persiapan ujian.",
      "Gunakan flashcard visual dengan gambar atau simbol penanda di bagian depan kartu.",
    ],
    recommendedTools: [
      { name: "Miro / Whimsical", description: "Kanvas digital untuk membuat peta konsep dan diagram alir tak terbatas." },
      { name: "GoodNotes / Notability", description: "Aplikasi catatan digital dengan dukungan stabilo aneka warna." },
      { name: "Canva", description: "Membuat infografis ringkasan materi untuk presentasi kelompok." },
    ],
    trapsToAvoid: [
      "Menghabiskan terlalu banyak waktu mempercantik catatan hingga lupa menguji ingatan aktif (Active Recall).",
      "Hanya membaca slide tanpa menggambar ulang skema alur di lembar kerja mandiri.",
    ],
  },

  kinesthetic: {
    id: "kinesthetic",
    title: "Gaya Belajar Praktik (Kinestetik)",
    tagline: "Menguasai materi melalui eksperimen langsung, trial & error, dan proyek nyata",
    badgeColor: "emerald",
    characteristics: [
      "Cepat bosan jika hanya duduk mendengarkan ceramah teori berdurasi lebih dari 30 menit.",
      "Memahami materi dengan sangat cepat begitu terjun langsung ke laboratorium atau mengetik kode.",
      "Sering belajar sambil berjalan mondar-mandir atau memegang objek pereda stres (stress ball).",
      "Lebih menyukai praktikum dan pembuatan prototipe dibanding ujian tertulis pilihan ganda.",
    ],
    classroomStrategies: [
      "Aktif mengajukan diri menjadi sukarelawan demonstrasi di depan kelas atau laboratorium.",
      "Bawa laptop ke kelas untuk langsung mencoba kode pemrograman atau simulasi kasus yang dijelaskan.",
      "Lakukan gerakan kecil seperti meremas bola terapi agar fokus tetap terjaga saat sesi ceramah panjang.",
    ],
    selfStudyStrategies: [
      "Gunakan pendekatan Project-Based Learning: pelajari teori hanya saat dibutuhkan untuk menyelesaikan studi kasus.",
      "Terapkan Pomodoro ritme pendek (25 menit belajar aktif, 5 menit berdiri/stretching).",
      "Ubah materi hafalan menjadi kartu peran (roleplay) atau buat simulasi mini di komputer.",
    ],
    examPreparation: [
      "Kerjakan sebanyak mungkin bank soal latihan dan studi kasus tahun-tahun sebelumnya.",
      "Buat cheat sheet fisik dengan menulis tangan rumus-rumus sambil membayangkan penggunaannya.",
      "Belajarlah di meja berdiri (standing desk) atau berjalan perlahan saat menghafal definisi kunci.",
    ],
    recommendedTools: [
      { name: "GitHub / Replit", description: "Tempat bereksperimen langsung dengan kode dan proyek mini." },
      { name: "Labster / PhET Interactive", description: "Simulasi laboratorium interaktif sains dan komputasi." },
      { name: "Anki dengan Shortcut Keyboard", description: "Latihan mengingat aktif dengan ritme cepat." },
    ],
    trapsToAvoid: [
      "Langsung mengerjakan proyek tanpa membaca landasan teori fundamental terlebih dahulu.",
      "Memaksa diri duduk diam berjam-jam yang justru memicu kantuk dan penurunan fokus drastis.",
    ],
  },

  auditory: {
    id: "auditory",
    title: "Gaya Belajar Diskusi (Auditori)",
    tagline: "Menyerap pengetahuan melalui dialog, penjelasan lisan, debat, dan mengajar orang lain",
    badgeColor: "amber",
    characteristics: [
      "Sangat menikmati diskusi kelompok dan sesi tanya-jawab interaktif bersama dosen.",
      "Memahami konsep jauh lebih dalam saat menjelaskan materi tersebut kepada teman sebaya.",
      "Cenderung membaca catatan dengan bersuara perlahan (subvokalisasi) saat belajar sendiri.",
      "Sensitif terhadap kebisingan suara latar yang tidak selaras dengan fokus belajar.",
    ],
    classroomStrategies: [
      "Rekam penjelasan penting dosen (dengan izin) untuk didengarkan kembali saat perjalanan pulang.",
      "Duduk di area tengah yang akustik suaranya paling jernih dan bebas dari dengung pendingin ruangan.",
      "Aktif merangkum poin pembicaraan dosen secara lisan saat sesi tanya-jawab dibuka.",
    ],
    selfStudyStrategies: [
      "Gunakan Teknik Feynman Lisan: rekam suaramu sendiri di voice note ponsel saat menjelaskan bab materi.",
      "Bentuk kelompok belajar kecil (2-3 orang) dengan agenda saling menguji dan berdebat materi.",
      "Dengarkan podcast edukasi ilmiah atau ubah dokumen PDF menjadi audio menggunakan text-to-speech.",
    ],
    examPreparation: [
      "Adakan sesi bedah soal bersama teman dan bahas alasan logis di balik setiap pilihan jawaban.",
      "Putar rekaman rangkuman suara pribadimu pada kecepatan 1.25x saat bersiap tidur malam.",
      "Ucapkan rumus atau definisi kunci dengan intonasi ritmis atau akronim bersuara merdu.",
    ],
    recommendedTools: [
      { name: "Otter.ai / Google Recorder", description: "Transkripsi otomatis rekaman kuliah menjadi teks yang bisa dicari." },
      { name: "Discord / Google Meet", description: "Ruang diskusi belajar daring bersama kelompok sebaya." },
      { name: "NaturalReader / Speechify", description: "Mengubah artikel paper ilmiah menjadi audio berkualitas tinggi." },
    ],
    trapsToAvoid: [
      "Belajar di ruangan yang terlalu berisik atau memutar musik dengan lirik vokal saat membaca teks rumit.",
      "Kelompok belajar yang bergeser menjadi ajang gosip santai tanpa agenda target materi yang jelas.",
    ],
  },

  reading: {
    id: "reading",
    title: "Gaya Belajar Membaca-Struktural",
    tagline: "Menggali intisari melalui teks komprehensif, daftar berpoin, dan dokumentasi tertulis",
    badgeColor: "teal",
    characteristics: [
      "Suka membaca buku teks, paper jurnal asli, dan artikel dokumentasi teknis yang mendalam.",
      "Mencatat dengan sangat rapi, terstruktur, menggunakan bullet points, dan hierarki bab yang jelas.",
      "Mampu berkonsentrasi berjam-jam di perpustakaan yang sunyi ditemani tumpukan buku referensi.",
      "Sering menulis ulang materi kuliah menjadi panduan ringkas (cheat sheet) versi pribadi.",
    ],
    classroomStrategies: [
      "Unduh dan baca silabus serta modul kuliah sebelum masuk ke ruang kelas.",
      "Catat materi dengan metode Cornell Notes (kolom kata kunci, kolom catatan, dan baris ringkasan bawah).",
      "Tanyakan referensi buku teks utama atau paper rujukan yang dipakai dosen sebagai acuan slide.",
    ],
    selfStudyStrategies: [
      "Tulis esai ringkas atau dokumentasi pribadi bergaya ensiklopedia untuk materi yang dipelajari.",
      "Ubah tabel komparasi dan bagan alir menjadi uraian teks berpoin dengan struktur sebab-akibat.",
      "Gunakan kamus istilah (glossary) mandiri di buku catatan untuk mencatat kosakata baru.",
    ],
    examPreparation: [
      "Tuliskan rangkuman satu halaman (one-page cheat sheet) yang memuat semua rumus dan definisi penting.",
      "Kerjakan latihan soal tertulis dengan membuat esai jawaban lengkap yang terstruktur rapi.",
      "Baca ulang catatan terbaikmu secara hening di tempat yang tenang tanpa distraksi suara.",
    ],
    recommendedTools: [
      { name: "Notion / Obsidian", description: "Manajemen pengetahuan pribadi dengan tautan referensi antar catatan." },
      { name: "Zotero / Mendeley", description: "Pengelolaan sitasi dan pembaca paper PDF akademis." },
      { name: "Google Docs", description: "Menyusun draf makalah dan ringkasan dengan struktur heading rapi." },
    ],
    trapsToAvoid: [
      "Menyalin ulang seluruh isi buku kata demi kata (transkripsi pasif) tanpa memilah inti saripatinya.",
      "Enggan bertanya saat bingung karena merasa 'pasti ada jawabannya di buku teks nanti'.",
    ],
  },
};

export const DIAGNOSTIC_QUESTIONS: DiagnosticQuestion[] = [
  {
    id: "dq-1",
    question: "Saat dosen menjelaskan materi baru yang sangat rumit di kelas, apa yang paling membantumu memahaminya?",
    scenario: "Situasi Kuliah Tatap Muka",
    options: [
      {
        text: "Melihat diagram alir, grafik data, atau animasi di slide presentasi",
        style: "visual",
        explanation: "Kamu mengandalkan representasi spasial dan visual untuk menghubungkan konsep.",
      },
      {
        text: "Mencoba simulasi langsung di laptop atau mempraktikkan alat peraga di laboratorium",
        style: "kinesthetic",
        explanation: "Kamu memahami konsep terbaik melalui pengalaman kinetik dan trial-error.",
      },
      {
        text: "Mendengarkan analogi lisan dosen dan menyimak sesi tanya-jawab interaktif",
        style: "auditory",
        explanation: "Kamu menyerap informasi paling tajam melalui penjelasan suara dan intonasi.",
      },
      {
        text: "Membaca penjelasan rinci di modul cetak atau mencatat poin penting secara berurutan",
        style: "reading",
        explanation: "Kamu menyukai ketelitian teks tertulis dan keteraturan dokumentasi.",
      },
    ],
  },
  {
    id: "dq-2",
    question: "Bagaimana cara terbaikmu saat menghafal atau menguasai 20 istilah asing baru?",
    scenario: "Persiapan Kuis Kosakata / Istilah Teknis",
    options: [
      {
        text: "Membuat kartu bergambar atau memberi stabilo warna-warni pada daftar istilah",
        style: "visual",
        explanation: "Asosiasi warna dan letak membantu memori visualmu.",
      },
      {
        text: "Menggunakan aplikasi kartu kilat sambil berjalan mondar-mandir atau mengetiknya berulang",
        style: "kinesthetic",
        explanation: "Aktivitas fisik mengunci ingatan motorikmu.",
      },
      {
        text: "Mengucapkan istilah dan definisinya berulang-ulang dengan suara lantang atau nada berirama",
        style: "auditory",
        explanation: "Resonansi suara membantumu memanggil memori auditori.",
      },
      {
        text: "Menulis ulang daftar istilah beserta artinya di lembar ringkasan secara rapi",
        style: "reading",
        explanation: "Aktivitas membaca dan merangkum memperkuat memori strukturalmu.",
      },
    ],
  },
  {
    id: "dq-3",
    question: "Ketika kamu mengalami kebuntuan (stuck) saat mengerjakan tugas kuliah sulit, apa langkah pertamamu?",
    scenario: "Pemecahan Masalah Akademik",
    options: [
      {
        text: "Mencari video tutorial grafis di YouTube atau menggambar peta keterkaitan masalah",
        style: "visual",
        explanation: "Visualisasi masalah membantumu melihat gambaran besar.",
      },
      {
        text: "Mengutak-atik kode atau mencoba berbagai opsi solusi langsung tanpa membaca teori lama-lama",
        style: "kinesthetic",
        explanation: "Eksperimen langsung mempercepat pemahaman solusimu.",
      },
      {
        text: "Menelepon teman sekelompok atau berdiskusi dengan asisten dosen untuk mendengarkan sudut pandang baru",
        style: "auditory",
        explanation: "Percakapan verbal mengurai kebingungan logikamu.",
      },
      {
        text: "Membuka kembali buku teks referensi, paper jurnal, atau dokumentasi resmi bab terkait",
        style: "reading",
        explanation: "Riset literatur tertulis adalah jangkar kepastianmu.",
      },
    ],
  },
  {
    id: "dq-4",
    question: "Dalam proyek kelompok beranggotakan 4 orang, tugas bagian apa yang paling ingin kamu pegang?",
    scenario: "Dinamika Kerja Sama Kelompok",
    options: [
      {
        text: "Merancang desain slide presentasi, infografis data, dan tata letak laporan agar menarik",
        style: "visual",
        explanation: "Kekuatanmu ada pada estetika dan penyampaian visual yang komunikatif.",
      },
      {
        text: "Membangun prototipe, melakukan pengujian lapangan, atau membuat demo teknis produk",
        style: "kinesthetic",
        explanation: "Kekuatanmu ada pada eksekusi teknis dan pembuktian empiris.",
      },
      {
        text: "Menjadi juru bicara utama saat presentasi dan memimpin sesi tanya-jawab bersama dosen",
        style: "auditory",
        explanation: "Kekuatanmu ada pada artikulasi lisan dan persuasi verbal.",
      },
      {
        text: "Menyusun draf naskah laporan ilmiah, menyunting tata bahasa, dan merapikan daftar pustaka",
        style: "reading",
        explanation: "Kekuatanmu ada pada ketelitian narasi akademis dan integritas sitasi.",
      },
    ],
  },
  {
    id: "dq-5",
    question: "Ketika membeli perangkat baru atau memasang software rumit, apa yang biasa kamu lakukan?",
    scenario: "Adaptasi Teknologi & Perangkat Baru",
    options: [
      {
        text: "Melihat diagram petunjuk gambar dan bagan skema antarmuka",
        style: "visual",
        explanation: "Kamu memindai panduan visual lebih cepat dibanding teks.",
      },
      {
        text: "Langsung menyalakan tombol dan mencoba semua fitur satu per satu (trial-error)",
        style: "kinesthetic",
        explanation: "Kamu belajar paling baik dari reaksi langsung perangkat.",
      },
      {
        text: "Meminta teman yang sudah berpengalaman untuk menjelaskan cara kerjanya secara lisan",
        style: "auditory",
        explanation: "Instruksi lisan terasa lebih personal dan mudah kamu ikuti.",
      },
      {
        text: "Membaca buku panduan pengguna (user manual) dari halaman awal hingga tuntas",
        style: "reading",
        explanation: "Panduan teks terstruktur memberimu rasa kendali dan keamanan.",
      },
    ],
  },
  {
    id: "dq-6",
    question: "Lingkungan belajar seperti apa yang membuat energimu paling awet dan tidak cepat lelah?",
    scenario: "Manajemen Lingkungan Belajar",
    options: [
      {
        text: "Meja belajar bersih, dinding dengan papan tulis putih atau papan visual, pencahayaan alami terang",
        style: "visual",
        explanation: "Kenyamanan visual menjaga fokus kognitifmu tetap prima.",
      },
      {
        text: "Ruangan lega yang memungkinkan kamu sesekali berdiri, bergerak, atau memiliki akses ke perangkat uji",
        style: "kinesthetic",
        explanation: "Kebebasan bergerak mencegah kejenuhan fisik dan kantuk.",
      },
      {
        text: "Kafe tenang atau ruang bersama yang mengizinkan diskusi suara pelan bersama teman",
        style: "auditory",
        explanation: "Kehadiran dinamika suara sosial membuatmu bersemangat.",
      },
      {
        text: "Pojok perpustakaan kampus yang sunyi senyap dengan meja bersekat dan tumpukan buku",
        style: "reading",
        explanation: "Keheningan total membantumu mendalami teks mendalam (deep reading).",
      },
    ],
  },
  {
    id: "dq-7",
    question: "Bagaimana caramu mempersiapkan diri pada malam hari sebelum hari ujian tiba?",
    scenario: "Malam Menjelang Ujian Semester",
    options: [
      {
        text: "Memandangi kembali diagram alir, peta konsep, dan kode warna di lembar rangkuman",
        style: "visual",
        explanation: "Kamu merekam memori fotografis dari susunan catatanmu.",
      },
      {
        text: "Mengerjakan kembali 3 sampai 5 soal hitungan atau kasus uji teknis dengan tangan sendiri",
        style: "kinesthetic",
        explanation: "Kamu memastikan memori otot dan refleks berpikirmu siap.",
      },
      {
        text: "Menelepon teman belajar untuk saling melempar tebakan pertanyaan penting",
        style: "auditory",
        explanation: "Uji lisan cepat meningkatkan kepercayaan dirimu secara signifikan.",
      },
      {
        text: "Membaca perlahan cheat sheet berpoin yang sudah kamu susun rapi secara berulang",
        style: "reading",
        explanation: "Pembacaan teks terstruktur memberimu kepastian urutan konsep.",
      },
    ],
  },
  {
    id: "dq-8",
    question: "Konten belajar digital seperti apa yang paling sering kamu simpan (bookmark) di peramban?",
    scenario: "Kurasi Sumber Belajar Digital",
    options: [
      {
        text: "Infografis ringkasan, akun desainer grafis edukatif, atau video channel visual",
        style: "visual",
        explanation: "Sumber grafis adalah referensi favoritmu.",
      },
      {
        text: "Repository GitHub kode contoh, modul praktikum interaktif, atau panduan step-by-step proyek",
        style: "kinesthetic",
        explanation: "Sumber aplikatif memberi kepuasan eksplorasi bagimu.",
      },
      {
        text: "Episode podcast kuliah, rekaman webinar audio, atau rekaman bedah buku akademis",
        style: "auditory",
        explanation: "Format audio menemani belajarmu dengan fleksibel.",
      },
      {
        text: "Paper jurnal ilmiah PDF, dokumentasi resmi dokumentasi, dan artikel esai mendalam di Medium/Substack",
        style: "reading",
        explanation: "Format teks ilmiah orisinal adalah sumber terpercayamu.",
      },
    ],
  },
];

const STORAGE_KEY_LEARNING_STYLE = "ruangmaba_learning_style_v1";

export class LearningMethodModel {
  static getQuestions(): DiagnosticQuestion[] {
    return DIAGNOSTIC_QUESTIONS;
  }

  static getStyleDetail(style: LearningStyleType): LearningStyleDetail {
    return LEARNING_STYLES_DATA[style];
  }

  static getAllStyles(): LearningStyleDetail[] {
    return Object.values(LEARNING_STYLES_DATA);
  }

  static calculateResult(answers: Record<string, LearningStyleType>): LearningStyleResult {
    const scores: Record<LearningStyleType, number> = {
      visual: 0,
      kinesthetic: 0,
      auditory: 0,
      reading: 0,
    };

    Object.values(answers).forEach((style) => {
      if (scores[style] !== undefined) {
        scores[style] += 1;
      }
    });

    const sortedStyles = (Object.keys(scores) as LearningStyleType[]).sort(
      (a, b) => scores[b] - scores[a]
    );

    const result: LearningStyleResult = {
      primaryStyle: sortedStyles[0] || "visual",
      secondaryStyle: sortedStyles[1] || "reading",
      scores,
      totalQuestions: DIAGNOSTIC_QUESTIONS.length,
      completedAt: new Date().toISOString(),
    };

    this.saveResult(result);
    return result;
  }

  static getSavedResult(): LearningStyleResult | null {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_LEARNING_STYLE);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  static saveResult(result: LearningStyleResult): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(STORAGE_KEY_LEARNING_STYLE, JSON.stringify(result));
    } catch {
      // ignore
    }
  }

  static resetResult(): void {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(STORAGE_KEY_LEARNING_STYLE);
    } catch {
      // ignore
    }
  }
}
