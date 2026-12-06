"use client";

import React, { useState, useEffect } from "react";
import {
  Compass,
  HeartHandshake,
  Sparkles,
  Users,
  MessageSquareText,
  CreditCard,
  GraduationCap,
  ArrowRight,
  Brain,
  Award,
  Menu,
} from "lucide-react";
import { UserProfile } from "@/models/AuthModel";
import { CardItem } from "@/models/CardModel";
import { ActiveNavView } from "@/views/Sidebar";
import { FlashcardModel } from "@/models/FlashcardModel";
import { LearningMethodModel } from "@/models/LearningMethodModel";
import { TeamRoomModel } from "@/models/TeamRoomModel";
import {
  DailyRecordsMap,
  DailyRecordModel,
} from "@/models/DailyRecordModel";
import { DailyRecordController } from "@/controllers/dailyRecordController";
import { DailyJournalSection } from "@/views/DailyJournalSection";
import { MonthlyCalendar } from "@/views/MonthlyCalendar";

interface HomeViewProps {
  currentUser: UserProfile;
  cards: CardItem[];
  onNavigate: (view: ActiveNavView) => void;
  onOpenQuizModal: () => void;
  onOpenMobileMenu?: () => void;
  resetKey?: number;
}

export const HomeView: React.FC<HomeViewProps> = ({
  currentUser,
  cards,
  onNavigate,
  onOpenQuizModal,
  onOpenMobileMenu,
  resetKey = 0,
}) => {
  const majorCards = cards.filter((c) => c.boardId === "major");
  const mentalCards = cards.filter((c) => c.boardId === "mental");

  const majorResCount = majorCards.filter(
    (c) => c.columnId === "col-major-res"
  ).length;
  const majorMainCount = majorCards.filter(
    (c) => c.columnId === "col-major-main"
  ).length;

  const mentalSelfCount = mentalCards.filter(
    (c) => c.columnId === "col-mental-self"
  ).length;
  const mentalRefCount = mentalCards.filter(
    (c) => c.columnId === "col-mental-ref"
  ).length;

  const flashcardProgress = FlashcardModel.getProgress();
  const totalFlashcards = FlashcardModel.getAllCards().length;
  const learningResult = LearningMethodModel.getSavedResult();
  const [teamProjectsCount, setTeamProjectsCount] = useState<number>(0);

  const riasecRecommendedCard = majorCards.find(
    (c) => c.matchPercentage !== undefined
  );

  // Daily Check-in & Journal State
  const [records, setRecords] = useState<DailyRecordsMap>({});
  const [selectedDate, setSelectedDate] = useState<string>(
    DailyRecordModel.formatDateKey(new Date())
  );
  const [isValidating, setIsValidating] = useState<boolean>(false);

  useEffect(() => {
    let cancelled = false;
    const loadHomeData = async () => {
      const [loadedRecords, loadedProjects] = await Promise.all([
        DailyRecordController.loadRecords(),
        TeamRoomModel.getAllProjects(),
      ]);
      if (!cancelled) {
        setRecords(loadedRecords);
        setTeamProjectsCount(loadedProjects.length);
      }
    };
    void loadHomeData();
    return () => {
      cancelled = true;
    };
  }, [resetKey]);

  const handleSaveCheckin = async (
    dateStr: string,
    moodId: string,
    moodNote?: string
  ) => {
    const updated = await DailyRecordController.saveCheckin(
      dateStr,
      moodId,
      moodNote
    );
    setRecords((prev) => ({ ...prev, [dateStr]: updated }));
  };

  const handleSaveJournal = async (dateStr: string, text: string) => {
    const updated = await DailyRecordController.saveJournal(dateStr, text);
    setRecords((prev) => ({ ...prev, [dateStr]: updated }));
  };

  const handleRequestValidation = async (
    dateStr: string,
    journalText?: string,
    moodId?: string,
    moodNote?: string
  ) => {
    const currentRec = records[dateStr];
    const text = journalText || currentRec?.journalText || "";
    if (!text.trim()) return;

    setIsValidating(true);
    try {
      const updated = await DailyRecordController.requestValidation(
        dateStr,
        text,
        moodId || currentRec?.moodLabel,
        moodNote || currentRec?.moodNote,
        currentUser
      );
      setRecords((prev) => ({ ...prev, [dateStr]: updated }));
    } finally {
      setIsValidating(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8 space-y-8 max-w-7xl mx-auto w-full">
      {/* Mobile Hamburger Button: HANYA tampil di layar kecil (mobile), hidden di desktop */}
      <div className="md:hidden flex items-center justify-between pb-1 -mt-1">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-xs font-semibold shadow-2xs hover:bg-slate-50 transition-colors"
          aria-label="Buka menu navigasi"
        >
          <Menu size={18} />
          <span>Menu Navigasi</span>
        </button>
        <span className="text-xs font-bold text-slate-400 tracking-wider">
          ORBIT
        </span>
      </div>

      {/* Header Sambutan Ringkas & Proporsional */}
      <div className="bg-white rounded-2xl border border-slate-200/80 py-4 px-5 sm:py-5 sm:px-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-0.5">
          <h1 className="text-lg sm:text-xl font-semibold text-slate-900 tracking-tight">
            Selamat Datang di ORBIT, {currentUser.name.split(" ")[0]}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            {currentUser.educationStatus === "mahasiswa"
              ? `Ruang terpadu akademik ${currentUser.studyProgram || "program studi"}, teknik belajar, dan pendampingan kesejahteraan mental mahasiswa.`
              : "Ruang terpadu eksplorasi jurusan, teknik belajar, dan pendampingan kesejahteraan mental mahasiswa baru."}
          </p>
        </div>
      </div>

      {/* ================= AREA CHECK-IN & JURNAL BERDAMPINGAN DENGAN KALENDER REKAP (2 KOLOM DESKTOP) ================= */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-800">
            Check-in harian & jurnal refleksi
          </h2>
          <span className="text-xs text-slate-500 hidden sm:inline">
            Tersimpan otomatis di perambanmu
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Check-in Suasana Hati & Formulir Jurnal (7 Kolom Desktop) */}
          <div className="lg:col-span-7 space-y-6">
            <DailyJournalSection
              records={records}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onSaveCheckin={handleSaveCheckin}
              onSaveJournal={handleSaveJournal}
              onRequestValidation={handleRequestValidation}
              isValidating={isValidating}
              onNavigate={onNavigate}
            />
          </div>

          {/* Kolom Kanan: Kalender Interaktif & Panel Rekap Tanggal (5 Kolom Desktop) */}
          <div className="lg:col-span-5 space-y-6">
            <MonthlyCalendar
              records={records}
              selectedDate={selectedDate}
              onSelectDate={setSelectedDate}
              onRequestValidation={(d) => handleRequestValidation(d)}
              isValidating={isValidating}
              onNavigate={onNavigate}
            />
          </div>
        </div>
      </div>

      {/* DUA KARTU PINTU MASUK UTAMA (AKADEMIK & MENTAL) */}
      <div className="space-y-3 pt-2">
        <h2 className="text-sm font-semibold text-slate-800">
          Dua pilar pintu masuk utama
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* KARTU 1: PILAR AKADEMIK */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center border border-blue-100 shadow-2xs">
                  <Compass size={24} />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  Folder Pilar #1
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                  Pilar Akademik & Eksplorasi Jurusan
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Riset program studi, asesmen minat bakat RIASEC, konsultasi
                  kurikulum dengan AI, serta kuasai teknik belajar mahasiswa
                  melalui Flashcard dan Kuis Gaya Belajar.
                </p>
              </div>

              {/* Sub-features list */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate("major-kanban")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-left border border-slate-200/80 transition-colors flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-blue-700"
                >
                  <Compass size={15} className="text-blue-600 shrink-0" />
                  <span className="truncate">
                    Eksplorasi Jurusan ({majorCards.length})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("major-quiz")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-left border border-slate-200/80 transition-colors flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-blue-700"
                >
                  <Sparkles size={15} className="text-indigo-600 shrink-0" />
                  <span className="truncate">Tes Minat Bakat RIASEC</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("major-ai")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-left border border-slate-200/80 transition-colors flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-blue-700"
                >
                  <MessageSquareText
                    size={15}
                    className="text-blue-600 shrink-0"
                  />
                  <span className="truncate">Tanya Jurusan AI</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("flashcard")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-left border border-slate-200/80 transition-colors flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-blue-700"
                >
                  <CreditCard size={15} className="text-amber-500 shrink-0" />
                  <span className="truncate">
                    Flashcard 3D ({flashcardProgress.masteredIds.length}/
                    {totalFlashcards})
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("learning-methods")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-left border border-slate-200/80 transition-colors flex items-center gap-2 text-xs font-medium text-slate-700 hover:text-blue-700 sm:col-span-2"
                >
                  <GraduationCap
                    size={15}
                    className="text-emerald-600 shrink-0"
                  />
                  <span className="truncate">
                    Metode Belajar:{" "}
                    {learningResult ? (
                      <span className="text-emerald-700 font-semibold uppercase">
                        {learningResult.primaryStyle}
                      </span>
                    ) : (
                      "Kuis Diagnostik Mandiri"
                    )}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("team-room")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-blue-50 text-left border border-slate-200/80 transition-colors flex items-center justify-between text-xs font-medium text-slate-700 hover:text-blue-700 sm:col-span-2"
                >
                  <div className="flex items-center gap-2 truncate">
                    <Users size={15} className="text-blue-600 shrink-0" />
                    <span className="truncate">Ruang Tim (Kolaborasi Proyek)</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 font-semibold shrink-0">
                    {teamProjectsCount} Proyek Aktif
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onNavigate("major-kanban")}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shadow-sm"
              >
                <span>Buka Papan Eksplorasi Jurusan</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

          {/* KARTU 2: PILAR MENTAL */}
          <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-100 shadow-2xs">
                  <HeartHandshake size={24} />
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  Folder Pilar #2
                </span>
              </div>

              <div>
                <h3 className="text-lg font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">
                  Pilar Mental & Ruang Pulih
                </h3>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Skrining awal kondisi emosional berbasis skala resmi PHQ-9 &
                  DASS-21, jadwalkan konseling profesional, serta rawat
                  ketenangan diri melalui papan Ruang Pulih.
                </p>
              </div>

              {/* Sub-features list */}
              <div className="grid grid-cols-1 gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate("mental-ai")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-left border border-slate-200/80 transition-colors flex items-center justify-between text-xs font-medium text-slate-700 hover:text-emerald-700"
                >
                  <div className="flex items-center gap-2">
                    <Brain size={15} className="text-emerald-600 shrink-0" />
                    <span>Asisten AI Skrining Mental (PHQ-9 & DASS-21)</span>
                  </div>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    Aman
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("psychologist-directory")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-left border border-slate-200/80 transition-colors flex items-center justify-between text-xs font-medium text-slate-700 hover:text-emerald-700"
                >
                  <div className="flex items-center gap-2">
                    <Users size={15} className="text-teal-600 shrink-0" />
                    <span>Direktori Psikolog & Konselor Kampus</span>
                  </div>
                  <span className="text-[10px] text-slate-400">6 Spesialis</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate("ruang-pulih")}
                  className="p-2.5 rounded-xl bg-slate-50 hover:bg-emerald-50 text-left border border-slate-200/80 transition-colors flex items-center justify-between text-xs font-medium text-slate-700 hover:text-emerald-700"
                >
                  <div className="flex items-center gap-2">
                    <HeartHandshake
                      size={15}
                      className="text-emerald-600 shrink-0"
                    />
                    <span>Papan Ruang Pulih & Regulasi Mandiri</span>
                  </div>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold">
                    {mentalCards.length} Kartu Aktif
                  </span>
                </button>
              </div>
            </div>

            <div className="pt-6">
              <button
                type="button"
                onClick={() => onNavigate("mental-ai")}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <span>Mulai Skrining Refleksi Mental</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* RINGKASAN PROGRES USER */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-800">
          Ringkasan progres & aktivitasmu
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Metric 1: Riset Jurusan */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Riset Jurusan
              </span>
              <Compass size={16} className="text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {majorCards.length}{" "}
              <span className="text-xs font-normal text-slate-500">
                Program
              </span>
            </p>
            <div className="text-[11px] text-slate-600 flex items-center gap-2 pt-1">
              <span className="text-blue-600 font-medium">
                {majorMainCount} Pilihan Utama
              </span>
              <span>•</span>
              <span className="text-slate-500">{majorResCount} Diriset</span>
            </div>
          </div>

          {/* Metric 2: Ruang Pulih */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Langkah Pulih
              </span>
              <HeartHandshake size={16} className="text-emerald-600" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {mentalCards.length}{" "}
              <span className="text-xs font-normal text-slate-500">Kartu</span>
            </p>
            <div className="text-[11px] text-slate-600 flex items-center gap-2 pt-1">
              <span className="text-emerald-600 font-medium">
                {mentalSelfCount} Mandiri
              </span>
              <span>•</span>
              <span className="text-teal-600 font-medium">
                {mentalRefCount} Rujukan
              </span>
            </div>
          </div>

          {/* Metric 3: Flashcard Dikuasai */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Flashcard Belajar
              </span>
              <CreditCard size={16} className="text-amber-500" />
            </div>
            <p className="text-2xl font-bold text-slate-900">
              {flashcardProgress.masteredIds.length} / {totalFlashcards}{" "}
              <span className="text-xs font-normal text-slate-500">Kartu</span>
            </p>
            <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
              <div
                className="h-full bg-amber-500 transition-all"
                style={{
                  width: `${
                    totalFlashcards > 0
                      ? (flashcardProgress.masteredIds.length /
                          totalFlashcards) *
                        100
                      : 0
                  }%`,
                }}
              />
            </div>
          </div>

          {/* Metric 4: Gaya Belajar */}
          <div className="bg-white rounded-xl border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-500">
                Gaya Belajar
              </span>
              <GraduationCap size={16} className="text-emerald-600" />
            </div>
            {learningResult ? (
              <>
                <p className="text-lg font-bold text-slate-900 uppercase">
                  {learningResult.primaryStyle}
                </p>
                <p className="text-[11px] text-emerald-700 font-medium">
                  Sekunder: {learningResult.secondaryStyle}
                </p>
              </>
            ) : (
              <>
                <p className="text-xs text-slate-500">Belum diuji</p>
                <button
                  type="button"
                  onClick={() => onNavigate("learning-methods")}
                  className="text-xs font-semibold text-blue-600 hover:text-blue-800"
                >
                  Mulai Kuis Diagnostik &rarr;
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* BANNER REKOMENDASI TERBARU RIASEC (JIKA ADA) */}
      {riasecRecommendedCard && (
        <div className="p-5 rounded-2xl bg-indigo-50/70 border border-indigo-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
              <Award size={20} />
            </div>
            <div>
              <p className="text-xs font-semibold text-indigo-700">
                Rekomendasi teratas minat bakat
              </p>
              <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                {riasecRecommendedCard.title} — Kecocokan{" "}
                {riasecRecommendedCard.matchPercentage}%
              </h4>
              <p className="text-xs text-slate-600 line-clamp-1 mt-0.5">
                {riasecRecommendedCard.description}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate("major-kanban")}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors shadow-2xs"
            >
              Lihat di Kanban
            </button>
            <button
              type="button"
              onClick={onOpenQuizModal}
              className="px-3.5 py-2 rounded-xl bg-white text-slate-700 border border-slate-200 text-xs font-medium hover:bg-slate-50 transition-colors"
            >
              Ulangi Tes
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
