import { GoogleGenAI, Type } from "@google/genai";
import { CardItem } from "@/models/CardModel";
import { BoardModel } from "@/models/BoardModel";
import { BoardController } from "./boardController";

export interface QuizQuestion {
  id: string;
  dimension: "Realistic" | "Investigative" | "Artistic" | "Social" | "Enterprising" | "Conventional";
  question: string;
  options: {
    label: string;
    value: string;
  }[];
}

export interface MajorRecommendationItem {
  majorName: string;
  faculty: string;
  matchPercentage: number;
  reason: string;
  coursePreview: string[];
  researchChecklist: string[];
  categoryLabel: string;
}

export interface MajorMatchResponse {
  summary: string;
  recommendations: MajorRecommendationItem[];
}

export const RIASEC_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: "q1",
    dimension: "Investigative",
    question: "Saat menghadapi masalah kompleks di sekolah atau kehidupan sehari hari, pendekatan apa yang paling kamu sukai?",
    options: [
      { label: "Menganalisis data, mencari pola logika, dan melakukan eksperimen sistematis", value: "Investigative: Analisis data dan logika sistematis" },
      { label: "Merancang solusi visual, menulis ide kreatif, atau membuat karya orisinal", value: "Artistic: Eksplorasi visual dan karya kreatif" },
      { label: "Berdiskusi langsung dengan orang lain dan memahami sudut pandang mereka", value: "Social: Empati dan diskusi interpersonal" },
    ],
  },
  {
    id: "q2",
    dimension: "Realistic",
    question: "Jenis aktivitas praktikum atau proyek apa yang membuatmu lupa waktu saat mengerjakannya?",
    options: [
      { label: "Merakit perangkat keras, menulis kode program, atau menguji alat laboratorium", value: "Realistic & Investigative: Praktik teknis dan rekayasa" },
      { label: "Mengorganisasi acara, memimpin tim, dan menyusun strategi pemasaran", value: "Enterprising: Kepemimpinan dan manajemen proyek" },
      { label: "Mengelola dokumen, merapikan laporan keuangan, dan menyusun arsip terstruktur", value: "Conventional: Keteraturan data dan administrasi" },
    ],
  },
  {
    id: "q3",
    dimension: "Artistic",
    question: "Bagaimana cara kamu mengekspresikan gagasan agar mudah dipahami oleh banyak orang?",
    options: [
      { label: "Melalui desain antarmuka, ilustrasi, video, atau narasi kreatif", value: "Artistic: Media komunikasi visual dan narasi" },
      { label: "Melalui presentasi persuasif, negosiasi, dan komunikasi publik", value: "Enterprising: Presentasi persuasif dan komunikasi bisnis" },
      { label: "Melalui bagan alur sistem, laporan riset ilmiah, atau tabel statistik", value: "Investigative & Conventional: Dokumentasi ilmiah dan sistem" },
    ],
  },
  {
    id: "q4",
    dimension: "Social",
    question: "Peran seperti apa yang paling sering kamu ambil ketika berada di dalam kelompok belajar?",
    options: [
      { label: "Pendengar yang baik, membantu teman yang kesulitan, dan menjaga keharmonisan", value: "Social: Pendampingan dan pengembangan manusia" },
      { label: "Pengambil keputusan yang membagi tugas dan memastikan target tercapai", value: "Enterprising: Koordinasi strategis dan pencapaian target" },
      { label: "Spesialis teknis yang mengerjakan bagian riset mendalam atau pemrograman", value: "Investigative: Spesialis riset dan pemecahan teknis" },
    ],
  },
  {
    id: "q5",
    dimension: "Enterprising",
    question: "Lingkungan kerja masa depan seperti apa yang paling menarik minatmu setelah lulus kuliah?",
    options: [
      { label: "Perusahaan teknologi, laboratorium riset, atau pengembangan produk digital", value: "Investigative & Realistic: Industri teknologi dan riset" },
      { label: "Rumah sakit, pusat konseling, lembaga pendidikan, atau organisasi sosial", value: "Social: Layanan kesehatan, psikologi, dan pendidikan" },
      { label: "Konsultan bisnis, perusahaan rintisan, agensi kreatif, atau korporasi finansial", value: "Enterprising & Artistic: Bisnis, manajemen, dan industri kreatif" },
    ],
  },
  {
    id: "q6",
    dimension: "Conventional",
    question: "Mata pelajaran atau topik bacaan apa yang paling mudah kamu serap tanpa merasa terbebani?",
    options: [
      { label: "Matematika, Fisika, Informatika, atau Biologi Molekuler", value: "Investigative: Sains eksakta dan komputasi" },
      { label: "Sosiologi, Psikologi Populer, Bahasa, atau Sejarah Kebudayaan", value: "Social & Artistic: Sosial humaniora dan perilaku manusia" },
      { label: "Ekonomi, Akuntansi, Manajemen Kewirausahaan, atau Tata Kelola Data", value: "Enterprising & Conventional: Ekonomi, bisnis, dan sistem informasi" },
    ],
  },
  {
    id: "q7",
    dimension: "Investigative",
    question: "Tantangan belajar seperti apa yang justru memicu rasa ingin tahumu di bangku kuliah nanti?",
    options: [
      { label: "Memecahkan bug algoritma atau merancang arsitektur perangkat lunak skala besar", value: "Realistic & Investigative: Rekayasa sistem dan perangkat lunak" },
      { label: "Memahami dinamika mental manusia, motivasi belajar, serta kesehatan psikologis", value: "Social & Investigative: Kajian psikologi dan ilmu perilaku" },
      { label: "Menganalisis tren pasar, perilaku konsumen, dan efisiensi operasional organisasi", value: "Enterprising & Conventional: Analisis bisnis dan manajemen" },
    ],
  },
  {
    id: "q8",
    dimension: "Social",
    question: "Dampak utama apa yang ingin kamu berikan melalui bidang ilmu yang kamu pelajari?",
    options: [
      { label: "Menciptakan inovasi teknologi yang mempermudah kehidupan masyarakat", value: "Investigative & Realistic: Inovasi teknologi terapan" },
      { label: "Meningkatkan kualitas kesehatan mental, pendidikan, dan kesejahteraan sosial", value: "Social: Kesejahteraan manusia dan edukasi" },
      { label: "Membangun ekosistem bisnis yang berkelanjutan atau karya visual yang menginspirasi", value: "Enterprising & Artistic: Pertumbuhan ekonomi dan karya kreatif" },
    ],
  },
];

