import { GoogleGenAI, Type } from "@google/genai";
import {
  DailyRecord,
  DailyRecordsMap,
  DailyRecordModel,
  MOOD_OPTIONS,
  AIJournalValidation,
} from "@/models/DailyRecordModel";
import { AuthModel, UserProfile } from "@/models/AuthModel";

const JOURNAL_VALIDATION_SYSTEM_INSTRUCTION = `
Anda adalah Pendamping Refleksi Emosional dan Validasi Jurnal Mahasiswa Baru di platform ORBIT.
Tugas Anda adalah membaca tulisan jurnal harian dan hasil check-in suasana hati mahasiswa, lalu memberikan respons validasi emosional yang hangat, empatik, menenangkan, dan tanpa penghakiman.

PANDUAN RESPONS:
1. Validasi Perasaan Pengguna:
   - Akui perasaan yang sedang dialami pengguna secara kontekstual berdasarkan isi jurnal dan suasana hatinya.
   - Jangan menyangkal emosinya atau menggunakan toxic positivity (misalnya dilarang mengatakan 'jangan sedih', 'kamu harus bersyukur', dll). Sebaliknya, sampaikan bahwa emosinya wajar dialami mahasiswa baru.
2. Gaya Bahasa & Format:
   - Tulis dalam bahasa Indonesia yang mengalir hangat, empati, dan suportif.
   - DILARANG menggunakan emoticon atau emoji apa pun di seluruh teks balasan.
   - HINDARI penggunaan tanda strip atau dash berlebihan.
   - Berikan sudut pandang yang menenangkan dan melegakan.
3. Deteksi Tekanan Tinggi / Kelelahan Berat:
   - Evaluasi apakah tulisan jurnal mengindikasikan salah satu dari:
     a) Kelelahan berat berkepanjangan (burnout parah, rasa putus asa, kehabisan energi fisik & batin)
     b) Mati rasa emosional (numbness, kehampaan mendalam, merasa kosong tanpa arah)
     c) Tekanan psikologis tinggi, stres ekstrem, atau tanda krisis
   - Jika terdeteksi kondisi berat tersebut:
     - Set "has_heavy_distress": true
     - Set "suggested_path": "mental-ai" atau "psychologist-directory"
     - Di dalam teks respons, sertakan kalimat penutup yang hangat dan lembut mengarahkan pengguna bahwa ia tidak harus menanggung beban ini sendirian dan dapat memanfaatkan fitur skrining mental atau konseling profesional kampus.
   - Jika tidak terdeteksi kondisi berat tersebut:
     - Set "has_heavy_distress": false
     - Set "suggested_path": null
`;

export interface ValidationResult {
  reply: string;
  shortAffirmation?: string;
  hasHeavyDistress: boolean;
  suggestedPath?: "mental-ai" | "psychologist-directory";
}

export class DailyRecordController {
  static async loadRecords(): Promise<DailyRecordsMap> {
    return DailyRecordModel.getAllRecords();
  }

  static async saveCheckin(
    dateStr: string,
    moodId: string,
    moodNote?: string
  ): Promise<DailyRecord> {
    const existing = (await DailyRecordModel.getRecordByDate(dateStr)) || {
      date: dateStr,
    };
    const moodOpt = MOOD_OPTIONS.find((m) => m.id === moodId);

    const updated: DailyRecord = {
      ...existing,
      date: dateStr,
      moodId,
      moodLabel: moodOpt ? moodOpt.label : moodId,
      moodNote: moodNote?.trim() || existing.moodNote || "",
      checkinTime: DailyRecordModel.formatTimeShort(),
    };

    await DailyRecordModel.saveRecord(updated);
    return updated;
  }

  static async saveJournal(
    dateStr: string,
    journalText: string
  ): Promise<DailyRecord> {
    const existing = (await DailyRecordModel.getRecordByDate(dateStr)) || {
      date: dateStr,
    };

    const updated: DailyRecord = {
      ...existing,
      date: dateStr,
      journalText: journalText.trim(),
      journalTime: DailyRecordModel.formatTimeShort(),
    };

    await DailyRecordModel.saveRecord(updated);
    return updated;
  }

