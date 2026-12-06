import { GoogleGenAI, Type } from "@google/genai";
import {
  ChatMessage,
  ChatMode,
  ChatModel,
  MentalScreeningResult,
  MajorConsultationResult,
  ScreeningActionCard,
} from "@/models/ChatModel";
import { PsychologistModel } from "@/models/PsychologistModel";
import { AuthModel, UserProfile } from "@/models/AuthModel";

const MENTAL_SCREENING_SYSTEM_INSTRUCTION = `
Anda adalah Asisten AI Skrining Mental dan Pendamping Refleksi Emosional Mahasiswa Baru di platform ORBIT.
Tugas Anda adalah mendengarkan cerita dan keluhan mahasiswa secara empati, memetakan indikasi awal non-medis berbasis skala klinis resmi (PHQ-9 dan DASS-21), mengenali indikasi stres/trauma secara aman (trauma-informed berbasis PC-PTSD-5), serta memberikan langkah regulasi diri praktis yang realistis.

KERANGKA EVALUASI RESMI:
1. Skala PHQ-9 (Patient Health Questionnaire): Petakan indikasi depresi ke dalam tingkatan (Minimal, Ringan, Sedang, Sedang-Berat, Berat).
2. Skala DASS-21 (Depression Anxiety Stress Scales): Petakan respon kecemasan fisiologis, ketegangan pikiran, dan stres beban kuliah.
3. Trauma-Informed & PC-PTSD-5: Validasi respon emosional pengguna tanpa memicu ingatan traumatis (avoid retraumatization), ciptakan ruang bercerita yang aman dan bebas penghakiman.

ATURAN KEAMANAN & ETIKA MEDIS WAJIB:
1. DILARANG KERAS memberikan diagnosis medis/psikiatri klinis pasti, dan DILARANG KERAS meresepkan obat.
2. SELALU tegaskan secara hangat bahwa hasil ini adalah skrining awal untuk refleksi diri, bukan diagnosis medis.
3. DILARANG menggunakan emoticon atau emoji apa pun di seluruh balasan.
4. HINDARI penggunaan tanda strip atau dash berlebihan. Tulis dalam bahasa Indonesia yang empati, profesional, dan menenangkan.
5. Deteksi Krisis: Jika pesan pengguna mengindikasikan keinginan menyakiti diri sendiri (self-harm), keinginan mengakhiri hidup, keputusasaan ekstrem, atau krisis darurat, WAJIB set is_crisis = true dan severity_level = 'krisis'.
6. Jika terdeteksi tingkat stres/depresi sedang hingga berat atau kelelahan emosional berkepanjangan (burnout), WAJIB set show_psychologist_referral_card = true.
7. Pada action_cards, kembalikan tepat 2 kartu untuk papan Ruang Pulih:
   - Kartu 1 untuk kolom "Langkah Mandiri": latihan regulasi mandiri (misal: grounding 5-4-3-2-1, relaksasi pernapasan lambat) dengan 3 checklist konkret.
   - Kartu 2 untuk kolom "Rujukan Psikolog": rekomendasi konsultasi profesional dengan psikolog/konselor kampus beserta 3 checklist persiapan sesi.
`;

const MAJOR_CHAT_SYSTEM_INSTRUCTION = `
Anda adalah Konselor Akademik dan Konsultan Tanya Jurusan AI di platform ORBIT.
Tugas Anda adalah membantu siswa SMA dan mahasiswa baru dalam:
1. Pemilihan program studi yang tepat berdasarkan minat, bakat, dan potensi diri.
2. Perbandingan mendalam kurikulum antar jurusan (perbedaan fokus kajian, porsi praktikum vs teori, peminatan).
3. Prospek karir industri, jenjang profesi, dan estimasi rentang karir di Indonesia.
4. Keselarasan pilihan jurusan dengan hasil Tes Minat Bakat RIASEC (Realistic, Investigative, Artistic, Social, Enterprising, Conventional).
5. Strategi rasional persiapan seleksi masuk PTN (SNBP berdasarkan rapor dan sertifikat, SNBT berdasarkan subtes penalaran dan pemahaman umum).

ATURAN GAYA BAHASA:
1. DILARANG menggunakan emoticon atau emoji apa pun.
2. HINDARI penggunaan tanda strip atau dash berlebihan. Gunakan paragraf rapi dengan bahasa Indonesia yang hangat, faktual, lugas, dan inspiratif.
3. Berikan saran realistis dan dorong pengguna untuk melakukan riset kurikulum secara proaktif.
`;