const MAJOR_MATCH_SYSTEM_INSTRUCTION = `
Anda adalah Konselor Akademik dan Pakar Pemetaan Minat Bakat RIASEC untuk mahasiswa baru di Indonesia.
Tugas Anda adalah menganalisis 8 jawaban kuesioner minat bakat calon mahasiswa dan menghasilkan Top 3 rekomendasi jurusan kuliah S1 di Indonesia yang paling relevan.

ATURAN WAJIB:
1. Dilarang keras menggunakan emoticon atau emoji apa pun di seluruh output JSON.
2. Hindari penggunaan tanda strip atau dash berlebihan pada teks penjelasan, judul, maupun checklist. Gunakan kalimat bahasa Indonesia yang bersih, lugas, dan profesional.
3. Berikan persentase kecocokan (matchPercentage) berupa angka bulat antara 78 hingga 97.
4. Sertakan tepat 4 contoh mata kuliah inti pada coursePreview dan tepat 3 langkah riset konkret pada researchChecklist untuk setiap jurusan.
`;

export class MajorController {
  static getQuizQuestions(): QuizQuestion[] {
    return RIASEC_QUIZ_QUESTIONS;
  }

  /**
   * Client-side method called by View to submit quiz answers to backend API route
   * and convert the Top 3 recommendations into cards in "Rekomendasi AI".
   */
  static async submitQuizAndCreateCards(
    currentCards: CardItem[],
    answers: Record<string, string>
  ): Promise<{ updatedCards: CardItem[]; result: MajorMatchResponse }> {
    let result: MajorMatchResponse;

    try {
      const response = await fetch("/api/major-match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers }),
      });

      if (!response.ok) {
        throw new Error(`HTTP status ${response.status}`);
      }

      result = (await response.json()) as MajorMatchResponse;
      if (!result || !Array.isArray(result.recommendations)) {
        throw new Error("Format respons tidak valid");
      }
    } catch {
      const formattedAnswers = Object.entries(answers)
        .map(([qid, ans], idx) => `Pertanyaan ${idx + 1} (${qid}): ${ans}`)
        .join("\n");
      result = this.buildFallbackMajorMatch(formattedAnswers);
    }

