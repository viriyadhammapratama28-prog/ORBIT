"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Compass,
  Send,
  Loader2,
  RotateCcw,
  Sparkles,
  BookOpen,
  ArrowRight,
  Info,
  Layers,
  GraduationCap,
  X,
} from "lucide-react";
import { ChatMessage } from "@/models/ChatModel";
import { ChatController } from "@/controllers/chatController";
import { UserProfile } from "@/models/AuthModel";

interface MajorAIChatViewProps {
  initialMajorContext?: string | null;
  onClearMajorContext?: () => void;
  onNavigateToQuiz?: () => void;
  onNavigateToKanban?: () => void;
  currentUser?: UserProfile | null;
}

export const MajorAIChatView: React.FC<MajorAIChatViewProps> = ({
  initialMajorContext,
  onClearMajorContext,
  onNavigateToQuiz,
  onNavigateToKanban,
  currentUser,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMessages(ChatController.loadMajorHistory());
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length]);

  // When context is provided (e.g. user clicked from Kanban card), prefill question if input is empty
  useEffect(() => {
    if (initialMajorContext) {
      setInputText(
        `Saya ingin mendalami kurikulum, porsi praktikum, dan prospek karir untuk jurusan ${initialMajorContext}. Apa saja yang perlu saya persiapkan?`
      );
    }
  }, [initialMajorContext]);

  const handleSendMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || isSending) return;

    setInputText("");
    setSendError(null);
    setIsSending(true);

    try {
      const { updatedMessages } = await ChatController.sendMajorMessage(
        messages,
        clean,
        currentUser
      );
      setMessages(updatedMessages);
    } catch (err) {
      setSendError(
        err instanceof Error
          ? err.message
          : "Terjadi gangguan saat memproses konsultasi jurusan."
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
    if (confirm("Hapus seluruh riwayat percakapan Tanya Jurusan AI?")) {
      const reset = ChatController.clearMajorHistory();
      setMessages(reset);
    }
  };

  const isMahasiswa = currentUser?.educationStatus === "mahasiswa";
  const userMajor = currentUser?.studyProgram || "Teknik Informatika";

  const quickPrompts = isMahasiswa
    ? [
        `Bedah mata kuliah inti tersulit di ${userMajor} dan strategi belajarnya`,
        `Rekomendasi peminatan & topik riset skripsi untuk ${userMajor}`,
        `Keahlian wajib dan persiapan magang (internship) mahasiswa ${userMajor}`,
        `Peluang karier industri vs jalur studi lanjut S2 untuk lulusan ${userMajor}`,
        `Strategi mempertahankan IPK tinggi di ${currentUser?.semester || "semester ini"}`,
      ]
    : [
        "Bandingkan prospek Teknik Informatika vs Sistem Informasi",
        "Jurusan apa yang cocok jika aku suka analisis data dan desain visual?",
        "Bagaimana strategi memilih prodi di SNBP/SNBT agar rasional dan aman?",
        "Perbedaan mendasar kurikulum Sains Data vs Teknik Komputer",
        "Peluang karir dan jenjang profesi lulusan Psikologi di industri teknologi",
      ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Top Bar Header */}
      <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between shrink-0 shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-200">
            <Compass size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base font-bold text-slate-900">
                Tanya Jurusan AI
              </h2>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                {isMahasiswa
                  ? `Jurusan Aktif: ${userMajor} • ${currentUser?.semester || "Smt 1–2"}`
                  : "Pilar Akademik"}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              {isMahasiswa
                ? `Konsultan Akademik, Peminatan Riset & Arah Karier ${userMajor}`
                : "Konselor Akademik & Eksplorasi Kurikulum, Karir, dan Strategi SNBP/SNBT"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {onNavigateToKanban && (
            <button
              type="button"
              onClick={onNavigateToKanban}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              <Layers size={14} className="text-blue-600" />
              <span>Papan Kanban</span>
            </button>
          )}

          {onNavigateToQuiz && (
            <button
              type="button"
              onClick={onNavigateToQuiz}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-50 border border-indigo-200 text-xs font-medium text-indigo-700 hover:bg-indigo-100 transition-colors"
            >
              <Sparkles size={14} />
              <span>Tes Minat Bakat</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleClearHistory}
            title="Bersihkan riwayat konsultasi"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw size={15} />
          </button>
        </div>
      </div>

      {/* Major Context Notification Pill (If passed from Kanban card) */}
      {initialMajorContext && (
        <div className="bg-blue-50 border-b border-blue-200 px-6 py-2.5 flex items-center justify-between gap-3 text-xs text-blue-900">
          <div className="flex items-center gap-2 min-w-0">
            <BookOpen size={15} className="text-blue-600 shrink-0" />
            <span className="truncate">
              Fokus Diskusi Aktif:{" "}
              <strong className="font-semibold text-blue-950">
                {initialMajorContext}
              </strong>
            </span>
          </div>
          {onClearMajorContext && (
            <button
              type="button"
              onClick={onClearMajorContext}
              className="p-1 text-blue-500 hover:text-blue-800 rounded transition-colors"
              title="Lepaskan konteks jurusan"
            >
              <X size={14} />
            </button>
          )}
        </div>
      )}

      {/* Chat Messages Flow */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4 max-w-4xl mx-auto w-full">
        {messages.map((msg) => {
          const isUser = msg.role === "user";

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? "items-end" : "items-start"}`}
            >
              <div
                className={`max-w-[85%] md:max-w-[80%] rounded-2xl p-4 text-xs md:text-sm leading-relaxed ${
                  isUser
                    ? "bg-slate-900 text-white rounded-br-xs shadow-xs"
                    : "bg-white border border-slate-200 text-slate-800 rounded-bl-xs shadow-xs"
                }`}
              >
                {!isUser && (
                  <div className="flex items-center gap-2 mb-2 pb-2 border-b border-slate-100">
                    <span className="w-5 h-5 rounded-md bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-[10px]">
                      AI
                    </span>
                    <span className="text-[11px] font-semibold text-slate-600">
                      Konselor Tanya Jurusan ORBIT
                    </span>
                  </div>
                )}

                <div className="whitespace-pre-line space-y-2">
                  {msg.content}
                </div>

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
            <Loader2 size={16} className="animate-spin text-blue-600 shrink-0" />
            <span>Menganalisis kurikulum & prospek jurusan...</span>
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
          Pertanyaan Cepat Rekomendasi
        </p>
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="text-left text-[11px] px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200/80 hover:border-blue-200 whitespace-nowrap transition-colors"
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
            placeholder={
              isMahasiswa
                ? `Tanyakan seputar mata kuliah ${userMajor}, peminatan riset, persiapan magang, atau prospek karier...`
                : "Tanyakan perbandingan jurusan, kurikulum mata kuliah, prospek kerja, atau SNBP/SNBT..."
            }
            className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs md:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
          />
          <button
            type="submit"
            disabled={!inputText.trim() || isSending}
            className="p-3 rounded-xl bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors shrink-0 shadow-sm"
            aria-label="Kirim pertanyaan jurusan"
          >
            <Send size={16} />
          </button>
        </form>
      </div>
    </div>
  );
};
