"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  X,
  Send,
  ShieldAlert,
  PhoneCall,
  HeartHandshake,
  Compass,
  BookmarkPlus,
  Check,
  Loader2,
  Info,
} from "lucide-react";
import {
  ChatMessage,
  ChatMode,
  ScreeningActionCard,
} from "@/models/ChatModel";

interface ChatbotDrawerProps {
  isOpen: boolean;
  mode: ChatMode;
  messages: ChatMessage[];
  onClose: () => void;
  onChangeMode: (mode: ChatMode) => void;
  onSendMessage: (text: string, mode: ChatMode) => Promise<void>;
  onSaveActionCardsToBoard: (
    messageId: string,
    actionCards: ScreeningActionCard[]
  ) => void;
}

export const ChatbotDrawer: React.FC<ChatbotDrawerProps> = ({
  isOpen,
  mode,
  messages,
  onClose,
  onChangeMode,
  onSendMessage,
  onSaveActionCardsToBoard,
}) => {
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const filteredMessages = messages.filter((m) => m.mode === mode);
  const hasCrisisAlert = filteredMessages.some(
    (m) => m.screeningResult?.is_crisis === true
  );

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isOpen, filteredMessages.length]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSending) return;

    const currentText = inputText;
    setInputText("");
    setSendError(null);
    setIsSending(true);
    try {
      await onSendMessage(currentText, mode);
    } catch (err) {
      setSendError(
        err instanceof Error
          ? err.message
          : "Terjadi gangguan koneksi saat mengirim pesan."
      );
    } finally {
      setIsSending(false);
    }
  };

  const quickPrompts =
    mode === "mental"
      ? [
          "Saya stres berat dengan tugas kuliah minggu ini dan susah tidur",
          "Merasa cemas dan takut salah jurusan sejak awal semester",
          "Kelelahan mental karena belum punya teman dekat di kampus",
        ]
      : [
          "Apa perbedaan utama Teknik Informatika dan Sistem Informasi?",
          "Bagaimana tips menyiapkan portofolio untuk jurusan DKV?",
          "Jurusan apa yang cocok jika saya suka analisis data dan psikologi?",
        ];

  return (
    <div className="fixed inset-y-0 right-0 z-40 w-full sm:w-[440px] bg-white border-l border-slate-200 shadow-2xl flex flex-col">
      {/* Drawer Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/80">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Asisten Pendamping ORBIT
          </h2>
          <p className="text-[11px] text-slate-500">
            Didukung oleh Gemini 2.5 Flash
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          aria-label="Tutup panel asisten"
        >
          <X size={18} />
        </button>
      </div>

      {/* Mode Switcher */}
      <div className="px-5 py-2.5 border-b border-slate-200 bg-white grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => onChangeMode("mental")}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
            mode === "mental"
              ? "bg-teal-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <HeartHandshake size={15} />
          <span>Skrining Mental</span>
        </button>

        <button
          type="button"
          onClick={() => onChangeMode("major")}
          className={`flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
            mode === "major"
              ? "bg-indigo-600 text-white shadow-sm"
              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <Compass size={15} />
          <span>Tanya Jurusan</span>
        </button>
      </div>

      {/* Mandatory Medical Disclaimer Banner */}
      <div className="px-5 py-2.5 bg-amber-50/90 border-b border-amber-200/80 flex items-center gap-2.5">
        <Info size={15} className="text-amber-700 shrink-0" />
        <p className="text-xs font-medium text-amber-900">
          AI ini hanya memberikan skrining awal, bukan diagnosis medis.
        </p>
      </div>

      {/* Emergency Crisis Banner when is_crisis === true */}
      {hasCrisisAlert && (
        <div className="px-5 py-3.5 bg-rose-600 text-white space-y-2">
          <div className="flex items-center gap-2">
            <ShieldAlert size={18} className="shrink-0" />
            <h3 className="text-xs font-semibold uppercase tracking-wider">
              Banner Bantuan Darurat Kesehatan Jiwa
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-rose-50">
            Anda tidak sendirian. Jika Anda merasa ingin menyakiti diri sendiri atau berada dalam situasi krisis darurat, segera hubungi orang terdekat yang Anda percaya, kunjungi IGD rumah sakit terdekat, atau hubungi layanan darurat berikut:
          </p>
          <div className="pt-1 flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-white text-rose-700 text-xs font-semibold">
              <PhoneCall size={13} />
              <span>Hotline Kemenkes Sejiwa: 119 ext 8</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-rose-700 text-white text-xs font-medium border border-rose-400">
              <span>Panggilan Darurat Nasional: 112</span>
            </span>
          </div>
        </div>
      )}

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/50">
        {filteredMessages.map((msg) => {
          const isUser = msg.role === "user";
          const screening = msg.screeningResult;

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${
                isUser ? "items-end" : "items-start"
              }`}
            >
              <div
                className={`max-w-[90%] rounded-xl p-3.5 text-xs leading-relaxed ${
                  isUser
                    ? "bg-slate-900 text-white"
                    : "bg-white border border-slate-200 text-slate-800 shadow-sm"
                }`}
              >
                {/* Screening Metadata Pill */}
                {!isUser && screening && (
                  <div className="mb-2.5 pb-2.5 border-b border-slate-100 flex flex-wrap gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-teal-50 text-teal-800 border border-teal-200 text-[11px] font-semibold">
                      {screening.indication}
                    </span>
                    <span className="px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-800 border border-indigo-200 text-[11px] font-medium">
                      Saran: {screening.recommended_specialist}
                    </span>
                  </div>
                )}

                <p className="whitespace-pre-line">{msg.content}</p>

                {/* Preview Action Cards & Save to Board Ruang Pulih Button */}
                {!isUser &&
                  screening &&
                  screening.action_cards &&
                  screening.action_cards.length > 0 && (
                    <div className="mt-3.5 pt-3 border-t border-slate-100 space-y-2.5">
                      <p className="text-[11px] font-semibold text-slate-500">
                        Rekomendasi Kartu Tindak Lanjut ({screening.action_cards.length} Kartu):
                      </p>

                      <div className="space-y-2">
                        {screening.action_cards.map((ac, idx) => (
                          <div
                            key={idx}
                            className="p-2.5 rounded-lg bg-slate-50 border border-slate-200/90 space-y-1"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                                Kolom: {ac.target_column}
                              </span>
                              <span className="text-[10px] text-slate-400">
                                {ac.checklist.length} langkah
                              </span>
                            </div>
                            <p className="text-xs font-semibold text-slate-900">
                              {ac.title}
                            </p>
                            <p className="text-[11px] text-slate-600 line-clamp-2">
                              {ac.description}
                            </p>
                          </div>
                        ))}
                      </div>

                      <button
                        type="button"
                        disabled={msg.savedToBoard}
                        onClick={() =>
                          onSaveActionCardsToBoard(
                            msg.id,
                            screening.action_cards
                          )
                        }
                        className={`w-full mt-2 flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg text-xs font-medium transition-colors ${
                          msg.savedToBoard
                            ? "bg-slate-100 text-teal-700 border border-teal-200 cursor-default"
                            : "bg-teal-600 text-white hover:bg-teal-700 shadow-sm"
                        }`}
                      >
                        {msg.savedToBoard ? (
                          <>
                            <Check size={14} />
                            <span>Tersimpan di Board Ruang Pulih</span>
                          </>
                        ) : (
                          <>
                            <BookmarkPlus size={14} />
                            <span>Simpan ke Board Ruang Pulih</span>
                          </>
                        )}
                      </button>
                    </div>
                  )}
              </div>
            </div>
          );
        })}

        {isSending && (
          <div className="flex items-center gap-2 text-xs text-slate-500 p-2">
            <Loader2 size={15} className="animate-spin text-indigo-600" />
            <span>Asisten sedang menyusun analisis...</span>
          </div>
        )}

        {sendError && (
          <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
            {sendError}
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Prompts */}
      <div className="px-5 py-2.5 border-t border-slate-200 bg-white space-y-1.5">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Contoh Topik Cepat
        </p>
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((prompt, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setInputText(prompt)}
              className="text-left text-[11px] px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors line-clamp-1"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <form
        onSubmit={handleSubmit}
        className="p-4 border-t border-slate-200 bg-white flex items-end gap-2"
      >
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
            mode === "mental"
              ? "Ceritakan keluhan, kecemasan, atau beban kuliahmu..."
              : "Tanyakan seputar jurusan, mata kuliah, atau karir..."
          }
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 resize-none"
        />
        <button
          type="submit"
          disabled={!inputText.trim() || isSending}
          className="p-2.5 rounded-xl bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 transition-colors shrink-0"
          aria-label="Kirim pesan"
        >
          <Send size={16} />
        </button>
      </form>
    </div>
  );
};