    let workingCards = [...currentCards];

    result.recommendations.forEach((rec) => {
      workingCards = BoardController.createCard(
        workingCards,
        {
          boardId: "major",
          columnId: "col-major-rec",
          title: rec.majorName,
          subtitle: rec.faculty,
          description: rec.reason,
          labelName: rec.categoryLabel || "Rekomendasi AI",
          labelColor: "indigo",
          matchPercentage: rec.matchPercentage,
          coursePreview: rec.coursePreview,
          checklistItems: rec.researchChecklist,
        },
        false
      );
    });

    await BoardModel.saveCards(workingCards);

    return { updatedCards: workingCards, result };
  }

  /**
   * Server-side method executed by /api/major-match route.
   */
  static async analyzeMajorMatchOnServer(
    answers: Record<string, string>
  ): Promise<MajorMatchResponse> {
    const apiKey = process.env.GEMINI_API_KEY;

    const formattedAnswers = Object.entries(answers)
      .map(([qid, ans], idx) => `Pertanyaan ${idx + 1} (${qid}): ${ans}`)
      .join("\n");

    if (!apiKey || apiKey === "your_api_key_here") {
      return this.buildFallbackMajorMatch(formattedAnswers);
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Berikut adalah jawaban kuesioner minat bakat RIASEC dari mahasiswa baru:\n${formattedAnswers}\n\nBerikan Top 3 rekomendasi jurusan kuliah terbaik dalam format JSON terstruktur.`,
        config: {
          systemInstruction: MAJOR_MATCH_SYSTEM_INSTRUCTION,
          temperature: 0.3,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: {
                type: Type.STRING,
                description: "Ringkasan profil minat bakat mahasiswa dalam 2 kalimat bersih tanpa emoji dan tanpa tanda strip berlebihan.",
              },
              recommendations: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    majorName: { type: Type.STRING },
                    faculty: { type: Type.STRING },
                    matchPercentage: { type: Type.INTEGER },
                    reason: { type: Type.STRING },
                    categoryLabel: { type: Type.STRING },
                    coursePreview: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                    researchChecklist: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    "majorName",
                    "faculty",
                    "matchPercentage",
                    "reason",
                    "categoryLabel",
                    "coursePreview",
                    "researchChecklist",
                  ],
                },
              },
            },
            required: ["summary", "recommendations"],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        return this.buildFallbackMajorMatch(formattedAnswers);
      }
      const parsed = JSON.parse(rawText) as MajorMatchResponse;
      if (!parsed.recommendations || parsed.recommendations.length === 0) {
        return this.buildFallbackMajorMatch(formattedAnswers);
      }
      return parsed;
    } catch {
      return this.buildFallbackMajorMatch(formattedAnswers);
    }
  }

  private static buildFallbackMajorMatch(formattedAnswers: string): MajorMatchResponse {
    const lower = formattedAnswers.toLowerCase();
    const isSocialHeavy = (lower.match(/social/g) || []).length >= 3;
    const isEnterprisingHeavy = (lower.match(/enterprising/g) || []).length >= 3;

    if (isSocialHeavy) {
      return {
        summary:
          "Profil minat Anda menunjukkan kecenderungan kuat pada dimensi Sosial dan Investigatif. Anda unggul dalam memahami dinamika manusia, komunikasi empatik, serta pemecahan masalah berbasis kajian perilaku.",
        recommendations: [
          {
            majorName: "Psikologi",
            faculty: "Fakultas Psikologi",
            matchPercentage: 94,
            reason:
              "Sangat selaras dengan ketertarikan Anda dalam mendengarkan, menganalisis perilaku manusia, serta keinginan memberikan dampak positif bagi kesehatan mental dan perkembangan individu.",
            categoryLabel: "Sosial Humaniora",
            coursePreview: [
              "Psikologi Klinis dan Kesehatan Mental",
              "Asesmen dan Psikodiagnostika",
              "Psikologi Perkembangan Rentang Hidup",
              "Metodologi Penelitian Psikologi",
            ],
            researchChecklist: [
              "Pelajari perbedaan kurikulum Fakultas Psikologi rumpun Saintek dan Soshum",
              "Cari tahu alur pendidikan profesi Psikolog setelah lulus sarjana",
              "Eksplorasi peluang magang di biro psikologi atau divisi pengembangan SDM",
            ],
          },
          {
            majorName: "Ilmu Komunikasi",
            faculty: "Fakultas Ilmu Sosial dan Ilmu Politik",
            matchPercentage: 89,
            reason:
              "Mendukung kemampuan Anda dalam menyampaikan gagasan secara persuasif, membangun jejaring interpersonal, dan merancang strategi komunikasi publik yang berdampak luas.",
            categoryLabel: "Komunikasi",
            coursePreview: [
              "Teori Komunikasi Antarpribadi",
              "Manajemen Hubungan Masyarakat",
              "Komunikasi Digital dan Media Baru",
              "Riset Opini Publik",
            ],
            researchChecklist: [
              "Identifikasi peminatan seperti Jurnalistik, Public Relations, atau Periklanan",
              "Amati portofolio proyek kampanye komunikasi dari himpunan mahasiswa",
              "Periksa fasilitas laboratorium penyiaran dan multimedia di kampus tujuan",
            ],
          },
          {
            majorName: "Sains Data Terapan",
            faculty: "Fakultas Sains dan Teknologi",
            matchPercentage: 83,
            reason:
              "Menggabungkan kepekaan Anda terhadap fenomena sosial dengan pendekatan analitis berbasis data untuk menghasilkan kebijakan atau rekomendasi yang akurat.",
            categoryLabel: "Sains & Analitik",
            coursePreview: [
              "Statistika Terapan",
              "Visualisasi Data dan Pengambilan Keputusan",
              "Pemrograman Python untuk Analisis Data",
              "Pemodelan Prediktif",
            ],
            researchChecklist: [
              "Tinjau porsi mata kuliah matematika dan statistika di tahun pertama",
              "Coba kursus pengantar pengolahan data dasar secara mandiri",
              "Pelajari kebutuhan industri terhadap posisi Data Analyst di berbagai sektor",
            ],
          },
        ],
      };
    }

    if (isEnterprisingHeavy) {
      return {
        summary:
          "Profil Anda menonjol pada dimensi Enterprising, Conventional, dan Artistik. Anda memiliki potensi kepemimpinan strategis, ketajaman analisis proses bisnis, serta kemampuan mengorganisasi proyek secara efektif.",
        recommendations: [
          {
            majorName: "Sistem Informasi",
            faculty: "Fakultas Ilmu Komputer",
            matchPercentage: 93,
            reason:
              "Menjembatani minat Anda pada manajemen organisasi dan pemanfaatan teknologi digital untuk meningkatkan efisiensi operasional perusahaan.",
            categoryLabel: "Bisnis & Teknologi",
            coursePreview: [
              "Manajemen Proyek Sistem Informasi",
              "Analisis dan Perancangan Proses Bisnis",
              "Tata Kelola Teknologi Informasi",
              "intelijensi Bisnis dan Gudang Data",
            ],
            researchChecklist: [
              "Bandingkan kurikulum Sistem Informasi dengan Teknik Informatika dan Manajemen",
              "Telusuri jenjang karir Business Analyst dan Product Manager",
              "Cek program kerja sama magang industri yang dimiliki program studi",
            ],
          },
          {
            majorName: "Manajemen Bisnis",
            faculty: "Fakultas Ekonomi dan Bisnis",
            matchPercentage: 90,
            reason:
              "Memfasilitasi kemampuan Anda dalam mengambil keputusan strategis, mengoordinasikan tim, serta menganalisis peluang pasar dan keberlanjutan finansial.",
            categoryLabel: "Ekonomi & Bisnis",
            coursePreview: [
              "Manajemen Strategis dan Kepemimpinan",
              "Pemasaran Digital dan Perilaku Konsumen",
              "Manajemen Keuangan Korporasi",
              "Kewirausahaan dan Inovasi Bisnis",
            ],
            researchChecklist: [
              "Pelajari konsentrasi penjurusan seperti Pemasaran, Keuangan, dan Operasional",
              "Cari tahu kompetisi kasus bisnis mahasiswa untuk melatih analisis nyata",
              "Riset tingkat keketatan seleksi masuk Fakultas Ekonomi dan Bisnis",
            ],
          },
          {
            majorName: "Desain Produk dan Inovasi",
            faculty: "Fakultas Seni Rupa dan Desain",
            matchPercentage: 85,
            reason:
              "Menyalurkan kreativitas visual Anda ke dalam perancangan solusi produk yang fungsional, bernilai ekonomi tinggi, dan berpusat pada pengalaman pengguna.",
            categoryLabel: "Desain & Inovasi",
            coursePreview: [
              "Ergonomi dan Faktor Manusia",
              "Metodologi Desain Berpusat Pengguna",
              "Manajemen Inovasi Produk",
              "Prototipe Digital dan Manufaktur",
            ],
            researchChecklist: [
              "Pelajari ketentuan portofolio gambar untuk seleksi masuk jalur desain",
              "Tinjau fasilitas bengkel studio dan laboratorium pemodelan 3 dimensi",
              "Diskusi dengan alumni mengenai prospek UI/UX dan Industrial Designer",
            ],
          },
        ],
      };
    }

    return {
      summary:
        "Profil minat bakat Anda memperlihatkan kekuatan utama pada dimensi Investigatif dan Realistis. Anda menyukai pemecahan masalah logis, perancangan sistem terstruktur, serta eksplorasi inovasi teknologi.",
      recommendations: [
        {
          majorName: "Teknik Informatika",
          faculty: "Fakultas Ilmu Komputer",
          matchPercentage: 95,
          reason:
            "Sangat cocok dengan kegemaran Anda dalam menganalisis logika sistematis, merancang arsitektur perangkat lunak, serta memecahkan persoalan komputasi modern.",
          categoryLabel: "Teknologi & Komputasi",
          coursePreview: [
            "Algoritma dan Struktur Data",
            "Arsitektur dan Organisasi Komputer",
            "Kecerdasan Buatan dan Pembelajaran Mesin",
            "Rekayasa Perangkat Lunak Berbasis Objek",
          ],
          researchChecklist: [
            "Eksplorasi silabus pemrograman dasar dan matematika diskrit semester awal",
            "Tinjau peminatan seperti Rekayasa Perangkat Lunak, Keamanan Siber, atau AI",
            "Uji minat dengan menyelesaikan latihan pemrograman dasar selama satu minggu",
          ],
        },
        {
          majorName: "Sistem Informasi",
          faculty: "Fakultas Ilmu Komputer",
          matchPercentage: 91,
          reason:
            "Memberikan keseimbangan ideal antara rekayasa perangkat lunak dengan analisis kebutuhan pengguna dan manajemen proses bisnis organisasi.",
          categoryLabel: "Sistem & Bisnis",
          coursePreview: [
            "Analisis dan Perancangan Sistem Informasi",
            "Manajemen Basis Data Perusahaan",
            "Pemrograman Aplikasi Web Terintegrasi",
            "Audit dan Kontrol Sistem Informasi",
          ],
          researchChecklist: [
            "Pelajari perbedaan fokus karir lulusan Sistem Informasi dan Ilmu Komputer",
            "Periksa kurikulum sertifikasi industri yang terintegrasi di kampus tujuan",
            "Cari tahu proyek kolaborasi mahasiswa dengan mitra industri teknologi",
          ],
        },
        {
          majorName: "Teknik Industri",
          faculty: "Fakultas Teknik",
          matchPercentage: 86,
          reason:
            "Menjawab ketertarikan Anda dalam mengoptimalkan sistem terintegrasi yang melibatkan manusia, mesin, informasi, dan efisiensi manajemen rekayasa.",
          categoryLabel: "Rekayasa Sistem",
          coursePreview: [
            "Penelitian Operasional dan Optimasi",
            "Perancangan Sistem Kerja dan Ergonomi",
            "Manajemen Rantai Pasok dan Logistik",
            "Simulasi Sistem Industri",
          ],
          researchChecklist: [
            "Pahami porsi mata kuliah fisika dasar, kalkulus, dan statistika industri",
            "Telusuri peran lulusan Teknik Industri di sektor manufaktur maupun teknologi",
            "Cek kelengkapan laboratorium sistem produksi dan ergonomi di universitas pilihan",
          ],
        },
      ],
    };
  }
}