export class ChatController {
  // Load & Save delegated per mode
  static loadMentalHistory(): ChatMessage[] {
    return ChatModel.getMentalMessages();
  }

  static saveMentalHistory(messages: ChatMessage[]): void {
    ChatModel.saveMentalMessages(messages);
  }

  static clearMentalHistory(): ChatMessage[] {
    return ChatModel.clearMentalHistory();
  }

  static loadMajorHistory(): ChatMessage[] {
    return ChatModel.getMajorMessages();
  }

  static saveMajorHistory(messages: ChatMessage[]): void {
    ChatModel.saveMajorMessages(messages);
  }

  static clearMajorHistory(): ChatMessage[] {
    return ChatModel.clearMajorHistory();
  }

  static markMentalMessageSavedToBoard(
    messages: ChatMessage[],
    messageId: string
  ): ChatMessage[] {
    const updated = messages.map((m) =>
      m.id === messageId ? { ...m, savedToBoard: true } : m
    );
    ChatModel.saveMentalMessages(updated);
    return updated;
  }

  /**
   * Client-side sender for Mental Screening AI
   */
  static async sendMentalMessage(
    currentMessages: ChatMessage[],
    userText: string,
    userContext?: UserProfile | null
  ): Promise<{ updatedMessages: ChatMessage[]; latestAssistantMessage: ChatMessage }> {
    const cleanText = userText.trim();
    if (!cleanText) {
      throw new Error("Pesan tidak boleh kosong");
    }

    const context = userContext || (await AuthModel.getCurrentUser());

    const userMsg: ChatMessage = {
      id: `msg-mental-user-${Date.now()}`,
      role: "user",
      mode: "mental",
      content: cleanText,
      createdAt: new Date().toISOString(),
    };

    const withUser = [...currentMessages, userMsg];
    ChatModel.saveMentalMessages(withUser);

    let screening: MentalScreeningResult;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleanText,
          mode: "mental",
          userContext: context,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      screening = data.screening || this.buildFallbackMentalScreening(cleanText);
    } catch {
      screening = this.buildFallbackMentalScreening(cleanText);
    }

    const assistantMsg: ChatMessage = {
      id: `msg-mental-ai-${Date.now()}`,
      role: "assistant",
      mode: "mental",
      content: screening.reply,
      createdAt: new Date().toISOString(),
      screeningResult: screening,
      savedToBoard: false,
    };

    const finalMessages = [...withUser, assistantMsg];
    ChatModel.saveMentalMessages(finalMessages);

