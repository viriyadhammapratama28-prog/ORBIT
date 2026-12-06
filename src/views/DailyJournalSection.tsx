"use client";

import React, { useState, useEffect } from "react";
import {
  Smile,
  BookOpen,
  Sparkles,
  Lock,
  Save,
  Clock,
  Brain,
  Users,
  CheckCircle2,
  Calendar,
  RotateCcw,
} from "lucide-react";
import {
  DailyRecord,
  DailyRecordsMap,
  DailyRecordModel,
  MOOD_OPTIONS,
} from "@/models/DailyRecordModel";
import { ActiveNavView } from "@/views/Sidebar";

interface DailyJournalSectionProps {
  records: DailyRecordsMap;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  onSaveCheckin: (
    dateStr: string,
    moodId: string,
    moodNote?: string
  ) => void | Promise<void>;
  onSaveJournal: (dateStr: string, journalText: string) => void | Promise<void>;
  onRequestValidation: (
    dateStr: string,
    journalText?: string,
    moodId?: string,
    moodNote?: string
  ) => Promise<void>;
  isValidating: boolean;
  onNavigate: (view: ActiveNavView) => void;
}

export const DailyJournalSection: React.FC<DailyJournalSectionProps> = ({
  records,
  selectedDate,
  onSelectDate,
  onSaveCheckin,
  onSaveJournal,
  onRequestValidation,
  isValidating,
  onNavigate,
}) => {
  const todayStr = DailyRecordModel.formatDateKey(new Date());
  const isSelectedDateToday = selectedDate === todayStr;

  const currentRecord: DailyRecord = records[selectedDate] || {
    date: selectedDate,
  };

  // Form states bound to current date
  const [selectedMoodId, setSelectedMoodId] = useState<string | null>(
    currentRecord.moodId || null
  );
  const [moodNote, setMoodNote] = useState<string>(currentRecord.moodNote || "");
  const [journalText, setJournalText] = useState<string>(
    currentRecord.journalText || ""
  );

  const [checkinSavedToast, setCheckinSavedToast] = useState<string | null>(
    null
  );
  const [journalSavedToast, setJournalSavedToast] = useState<string | null>(
    null
  );

  // Sync internal state when selected date or record changes
  useEffect(() => {
    const rec = records[selectedDate];
    setSelectedMoodId(rec?.moodId || null);
    setMoodNote(rec?.moodNote || "");
    setJournalText(rec?.journalText || "");
  }, [selectedDate, records]);

  // Handle Mood selection and auto save or manual save
  const handleSelectMood = (moodId: string) => {
    setSelectedMoodId(moodId);
    onSaveCheckin(selectedDate, moodId, moodNote);
    const opt = MOOD_OPTIONS.find((m) => m.id === moodId);
    setCheckinSavedToast(`Check-in suasana hati "${opt?.label}" tersimpan.`);
    setTimeout(() => setCheckinSavedToast(null), 3000);
  };

  const handleSaveCheckinManual = () => {
    if (!selectedMoodId) return;
    onSaveCheckin(selectedDate, selectedMoodId, moodNote);
    const opt = MOOD_OPTIONS.find((m) => m.id === selectedMoodId);
    setCheckinSavedToast(`Check-in suasana hati "${opt?.label}" tersimpan.`);
    setTimeout(() => setCheckinSavedToast(null), 3000);
  };

  // Save as private note (Simpan Saja)
  const handleSaveOnly = () => {
    if (!journalText.trim()) return;
    onSaveJournal(selectedDate, journalText);
    setJournalSavedToast("Jurnal berhasil disimpan sebagai catatan pribadi.");
    setTimeout(() => setJournalSavedToast(null), 3500);
  };

  // Save & Request AI Validation (Simpan & Minta Validasi AI)
  const handleSaveAndValidate = async () => {
    if (!journalText.trim()) return;
    // Save first then validate
    await onSaveJournal(selectedDate, journalText);
    await onRequestValidation(
      selectedDate,
      journalText,
      selectedMoodId || undefined,
      moodNote || undefined
    );
  };

  return (
    <div className="space-y-6">
      {/* Banner Notifikasi jika memilih tanggal di luar hari ini */}
      {!isSelectedDateToday && (
        <div className="p-3.5 rounded-2xl bg-indigo-50/80 border border-indigo-200/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Calendar size={16} className="text-indigo-600 shrink-0" />
            <p className="text-xs text-indigo-950 font-medium truncate">
              Menampilkan arsip tanggal:{" "}
              <strong className="font-bold">
                {DailyRecordModel.formatIndonesianDate(selectedDate)}
              </strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => onSelectDate(todayStr)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shrink-0 shadow-2xs transition-colors"
          >
            <RotateCcw size={12} />
            <span>Kembali ke Hari Ini</span>
          </button>
        </div>
      )}

      {/* ================= KARTU 1: CHECK-IN SUASANA HATI ================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-2xs">
              <Smile size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Check-in Suasana Hati
              </h3>
              <p className="text-xs text-slate-500">
                {isSelectedDateToday
                  ? "Bagaimana kondisimu hari ini?"
                  : `Kondisi pada ${DailyRecordModel.formatIndonesianDate(
                      selectedDate
                    )}`}
              </p>
            </div>
          </div>

          {checkinSavedToast && (
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg animate-fade-in flex items-center gap-1 self-start sm:self-auto">
              <CheckCircle2 size={13} />
              <span>{checkinSavedToast}</span>
            </span>
          )}
        </div>

        {/* Pilihan Mood */}
        <div className="space-y-2">
          <label className="text-xs font-medium text-slate-600">
            Tingkat suasana hati (pilih satu):
          </label>
          <div className="flex flex-wrap gap-2">
            {MOOD_OPTIONS.map((mood) => {
              const isSelected = selectedMoodId === mood.id;

              return (
                <button
                  key={mood.id}
                  type="button"
                  onClick={() => handleSelectMood(mood.id)}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                    isSelected
                      ? mood.selectedBg + " shadow-2xs"
                      : "bg-white hover:bg-slate-50 text-slate-700 border-slate-200"
                  }`}
                >
                  <span
                    className={`w-2.5 h-2.5 rounded-full shrink-0 ${mood.dotColor}`}
                  />
                  <span>{mood.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Catatan Singkat Kondisi */}
        <div className="space-y-1.5 pt-1">
          <label className="text-xs font-medium text-slate-600">
            Catatan singkat kondisi (opsional):
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={moodNote}
              onChange={(e) => setMoodNote(e.target.value)}
              placeholder="Contoh: Sedikit lelah sehabis praktikum, tapi berusaha tetap tenang..."
              className="flex-1 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
            <button
              type="button"
              onClick={handleSaveCheckinManual}
              disabled={!selectedMoodId}
              className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium disabled:opacity-40 transition-colors shrink-0 shadow-2xs"
            >
              Simpan
            </button>
          </div>
        </div>
      </div>

      {/* ================= KARTU 2: FORMULIR JURNAL HARIAN ================= */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center border border-amber-100 shadow-2xs">
              <BookOpen size={20} />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Jurnal Refleksi Harian
              </h3>
              <p className="text-xs text-slate-500">
                Ruang aman untuk mencurahkan pikiran, emosi, atau apa pun yang
                kamu alami.
              </p>
            </div>
          </div>

          {journalSavedToast && (
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg animate-fade-in flex items-center gap-1 self-start sm:self-auto">
              <CheckCircle2 size={13} />
              <span>{journalSavedToast}</span>
            </span>
          )}
        </div>

        {/* Textarea Jurnal */}
        <div className="space-y-1.5">
          <textarea
            value={journalText}
            onChange={(e) => setJournalText(e.target.value)}
            rows={5}
            placeholder="Tulis bebas apa yang sedang kamu rasakan, pikirkan, atau alami... Misalnya: Hari ini merasa agak cemas sebelum kelas dimulai karena materi minggu lalu belum sempat diulang..."
            className="w-full p-4 rounded-xl bg-slate-50/70 border border-slate-200 text-xs md:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all leading-relaxed"
          />
        </div>

        {/* Dua Tombol Aksi: Simpan Saja vs Simpan & Minta Validasi AI */}
        <div className="flex flex-col sm:flex-row items-center justify-end gap-2.5 pt-1">
          {/* Opsi 1: Simpan Saja (Catatan Pribadi) */}
          <button
            type="button"
            onClick={handleSaveOnly}
            disabled={!journalText.trim() || isValidating}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-medium shadow-2xs transition-all disabled:opacity-40"
          >
            <Lock size={14} className="text-slate-500" />
            <span>Simpan Saja (Catatan Pribadi)</span>
          </button>

          {/* Opsi 2: Simpan & Minta Validasi AI */}
          <button
            type="button"
            onClick={handleSaveAndValidate}
            disabled={!journalText.trim() || isValidating}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-2xs transition-all disabled:opacity-40"
          >
            <Sparkles size={14} />
            <span>
              {isValidating
                ? "Menyiapkan Validasi Empatis AI..."
                : "Simpan & Minta Validasi AI"}
            </span>
          </button>
        </div>

        {/* KARTU PENAWARAN HALUS JIKA HANYA DISIMPAN TANPA VALIDASI AI */}
        {currentRecord.journalText && !currentRecord.aiValidation && (
          <div className="p-4 rounded-xl bg-indigo-50/70 border border-indigo-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mt-3">
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Sparkles size={16} />
              </div>
              <div>
                <p className="text-xs font-bold text-indigo-950">
                  Dukungan Validasi AI
                </p>
                <p className="text-xs text-indigo-800">
                  Ingin mendapatkan validasi dan sudut pandang menenangkan dari
                  AI untuk tulisan ini?
                </p>
              </div>
            </div>

            <button
              type="button"
              disabled={isValidating}
              onClick={() =>
                onRequestValidation(
                  selectedDate,
                  currentRecord.journalText,
                  selectedMoodId || undefined,
                  moodNote || undefined
                )
              }
              className="w-full sm:w-auto px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shrink-0 shadow-2xs transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <Sparkles size={13} />
              <span>
                {isValidating
                  ? "Menyiapkan Respons..."
                  : "Minta Validasi AI"}
              </span>
            </button>
          </div>
        )}

        {/* HASIL VALIDASI AI TERPAMPANG DI BAWAH JURNAL JIKA SUDAH ADA */}
        {currentRecord.aiValidation && (
          <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50/90 via-purple-50/40 to-slate-50 border border-indigo-200 space-y-3 mt-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-2xs">
                  <Sparkles size={14} />
                </span>
                <span className="text-xs font-bold text-indigo-900">
                  Validasi Emosional AI ORBIT
                </span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                <Clock size={11} />
                {currentRecord.aiValidation.validatedAt}
              </span>
            </div>

            <p className="text-xs md:text-sm text-slate-800 leading-relaxed">
              {currentRecord.aiValidation.response}
            </p>

            {currentRecord.aiValidation.shortAffirmation && (
              <div className="p-2.5 rounded-xl bg-white/80 border border-indigo-100 text-xs font-medium text-indigo-900 italic">
                &ldquo;{currentRecord.aiValidation.shortAffirmation}&rdquo;
              </div>
            )}

            {/* Jika tulisan mengindikasikan tekanan berat / kelelahan tinggi */}
            {currentRecord.aiValidation.hasHeavyDistress && (
              <div className="p-4 rounded-xl bg-amber-50/90 border border-amber-200 space-y-2 mt-2">
                <div className="flex items-center gap-2 text-amber-900 font-bold text-xs">
                  <Brain size={14} className="text-amber-700" />
                  <span>Dukungan Tambahan untuk Kesejahteraanmu</span>
                </div>
                <p className="text-xs text-amber-800 leading-relaxed">
                  Tulisanmu menunjukkan kelelahan atau tekanan emosional yang
                  cukup mendalam. Mengambil jeda dan bercerita kepada pihak yang
                  tepat adalah langkah bijak:
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onNavigate("mental-ai")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-colors"
                  >
                    <Brain size={13} />
                    <span>Asisten AI Skrining Mental (PHQ-9)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate("psychologist-directory")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold shadow-2xs transition-colors"
                  >
                    <Users size={13} />
                    <span>Direktori Psikolog Kampus</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
