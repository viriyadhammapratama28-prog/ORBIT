"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  HeartHandshake,
  Brain,
  Send,
  Loader2,
  RotateCcw,
  ShieldAlert,
  PhoneCall,
  BookmarkPlus,
  Check,
  Info,
  Users,
  ChevronDown,
  ChevronUp,
  FileText,
  AlertCircle,
  Sparkles,
} from "lucide-react";
import {
  ChatMessage,
  ScreeningActionCard,
  MentalScreeningResult,
} from "@/models/ChatModel";
import { ChatController } from "@/controllers/chatController";
import { UserProfile } from "@/models/AuthModel";

interface MentalScreeningAIViewProps {
  onNavigateToDirectory: () => void;
  onNavigateToRuangPulih: () => void;
  onSaveActionCardsToBoard: (
    messageId: string,
    actionCards: ScreeningActionCard[]
  ) => void;
  currentUser?: UserProfile | null;
}

export const MentalScreeningAIView: React.FC<MentalScreeningAIViewProps> = ({
  onNavigateToDirectory,
  onNavigateToRuangPulih,
  onSaveActionCardsToBoard,
  currentUser,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const [showBpjsGuide, setShowBpjsGuide] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(ChatController.loadMentalHistory());
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  const hasCrisisAlert = messages.some(
    (m) => m.screeningResult?.is_crisis === true
  );

  const handleSendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isSending) return;

    setInputText("");
    setSendError(null);
    setIsSending(true);

    try {
      const { updatedMessages } = await ChatController.sendMentalMessage(
        messages,
        clean,
        currentUser
      );
      setMessages(updatedMessages);
    } catch (err) {
      setSendError(
        err instanceof Error
          ? err.message
          : "Terjadi gangguan saat memproses skrining mental."
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSendMessage(inputText);
  };

  const handleClearHistory = () => {
    if (confirm("Hapus seluruh riwayat percakapan Skrining Mental?")) {
      const reset = ChatController.clearMentalHistory();
      setMessages(reset);
    }
  };

  const handleSaveToBoard = (msgId: string, cards: ScreeningActionCard[]) => {
    onSaveActionCardsToBoard(msgId, cards);
    setMessages((prev) =>
      ChatController.markMentalMessageSavedToBoard(prev, msgId)
    );
  };

  const quickPrompts = [
    "Saya stres berat dengan tugas kuliah minggu ini dan susah tidur",
    "Merasa cemas dan takut salah jurusan sejak awal semester",
    "Kelelahan mental karena belum punya teman dekat di kampus perantauan",
    "Sering merasa overthinking dan gemetar saat harus presentasi",
    "Bagaimana teknik pernapasan box breathing saat panik menyerang?",
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Top Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200">
            <Brain size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Asisten AI Skrining Mental
              </h2>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                Pilar Mental
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Pendamping Refleksi Emosional, Pemetaan PHQ-9 & DASS-21, Trauma-Informed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onNavigateToDirectory}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Users size={14} className="text-teal-600" />
            <span>Direktori Psikolog</span>
          </button>

          <button
            type="button"
            onClick={onNavigateToRuangPulih}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-700 hover:bg-emerald-100 transition-colors"
          >
            <HeartHandshake size={14} />
            <span>Ruang Pulih</span>
          </button>

          <button
            type="button"
            onClick={handleClearHistory}
            title="Bersihkan riwayat refleksi"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Mandatory Medical Disclaimer Banner */}
      <div className="bg-amber-50/90 border-b border-amber-200/80 px-6 py-2.5 flex items-center gap-2.5 text-xs text-amber-900 shrink-0">
        <Info size={16} className="text-amber-700 shrink-0" />
        <span className="font-medium">
          <strong>Perhatian:</strong> AI ini hanya memberikan skrining awal
          non-medis dan refleksi diri, bukan diagnosis psikologis klinis. Jika
          gejala berlanjut, hubungi tenaga profesional.
        </span>
      </div>

      {/* Crisis Banner if triggered */}
      {hasCrisisAlert && (
        <div className="bg-rose-600 text-white px-6 py-3.5 space-y-2 shrink-0">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="shrink-0" />
            <h3 className="text-xs font-bold uppercase tracking-wider">
              Layanan Darurat Bantuan Kesehatan Jiwa
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-rose-50">
            Anda sangat berharga dan tidak sendirian. Jika Anda merasakan dorongan
            untuk menyakiti diri sendiri atau dalam situasi krisis darurat, segera
            hubungi orang terdekat yang Anda percayai, kunjungi IGD rumah sakit
            terdekat, atau hubungi kontak darurat di bawah ini:
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href="tel:119"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white text-rose-700 text-xs font-bold shadow-2xs hover:bg-rose-50"
            >
              <PhoneCall size={13} />
              <span>Hotline Sejiwa Kemenkes: 119 ext. 8</span>
            </a>
            <a
              href="tel:112"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-rose-700 text-white border border-rose-400 text-xs font-medium hover:bg-rose-800"
            >
              <span>Darurat Nasional: 112</span>
            </a>
          </div>
        </div>
      )}

      {/* Chat Messages Flow */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-4xl mx-auto w-full">
        {messages.map((msg) => {
          const isUser = msg.role === "user";
          const screening = msg.screeningResult;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[88%] md:max-w-[82%] rounded-2xl p-4 text-xs md:text-sm leading-relaxed ${
                  isUser
                    ? "bg-slate-900 text-white rounded-br-xs shadow-xs"
                    : "bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-xs"
                }`}
              >
                {!isUser && screening && (
                  <div className="mb-3 pb-3 border-b border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-[10px]">
                          AI
                        </span>
                        <span className="text-[11px] font-bold text-slate-800">
                          {screening.indication}
                        </span>
                      </div>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                          screening.severity_level === "krisis"
                            ? "bg-rose-100 text-rose-700 border border-rose-200"
                            : screening.severity_level === "berat"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : screening.severity_level === "sedang"
                            ? "bg-teal-100 text-teal-800 border border-teal-200"
                            : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                        }`}
                      >
                        Tingkat: {screening.severity_level}
                      </span>
                    </div>

                    {/* Scale Evaluation Badges */}
                    {screening.scale_evaluation && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-medium">
                          {screening.scale_evaluation.phq9_level}
                        </span>
                        <span className="px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200 text-slate-700 text-[10px] font-medium">
                          {screening.scale_evaluation.dass21_level}
                        </span>
                      </div>
                    )}

                    {screening.scale_evaluation?.trauma_pc_ptsd5_note && (
                      <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2 rounded-lg border border-slate-200/80">
                        {screening.scale_evaluation.trauma_pc_ptsd5_note}
                      </p>
                    )}
                  </div>
                )}

                <div className="whitespace-pre-line space-y-2">
                  {msg.content}
                </div>

                {/* Action Cards & Direct Referral to Psychologist */}
                {!isUser && screening && screening.action_cards && (
                  <div className="mt-4 pt-3.5 border-t border-slate-100 space-y-3">
                    <p className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Sparkles size={14} className="text-emerald-600" />
                      <span>
                        Kartu Rekomendasi Tindak Lanjut ({screening.action_cards.length} Langkah):
                      </span>
                    </p>

                    <div className="grid grid-cols-1 gap-2.5">
                      {screening.action_cards.map((ac, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
                              Kolom: {ac.target_column}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {ac.checklist.length} checklist
                            </span>
                          </div>
                          <p className="text-xs font-bold text-slate-900">
                            {ac.title}
                          </p>
                          <p className="text-[11px] text-slate-600 leading-relaxed">
                            {ac.description}
                          </p>
                          <ul className="text-[11px] text-slate-600 space-y-1 pt-1">
                            {ac.checklist.map((item, cIdx) => (
                              <li key={cIdx} className="flex items-start gap-1.5">
                                <span className="text-emerald-600 font-bold">•</span>
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>

                    {/* Tombol Simpan ke Ruang Pulih */}
                    <button
                      type="button"
                      disabled={msg.savedToBoard}
                      onClick={() =>
                        handleSaveToBoard(msg.id, screening.action_cards)
                      }
                      className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-semibold transition-colors ${
                        msg.savedToBoard
                          ? "bg-slate-100 text-emerald-700 border border-emerald-200 cursor-default"
                          : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
                      }`}
                    >
                      {msg.savedToBoard ? (
                        <>
                          <Check size={15} />
                          <span>Sudah Tersimpan di Papan Ruang Pulih</span>
                        </>
                      ) : (
                        <>
                          <BookmarkPlus size={15} />
                          <span>Simpan Kartu ke Papan Ruang Pulih</span>
                        </>
                      )}
                    </button>

                    {/* Pintasan Langsung Direktori Psikolog & BPJS jika terindikasi sedang/berat */}
                    {screening.show_psychologist_referral_card && (
                      <div className="p-3.5 rounded-xl bg-teal-50/90 border border-teal-200 space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <Users size={16} className="text-teal-700 shrink-0" />
                            <h4 className="text-xs font-bold text-teal-950">
                              Rekomendasi Konseling Profesional
                            </h4>
                          </div>
                          <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-teal-200/80 text-teal-900">
                            Direktori Kampus
                          </span>
                        </div>

                        <p className="text-[11px] text-teal-800 leading-relaxed">
                          Karena hasil pemetaan mengindikasikan tingkat beban emosional
                          yang memerlukan dukungan ekstra, Anda sangat disarankan
                          menjadwalkan sesi konsultasi bersama psikolog kampus.
                        </p>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={onNavigateToDirectory}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-teal-700 text-white text-xs font-semibold hover:bg-teal-800 transition-colors shadow-2xs"
                          >
                            <Users size={13} />
                            <span>Buka Direktori Psikolog</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setShowBpjsGuide((prev) => !prev)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white border border-teal-300 text-teal-800 text-xs font-medium hover:bg-teal-100/60 transition-colors"
                          >
                            <FileText size={13} />
                            <span>Panduan BPJS Kesehatan</span>
                            {showBpjsGuide ? (
                              <ChevronUp size={13} />
                            ) : (
                              <ChevronDown size={13} />
                            )}
                          </button>
                        </div>

                        {/* Collapsible BPJS Guidance */}
                        {showBpjsGuide && screening.bpjs_guidance && (
                          <div className="mt-2.5 p-3 rounded-lg bg-white border border-teal-200 text-[11px] text-slate-700 space-y-1.5">
                            <p className="font-bold text-teal-900">
                              {screening.bpjs_guidance.title}
                            </p>
                            <ol className="list-decimal list-inside space-y-1 text-slate-600">
                              {screening.bpjs_guidance.steps.map((step, sIdx) => (
                                <li key={sIdx}>{step}</li>
                              ))}
                            </ol>
                            <p className="text-[10px] text-slate-500 pt-1 italic">
                              Catatan: Konsultasi jiwa & psikoterapi di RSUD rujukan
                              ditanggung BPJS Kesehatan tanpa biaya tambahan.
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}

                <div
                  className={`mt-2 text-[10px] ${
                    isUser ? "text-slate-400 text-right" : "text-slate-400"
                  }`}
                >
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-slate-500 bg-white border border-slate-200 rounded-2xl p-3.5 max-w-xs shadow-2xs">
            <Loader2 size={16} className="animate-spin text-emerald-600 shrink-0" />
            <span>Memetakan indikasi PHQ-9 & DASS-21 secara aman...</span>
          </div>
        )}

        {sendError && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {sendError}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts Carousel */}
      <div className="bg-white border-t border-slate-200 px-6 py-2.5 max-w-4xl mx-auto w-full">
        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
          Contoh Topik Cerita Cepat
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="text-left text-[11px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700 border border-slate-200/80 hover:border-emerald-200 whitespace-nowrap transition-colors"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Message Area */}
      <div className="bg-white border-t border-slate-200 p-4 max-w-4xl mx-auto w-full">
        <form onSubmit={handleSubmit} className="flex items-end gap-2.5">
          <textarea
            rows={2}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder="Ceritakan apa yang sedang kamu rasakan seputar kuliah, adaptasi pertemanan, atau kualitas tidur..."
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs md:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="p-3 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-40 transition-colors shrink-0 shadow-sm"
            aria-label="Kirim cerita refleksi"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