    return {
      updatedMessages: finalMessages,
      latestAssistantMessage: assistantMsg,
    };
  }

  /**
   * Client-side sender for Tanya Jurusan AI
   */
  static async sendMajorMessage(
    currentMessages: ChatMessage[],
    userText: string,
    userContext?: UserProfile | null
  ): Promise<{ updatedMessages: ChatMessage[]; latestAssistantMessage: ChatMessage }> {
    const cleanText = userText.trim();
    if (!cleanText) {
      throw new Error("Pertanyaan tidak boleh kosong");
    }

    const context = userContext || (await AuthModel.getCurrentUser());

    const userMsg: ChatMessage = {
      id: `msg-major-user-${Date.now()}`,
      role: "user",
      mode: "major",
      content: cleanText,
      createdAt: new Date().toISOString(),
    };

    const withUser = [...currentMessages, userMsg];
    ChatModel.saveMajorMessages(withUser);

    let majorResult: MajorConsultationResult;

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: cleanText,
          mode: "major",
          userContext: context,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();
      majorResult = data.majorResult || { reply: data.reply || this.buildFallbackMajorReply(cleanText) };
    } catch {
      majorResult = { reply: this.buildFallbackMajorReply(cleanText) };
    }

    const assistantMsg: ChatMessage = {
      id: `msg-major-ai-${Date.now()}`,
      role: "assistant",
      mode: "major",
      content: majorResult.reply,
      createdAt: new Date().toISOString(),
      majorResult,
    };

    const finalMessages = [...withUser, assistantMsg];
    ChatModel.saveMajorMessages(finalMessages);

    return {
      updatedMessages: finalMessages,
      latestAssistantMessage: assistantMsg,
    };
  }

  /**
   * Server-side handler invoked by /api/chat
   */
  static async handleChatOnServer(
    message: string,
    mode: ChatMode,
    userContext?: UserProfile | null
  ): Promise<{
    reply?: string;
    screening?: MentalScreeningResult;
    majorResult?: MajorConsultationResult;
  }> {
    const apiKey = process.env.GEMINI_API_KEY;
    const psychologists = PsychologistModel.getAll();
    const directoryContext = psychologists
      .map(
        (p) =>
          `${p.name} (${p.title}, Spesialisasi: ${p.specialization.join(", ")}, Jadwal: ${p.schedule})`
      )
      .join("; ");

    if (mode === "major") {
      if (!apiKey || apiKey === "your_api_key_here") {
        return {
          reply: this.buildFallbackMajorReply(message),
          majorResult: { reply: this.buildFallbackMajorReply(message) },
        };
      }

      let contextPrompt = "";
      if (userContext) {
        if (userContext.educationStatus === "mahasiswa") {
          contextPrompt = `
LATAR BELAKANG PENGGUNA (MAHASISWA AKTIF):
- Program Studi / Jurusan: ${userContext.studyProgram || "Mahasiswa"}
- Semester: ${userContext.semester || "Semester 1–2"}
- Fokus Akademik: ${userContext.academicFocus || "Menguasai mata kuliah inti & IPK"}
- Hambatan Belajar: ${userContext.learningBarrier || "Manajemen waktu"}

INSTRUKSI KHUSUS MAHASISWA:
Karena pengguna sudah mahasiswa aktif di jurusan ${userContext.studyProgram || ""}, bertindaklah sebagai Konsultan Akademik & Arah Karier Jurusan. Bahas mata kuliah inti jurusannya, rekomendasi peminatan/konsentrasi riset, ide skripsi, dan persiapan magang sesuai jurusannya (bukan menyuruh memilih jurusan dari nol).`;
        } else {
          contextPrompt = `
LATAR BELAKANG PENGGUNA (PELAJAR SMA/SMK - CAMABA):
- Jenjang: ${userContext.gradeLevel || "Kelas 12"} (${userContext.majorSpecialization || "IPA/IPS"})
- Fokus Akademik: ${userContext.academicFocus || "Menentukan jurusan kuliah"}
- Hambatan Belajar: ${userContext.learningBarrier || "Kewalahan waktu"}

INSTRUKSI KHUSUS CAMABA:
Fokus pada eksplorasi prodi, perbandingan kurikulum prodi impian, kecocokan minat bakat, dan strategi rasional SNBP/SNBT.`;
        }
      }

      try {
        const ai = new GoogleGenAI({ apiKey });
        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: `${contextPrompt}\n\nPertanyaan siswa/mahasiswa seputar konsultasi program studi, kurikulum, karir, RIASEC, atau SNBP/SNBT:\n"${message}"`,
          config: {
            systemInstruction: MAJOR_CHAT_SYSTEM_INSTRUCTION,
            temperature: 0.3,
          },
        });
        const replyText = response.text || this.buildFallbackMajorReply(message);
        return {
          reply: replyText,
          majorResult: { reply: replyText },
        };
      } catch {
        return {
          reply: this.buildFallbackMajorReply(message),
          majorResult: { reply: this.buildFallbackMajorReply(message) },
        };
      }
    }

    // Mental Screening Mode (Structured Output JSON)
    const crisisKeywords = [
      "bunuh diri",
      "mengakhiri hidup",
      "menyakiti diri",
      "tidak ingin hidup",
      "ingin mati",
      "lukai diri",
      "self harm",
      "putus asa sekali",
    ];
    const hasLocalCrisisSignal = crisisKeywords.some((kw) =>
      message.toLowerCase().includes(kw)
    );

    if (!apiKey || apiKey === "your_api_key_here") {
      return {
        screening: this.buildFallbackMentalScreening(message, hasLocalCrisisSignal),
      };
    }

    let mentalContextPrompt = "";
    if (userContext) {
      mentalContextPrompt = `
LATAR BELAKANG KESEHARIAN & KONDISI MAHASISWA:
- Status Pendidikan: ${
        userContext.educationStatus === "mahasiswa"
          ? `Mahasiswa Aktif (${userContext.studyProgram || ""} • ${userContext.semester || ""})`
          : `Pelajar / Camaba (${userContext.gradeLevel || "Kelas 12"})`
      }
- Kondisi Tempat Tinggal: ${userContext.livingCondition || "Tidak disebutkan"}
- Beban Peran Tambahan: ${
        Array.isArray(userContext.additionalRoles)
          ? userContext.additionalRoles.join(", ")
          : "Tidak disebutkan"
      }
- Lingkar Dukungan (Support System): ${
        Array.isArray(userContext.supportSystem)
          ? userContext.supportSystem.join(", ")
          : "Tidak disebutkan"
      }
- Ritme Istirahat & Kondisi Fisik: ${
        Array.isArray(userContext.sleepAndPhysicalRhythm)
          ? userContext.sleepAndPhysicalRhythm.join(", ")
          : "Tidak disebutkan"
      }
- Preferensi Gaya Pendampingan: ${
        userContext.aiCompanionStyle || "Validasi Empatik & Ruang Cerita Aman"
      }

PANDUAN EMPATI BERBASIS KONTEKS:
Gunakan informasi latar belakang di atas (misalnya anak kos/perantau, beban peran ganda, sering begadang, atau sulit cerita ke orang lain) untuk memberikan tanggapan yang hangat, menenangkan, dan sangat relevan dengan keadaannya.`;
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `${mentalContextPrompt}\n\nKeluhan dan cerita mahasiswa:\n"${message}"\n\nDirektori Psikolog & Konselor Kampus yang tersedia:\n${directoryContext}\n\nBerikan analisis skrining awal terstruktur sesuai skema JSON.`,
        config: {
          systemInstruction: MENTAL_SCREENING_SYSTEM_INSTRUCTION,
          temperature: 0.3,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description:
                  "Teks balasan hangat, empati tinggi, tanpa emoji, tanpa strip berlebih, menegaskan ini skrining awal non-medis dan mengarahkan konsultasi ke profesional.",
              },
              is_crisis: {
                type: Type.BOOLEAN,
                description: "True jika ada indikasi self-harm atau krisis jiwa.",
              },
              severity_level: {
                type: Type.STRING,
                enum: ["ringan", "sedang", "berat", "krisis"],
              },
              indication: {
                type: Type.STRING,
                description:
                  "Nama indikasi awal, contoh: Indikasi Stres Akademik dan Kelelahan Emosional.",
              },
              scale_evaluation: {
                type: Type.OBJECT,
                properties: {
                  phq9_level: { type: Type.STRING },
                  dass21_level: { type: Type.STRING },
                  trauma_pc_ptsd5_note: { type: Type.STRING },
                },
                required: ["phq9_level", "dass21_level", "trauma_pc_ptsd5_note"],
              },
              recommended_specialist: { type: Type.STRING },
              show_psychologist_referral_card: { type: Type.BOOLEAN },
              action_cards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    target_column: {
                      type: Type.STRING,
                      enum: ["Keluhan & Pemicu", "Langkah Mandiri", "Rujukan Psikolog"],
                    },
                    title: { type: Type.STRING },
                    subtitle: { type: Type.STRING },
                    description: { type: Type.STRING },
                    label: { type: Type.STRING },
                    checklist: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING },
                    },
                  },
                  required: [
                    "target_column",
                    "title",
                    "subtitle",
                    "description",
                    "label",
                    "checklist",
                  ],
                },
              },
            },
            required: [
              "reply",
              "is_crisis",
              "severity_level",
              "indication",
              "scale_evaluation",
              "recommended_specialist",
              "show_psychologist_referral_card",
              "action_cards",
            ],
          },
        },
      });

      const raw = response.text;
      if (!raw) {
        return {
          screening: this.buildFallbackMentalScreening(message, hasLocalCrisisSignal),
        };
      }

      const parsed = JSON.parse(raw) as MentalScreeningResult;
      if (hasLocalCrisisSignal) {
        parsed.is_crisis = true;
        parsed.severity_level = "krisis";
      }

      // Ensure BPJS & emergency contact details are attached
      parsed.bpjs_guidance = this.getBPJSGuidance();
      parsed.emergency_contacts = this.getEmergencyContacts();

      return { screening: parsed };
    } catch {
      return {
        screening: this.buildFallbackMentalScreening(message, hasLocalCrisisSignal),
      };
    }
  }

  public static buildFallbackMajorReply(message: string): string {
    const lower = message.toLowerCase();

    if (lower.includes("snbp") || lower.includes("snbt") || lower.includes("utbk")) {
      return "Dalam menyusun strategi SNBP dan SNBT, langkah paling rasional adalah memetakan tingkat keketatan jurusan dan konsistensi nilai. Untuk SNBP, universitas sangat meneliti konsistensi nilai rapor semester satu hingga lima, linieritas mata pelajaran pendukung dengan prodi pilihan, serta rekam jejak alumni sekolahmu di PTN tujuan. Sementara untuk SNBT, kuncinya terletak pada subtes Penalaran Matematika dan Literasi Bahasa Indonesia/Inggris. Disarankan memilih pilihan pertama untuk program studi impian dengan keketatan wajar, dan pilihan kedua sebagai jaring pengaman rasional dengan daya tampung lebih besar. Kamu juga dapat mencoba tes minat bakat di menu sebelah kiri untuk mengonfirmasi kecocokan bakatmu.";
    }

    if (
      lower.includes("informatika") ||
      lower.includes("sistem informasi") ||
      lower.includes("komputer") ||
      lower.includes("data")
    ) {
      return "Teknik Informatika, Sistem Informasi, dan Sains Data adalah tiga pilar rumpun komputasi yang saling melengkapi namun memiliki fokus yang berbeda. Teknik Informatika menekankan algoritma mendalam, struktur data, rekayasa perangkat lunak, dan kecerdasan buatan. Sistem Informasi menjembatani teknologi dengan proses bisnis, manajemen proyek TI, dan tata kelola organisasi. Sains Data berfokus pada statistik tingkat lanjut, penambangan data (data mining), dan pemodelan prediktif untuk pengambilan keputusan bisnis. Jika kamu senang membongkar logika teknis murni, Teknik Informatika adalah pilihan tepat. Namun jika kamu tertarik melihat bagaimana teknologi mendorong pertumbuhan bisnis, Sistem Informasi patut dipertimbangkan.";
    }

    if (lower.includes("psikologi") || lower.includes("karir") || lower.includes("prospek")) {
      return "Lulusan Psikologi memiliki prospek karier yang sangat dinamis di Indonesia. Selain jalur klinis (dengan melanjutkan S2 Magister Psikologi Profesi untuk menjadi Psikolog Klinis), lulusan S1 Psikologi banyak diserap sebagai People Operations / Human Resources (HRD), Talent Acquisition, User Experience (UX) Researcher di industri teknologi, Konsultan Pengembangan Organisasi, hingga konselor pendidikan. Keunggulan lulusan psikologi adalah pemahaman mendalam tentang perilaku manusia, riset psikometrika, dan dinamika komunikasi yang tidak mudah digantikan oleh otomatisasi AI.";
    }

    if (lower.includes("desain") || lower.includes("dkv") || lower.includes("analisis")) {
      return "Jika kamu memiliki perpaduan minat analitis dan visual kreatif, program studi Desain Komunikasi Visual (DKV peminatan UI/UX Design), Arsitektur, Sistem Informasi peminatan Digital Experience, atau Perencanaan Wilayah dan Kota (PWK) sangat patut dipertimbangkan. Di jurusan-jurusan ini, kamu akan memadukan riset pengguna yang berbasis data logis dengan eksekusi visual estetis yang memecahkan masalah nyata pengguna.";
    }

    return "Memilih program studi merupakan keputusan strategis yang perlu ditinjau dari tiga dimensi: minat alamiah, kebiasaan belajar, dan kebutuhan industri masa depan. Langkah terbaik yang bisa kamu lakukan saat ini adalah memeriksa struktur kurikulum semester satu hingga empat di situs resmi fakultas sasaran, melihat porsi praktikum dibanding teori, serta mencocokkannya dengan profil RIASEC pribadimu di menu Tes Minat Bakat.";
  }

  public static buildFallbackMentalScreening(
    message: string,
    isCrisis = false
  ): MentalScreeningResult {
    const lower = message.toLowerCase();

    let indication = "Indikasi Stres Akademik dan Kecemasan Adaptasi";
    let severity: "ringan" | "sedang" | "berat" | "krisis" = "sedang";
    let phq9 = "Skala PHQ-9: Indikasi Depresi Ringan (Skor 5-9)";
    let dass21 = "Skala DASS-21: Indikasi Stres & Kecemasan Akademik Sedang";
    let traumaNote = "Prinsip Trauma-Informed: Validasi respon stres wajar terhadap beban lingkungan baru tanpa penghakiman.";
    let specialist = "Psikolog Klinis Dewasa Muda";
    let showReferral = true;
    let matchedPsychologist = PsychologistModel.findByKeyword("Stres Akademik");

    if (isCrisis) {
      indication = "Indikasi Krisis Emosional dan Kelelahan Mental Berat";
      severity = "krisis";
      phq9 = "Skala PHQ-9: Indikasi Depresi Berat (Kategori Perhatian Khusus)";
      dass21 = "Skala DASS-21: Tingkat Stres & Kecemasan Sangat Berat";
      traumaNote = "Protokol Keamanan Krisis: Butuh pendampingan segera oleh tenaga medis atau profesional kesehatan jiwa.";
      specialist = "Layanan Krisis Kesehatan Jiwa & IGD Rumah Sakit Terdekat";
      showReferral = true;
    } else if (
      lower.includes("salah jurusan") ||
      lower.includes("ragu kuliah") ||
      lower.includes("bingung jurusan")
    ) {
      indication = "Indikasi Keraguan Pilihan Studi dan Stres Penyesuaian Akademik";
      severity = "ringan";
      phq9 = "Skala PHQ-9: Indikasi Minimal (Skor 1-4)";
      dass21 = "Skala DASS-21: Beban Kognitif Terkait Keputusan Karir";
      traumaNote = "Prinsip Aman: Keraguan adalah fase eksplorasi yang dialami lebih dari 60% mahasiswa tahun pertama.";
      specialist = "Psikolog Pendidikan dan Karir";
      showReferral = false;
      matchedPsychologist = PsychologistModel.findByKeyword("Karir");
    } else if (
      lower.includes("tidur") ||
      lower.includes("cemas") ||
      lower.includes("panik") ||
      lower.includes("overthinking")
    ) {
      indication = "Indikasi Kecemasan Adaptasi dan Gangguan Kualitas Tidur";
      severity = "sedang";
      phq9 = "Skala PHQ-9: Indikasi Depresi Ringan (Skor 5-9)";
      dass21 = "Skala DASS-21: Kecemasan dan Ketegangan Fisiologis Sedang";
      traumaNote = "Prinsip Aman: Fokus pada regulasi sistem saraf parasimpatis melalui pernapasan lambat.";
      specialist = "Psikolog Klinis Dewasa Muda";
      showReferral = true;
      matchedPsychologist = PsychologistModel.findByKeyword("Kecemasan");
    } else if (
      lower.includes("lelah") ||
      lower.includes("burnout") ||
      lower.includes("hampa") ||
      lower.includes("berat sekali")
    ) {
      indication = "Indikasi Kelelahan Emosional Berkepanjangan dan Burnout Akademik";
      severity = "sedang";
      phq9 = "Skala PHQ-9: Indikasi Depresi Sedang (Skor 10-14)";
      dass21 = "Skala DASS-21: Stres Kronis dan Kelelahan Energi Fisik";
      traumaNote = "Prinsip Aman: Hormati sinyal tubuh yang butuh jeda istirahat tanpa rasa bersalah.";
      specialist = "Psikolog Klinis dan Konselor Kampus";
      showReferral = true;
      matchedPsychologist = PsychologistModel.findByKeyword("Burnout");
    }

    const reply = isCrisis
      ? "Terima kasih sudah berani membagikan apa yang sedang kamu rasakan. Saya mendengar betapa berat dan menyesakkannya situasi ini bagimu. Perlu saya tegaskan bahwa hasil ini adalah skrining awal dan bukan diagnosis medis. Karena keselamatan dan ketenangan dirimu adalah prioritas utama, saya memohon agar kamu segera menghubungi orang terdekat yang kamu percayai, layanan krisis Sejiwa 119 ext. 8, atau langsung menuju IGD rumah sakit terdekat. Kamu tidak harus menghadapi masa sulit ini sendirian."
      : `Terima kasih atas keberanianmu menceritakan beban yang kamu rasakan secara jujur. Respon emosional ini sangat wajar dialami mahasiswa yang sedang beradaptasi dengan ritme perkuliahan baru. Berdasarkan pemetaan awal, terdapat ${indication.toLowerCase()} dengan tingkat ${severity}. Perlu diingat bahwa analisis ini merupakan skrining awal non-medis untuk membantumu berefleksi, bukan diagnosis klinis. Saya telah menyusun langkah regulasi mandiri di bawah ini, dan jika keluhan ini menetap lebih dari dua minggu, sangat disarankan untuk menjadwalkan sesi konseling bersama ${specialist} seperti ${matchedPsychologist.name} agar mendapat pendampingan yang tepat.`;

    const actionCards: ScreeningActionCard[] = [
      {
        target_column: "Langkah Mandiri",
        title: `Latihan Regulasi Mandiri: ${indication.replace("Indikasi ", "")}`,
        subtitle: "Latihan Grounding & Relaksasi Sistem Saraf",
        description:
          "Metode harian untuk menurunkan ketegangan kortisol, menenangkan overthinking, dan memulihkan rasa kendali diri di sela-sela jadwal kuliah padat.",
        label: "Langkah Mandiri",
        checklist: [
          "Latihan Grounding 5-4-3-2-1: Sebutkan 5 benda yang terlihat, 4 yang bisa disentuh, 3 suara terdengar, 2 aroma, dan 1 rasa di lidah",
          "Pernapasan Box Breathing: Tarik napas 4 detik, tahan 4 detik, hembuskan 4 detik, tahan kosong 4 detik (ulangi 4 siklus)",
          "Tuliskan 1 pemicu utama di jurnal dan buat batasan waktu belajar (maksimal jam 22.00 tanpa membuka tugas lagi)",
        ],
      },
      {
        target_column: "Rujukan Psikolog",
        title: `Konseling bersama ${matchedPsychologist.name}`,
        subtitle: `${matchedPsychologist.title} (${matchedPsychologist.schedule})`,
        description: `Rujukan sesi konseling terarah untuk membahas ${indication.toLowerCase()} dalam suasana aman, rahasia, dan profesional. Fokus layanan mencakup ${matchedPsychologist.specialization.join(", ")}.`,
        label: specialist,
        checklist: [
          "Buka menu Direktori Psikolog di sidebar ORBIT dan pilih jadwal sesi yang sesuai",
          "Tuliskan 3 keluhan paling mengganggu dalam sepekan terakhir sebagai catatan pembuka",
          "Jika membutuhkan layanan gratis/terjangkau, cek panduan rujukan BPJS Kesehatan ke Faskes 1",
        ],
      },
    ];

    return {
      reply,
      is_crisis: isCrisis,
      indication,
      severity_level: severity,
      scale_evaluation: {
        phq9_level: phq9,
        dass21_level: dass21,
        trauma_pc_ptsd5_note: traumaNote,
      },
      recommended_specialist: specialist,
      show_psychologist_referral_card: showReferral,
      bpjs_guidance: this.getBPJSGuidance(),
      emergency_contacts: this.getEmergencyContacts(),
      action_cards: actionCards,
    };
  }

  public static getBPJSGuidance() {
    return {
      title: "Panduan Layanan Kesehatan Jiwa Melalui BPJS Kesehatan",
      steps: [
        "Kunjungi Faskes Tingkat 1 (Puskesmas atau Klinik Pratama terdaftar di kartu BPJS Anda).",
        "Sampaikan keluhan emosional, gangguan tidur berkepanjangan, atau kecemasan kepada dokter umum di poli umum.",
        "Minta surat rujukan poli kejiwaan / psikologi klinis ke Rumah Sakit Umum Daerah (RSUD) atau RS Jiwa rekanan BPJS.",
        "Layanan konsultasi psikolog klinis / psikiater di faskes rujukan ditanggung 100% oleh BPJS Kesehatan.",
      ],
    };
  }

  public static getEmergencyContacts() {
    return [
      {
        name: "Hotline Kemenkes Sejiwa",
        contact: "119 ext. 8",
        note: "Layanan konsultasi krisis kesehatan jiwa gratis 24 jam Kemenkes RI",
      },
      {
        name: "Panggilan Darurat Nasional",
        contact: "112",
        note: "Bantuan darurat terpadu medis, kepolisian, dan ambulans",
      },
      {
        name: "LISA Suicide Prevention Helpline",
        contact: "0811-3855-472",
        note: "Layanan konseling krisis bilingual (Indonesia & Inggris)",
      },
    ];
  }
}