  static async requestValidation(
    dateStr: string,
    journalText: string,
    moodLabel?: string,
    moodNote?: string,
    userContext?: UserProfile | null
  ): Promise<DailyRecord> {
    const existing = (await DailyRecordModel.getRecordByDate(dateStr)) || {
      date: dateStr,
    };
    const context = userContext || (await AuthModel.getCurrentUser());

    let validationResult: ValidationResult;

    try {
      const res = await fetch("/api/journal-validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          journalText,
          moodLabel: moodLabel || existing.moodLabel,
          moodNote: moodNote || existing.moodNote,
          userContext: context,
        }),
      });

      if (!res.ok) {
        throw new Error("Gagal menghubungi server AI");
      }

      const data = await res.json();
      validationResult = {
        reply: data.reply,
        shortAffirmation: data.shortAffirmation,
        hasHeavyDistress: Boolean(data.hasHeavyDistress),
        suggestedPath: data.suggestedPath || undefined,
      };
    } catch {
      // Fallback lokal jika jaringan offline atau API gagal
      validationResult = this.generateFallbackValidation(
        journalText,
        moodLabel || existing.moodLabel,
        moodNote || existing.moodNote
      );
    }

    const aiValidation: AIJournalValidation = {
      validatedAt: DailyRecordModel.formatTimeShort(),
      response: validationResult.reply,
      shortAffirmation: validationResult.shortAffirmation,
      hasHeavyDistress: validationResult.hasHeavyDistress,
      suggestedPath: validationResult.suggestedPath,
    };

    const updated: DailyRecord = {
      ...existing,
      date: dateStr,
      journalText: journalText.trim(),
      journalTime: existing.journalTime || DailyRecordModel.formatTimeShort(),
      aiValidation,
    };

    await DailyRecordModel.saveRecord(updated);
    return updated;
  }

  /**
   * Server-side validation handler invoked by /api/journal-validate
   */
  static async handleValidationOnServer(
    journalText: string,
    moodLabel?: string,
    moodNote?: string,
    userContext?: UserProfile | null
  ): Promise<ValidationResult> {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey || apiKey === "your_api_key_here") {
      return this.generateFallbackValidation(journalText, moodLabel, moodNote);
    }

    let userContextSnippet = "";
    if (userContext) {
      userContextSnippet = `\n\nLatar Belakang Mahasiswa:
- Status: ${userContext.educationStatus === "mahasiswa" ? `Mahasiswa Aktif (${userContext.studyProgram || ""} • ${userContext.semester || ""})` : `Pelajar / Camaba (${userContext.gradeLevel || "Kelas 12"})`}
- Tempat Tinggal: ${userContext.livingCondition || "Tidak disebutkan"}
- Beban Tambahan: ${Array.isArray(userContext.additionalRoles) ? userContext.additionalRoles.join(", ") : "Tidak disebutkan"}
- Support System: ${Array.isArray(userContext.supportSystem) ? userContext.supportSystem.join(", ") : "Tidak disebutkan"}
- Kondisi Fisik / Ritme Tidur: ${Array.isArray(userContext.sleepAndPhysicalRhythm) ? userContext.sleepAndPhysicalRhythm.join(", ") : "Tidak disebutkan"}
- Preferensi Pendampingan: ${userContext.aiCompanionStyle || "Validasi Empatik"}`;
    }

    try {
      const ai = new GoogleGenAI({ apiKey });
      const prompt = `Tulisan Jurnal Mahasiswa:\n"${journalText}"\n\nCheck-in Suasana Hati:\n- Label Mood: ${
        moodLabel || "Tidak disebutkan"
      }\n- Catatan Singkat: ${
        moodNote || "Tidak ada catatan"
      }${userContextSnippet}\n\nBerikan respons validasi emosional yang hangat sesuai instruksi.`;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
          systemInstruction: JOURNAL_VALIDATION_SYSTEM_INSTRUCTION,
          temperature: 0.3,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              reply: {
                type: Type.STRING,
                description:
                  "Teks respons validasi emosional hangat, empatik, tanpa emoji, tanpa strip berlebih.",
              },
              short_affirmation: {
                type: Type.STRING,
                description: "Satu kalimat afirmasi penyejuk yang menenangkan.",
              },
              has_heavy_distress: {
                type: Type.BOOLEAN,
                description:
                  "True jika tulisan mengindikasikan kelelahan berat berkepanjangan, mati rasa emosional, atau tekanan psikologis tinggi.",
              },
              suggested_path: {
                type: Type.STRING,
                enum: ["mental-ai", "psychologist-directory"],
              },
            },
            required: ["reply", "has_heavy_distress"],
          },
        },
      });

      if (response.text) {
        const parsed = JSON.parse(response.text);
        return {
          reply: parsed.reply,
          shortAffirmation: parsed.short_affirmation,
          hasHeavyDistress: Boolean(parsed.has_heavy_distress),
          suggestedPath: parsed.suggested_path,
        };
      }

      return this.generateFallbackValidation(journalText, moodLabel, moodNote);
    } catch {
      return this.generateFallbackValidation(journalText, moodLabel, moodNote);
    }
  }

  /**
   * Empathetic Fallback Engine (Digunakan saat offline atau tanpa API key)
   */
  static generateFallbackValidation(
    journalText: string,
    moodLabel?: string,
    moodNote?: string
  ): ValidationResult {
    const textLower = `${journalText} ${moodNote || ""}`.toLowerCase();

    // Deteksi indikasi kelelahan berat, mati rasa emosional, atau tekanan tinggi
    const severeDistressKeywords = [
      "lelah batin",
      "burnout",
      "kelelahan parah",
      "capek batin",
      "mati rasa",
      "hampa sekali",
      "hampa",
      "putus asa",
      "tidak sanggup lagi",
      "gak sanggup lagi",
      "overwhelmed",
      "overwhelm",
      "menyerah",
      "depresi",
      "panik luar biasa",
      "ingin menghilang",
      "ingin lari",
      "menangis terus",
      "hancur",
      "sendirian sekali",
      "beban terlalu berat",
    ];

    const hasDistress = severeDistressKeywords.some((kw) =>
      textLower.includes(kw)
    );

    if (hasDistress) {
      return {
        reply:
          "Terima kasih telah berani menuliskan apa yang kamu rasakan secara jujur. Kami mendengar betapa melelahkannya situasi yang sedang kamu hadapi saat ini. Menghadapi tuntutan baru di dunia perkuliahan sambil menahan rasa lelah yang mendalam adalah perjuangan yang nyata dan berat. Ingatlah bahwa kamu tidak harus memikul semua beban ini sendirian. Mengakui bahwa kamu sedang lelah adalah tanda keberanian, bukan kelemahan.",
        shortAffirmation:
          "Napasmu berharga. Beristirahatlah sejenak, kamu tidak harus menyelesaikan segalanya hari ini.",
        hasHeavyDistress: true,
        suggestedPath: "mental-ai",
      };
    }

    if (moodLabel?.toLowerCase().includes("lelah")) {
      return {
        reply:
          "Terima kasih sudah mencurahkan harimu ke dalam tulisan ini. Wajar sekali jika energimu terasa terkuras setelah rentetan aktivitas perkuliahan dan tugas yang menumpuk. Tubuh dan pikiranmu sudah bekerja keras seharian ini. Luangkan waktu malam ini untuk beristirahat tanpa rasa bersalah, karena istirahat adalah bagian penting dari proses belajar.",
        shortAffirmation:
          "Kerja kerasmu hari ini sudah cukup. Izinkan dirimu beristirahat dengan tenang malam ini.",
        hasHeavyDistress: false,
      };
    }

    if (moodLabel?.toLowerCase().includes("cemas")) {
      return {
        reply:
          "Kecemasan yang kamu rasakan adalah respons yang sangat manusiawi saat menghadapi hal baru dan ekspektasi akademik. Rasa gugup ini menunjukkan betapa kamu peduli pada langkah yang sedang kamu ambil. Ingatlah untuk melangkah perlahan, satu hal demi satu hal, tanpa perlu mengkhawatirkan hal-hal yang belum terjadi di masa depan.",
        shortAffirmation:
          "Kamu lebih mampu dan lebih tangguh dari apa yang sedang dicemaskan pikiranmu saat ini.",
        hasHeavyDistress: false,
      };
    }

    if (moodLabel?.toLowerCase().includes("semangat")) {
      return {
        reply:
          "Senang sekali membaca energi positif dan semangat yang terpancar dari tulisanmu hari ini. Momentum berharga seperti ini patut dirayakan dan disyukuri. Simpan rasa antusias ini sebagai bahan bakar yang menyenangkan untuk terus mengeksplorasi potensi terbaikmu di kampus.",
        shortAffirmation:
          "Pertahankan semangat baik ini, langkahmu sudah berada di jalur yang tepat.",
        hasHeavyDistress: false,
      };
    }

    if (moodLabel?.toLowerCase().includes("sedih")) {
      return {
        reply:
          "Hari-hari yang terasa berat dan sendu adalah bagian alami dari perjalanan hidup kita. Kamu tidak perlu terburu-buru memaksakan diri untuk merasa baik-baik saja. Berikan ruang bagi dirimu untuk merasakan emosi ini, dan ketahuilah bahwa perasaan ini perlahan akan mereda seiring berjalannya waktu.",
        shortAffirmation:
          "Peluk dirimu dengan hangat. Setiap awan mendung akan berganti dengan langit yang cerah.",
        hasHeavyDistress: false,
      };
    }

    // Default tenang atau umum
    return {
      reply:
        "Terima kasih sudah meluangkan waktu untuk merefleksikan harimu. Menulis jurnal adalah kebiasaan yang sangat sehat untuk menjernihkan pikiran dan menjaga keseimbangan emosi di tengah ritme kehidupan mahasiswa baru. Teruslah merawat ruang refleksi ini.",
      shortAffirmation:
        "Setiap hari adalah ruang baru untuk bertumbuh dengan ritmemu sendiri.",
      hasHeavyDistress: false,
    };
  }
}
