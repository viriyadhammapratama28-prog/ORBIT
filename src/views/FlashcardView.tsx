"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  CreditCard,
  RotateCw,
  CheckCircle2,
  XCircle,
  Shuffle,
  ChevronLeft,
  ChevronRight,
  Search,
  Sparkles,
  BookOpen,
  LayoutGrid,
  Maximize2,
  Lightbulb,
  Award,
} from "lucide-react";
import {
  FlashcardCategory,
  FlashcardItem,
  FlashcardModel,
  FlashcardProgress,
  FLASHCARD_CATEGORIES,
} from "@/models/FlashcardModel";

export const FlashcardView: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<
    FlashcardCategory | "all"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [viewMode, setViewMode] = useState<"card" | "grid">("card");
  const [progress, setProgress] = useState<FlashcardProgress>({
    masteredIds: [],
    reviewNeededIds: [],
  });

  useEffect(() => {
    setProgress(FlashcardModel.getProgress());
  }, []);

  const allCards = useMemo(() => FlashcardModel.getAllCards(), []);

  const filteredCards = useMemo(() => {
    return allCards.filter((card) => {
      const matchCat =
        selectedCategory === "all" || card.category === selectedCategory;
      const matchSearch =
        searchQuery.trim() === "" ||
        card.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.frontSummary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.backDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
        card.tag.toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [allCards, selectedCategory, searchQuery]);

  // Reset index when filter changes
  useEffect(() => {
    setCurrentIndex(0);
    setIsFlipped(false);
  }, [selectedCategory, searchQuery]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (viewMode !== "card") return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)
        return;

      if (e.code === "Space") {
        e.preventDefault();
        setIsFlipped((prev) => !prev);
      } else if (e.code === "ArrowRight") {
        handleNext();
      } else if (e.code === "ArrowLeft") {
        handlePrev();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [viewMode, currentIndex, filteredCards.length]);

  const currentCard: FlashcardItem | undefined = filteredCards[currentIndex];

  const handleNext = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    setCurrentIndex(
      (prev) => (prev - 1 + filteredCards.length) % filteredCards.length
    );
  };

  const handleShuffle = () => {
    if (filteredCards.length <= 1) return;
    setIsFlipped(false);
    let nextIdx = currentIndex;
    while (nextIdx === currentIndex) {
      nextIdx = Math.floor(Math.random() * filteredCards.length);
    }
    setCurrentIndex(nextIdx);
  };

  const handleMarkMastered = (cardId: string) => {
    const updated = FlashcardModel.markMastered(cardId);
    setProgress(updated);
    handleNext();
  };

  const handleMarkReview = (cardId: string) => {
    const updated = FlashcardModel.markReviewNeeded(cardId);
    setProgress(updated);
    handleNext();
  };

  const handleResetProgress = () => {
    if (confirm("Reset seluruh status penguasaan kartu ke awal?")) {
      const reset = FlashcardModel.resetProgress();
      setProgress(reset);
    }
  };

  const masteredCount = progress.masteredIds.length;
  const totalCount = allCards.length;
  const masteryPercent =
    totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-6xl mx-auto w-full">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500 text-white flex items-center justify-center">
              <CreditCard size={18} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Flashcard Belajar Mahasiswa
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kartu 3D interaktif: Tips Teknis Belajar, Aturan Slide Presentasi,
            Penulisan Dokumen, dan Prompt AI Efektif
          </p>
        </div>

        {/* Global Progress Bar Pill */}
        <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-2xs flex items-center gap-4 shrink-0">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold gap-3">
              <span className="text-slate-600">Progres Dikuasai:</span>
              <span className="text-amber-600">
                {masteredCount} / {totalCount} ({masteryPercent}%)
              </span>
            </div>
            <div className="w-40 h-2 bg-slate-100 rounded-full overflow-hidden mt-1.5">
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{ width: `${masteryPercent}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetProgress}
            className="text-[10px] text-slate-400 hover:text-slate-700 underline"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {FLASHCARD_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                selectedCategory === cat.id
                  ? "bg-slate-900 text-white shadow-2xs"
                  : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Search & View Switcher */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 md:w-56">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari konsep / aturan..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl border border-slate-200 text-xs bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500"
            />
          </div>

          <div className="flex items-center border border-slate-200 rounded-xl bg-white p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("card")}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === "card"
                  ? "bg-amber-500 text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Mode Kartu 3D"
            >
              <Maximize2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === "grid"
                  ? "bg-amber-500 text-white"
                  : "text-slate-500 hover:text-slate-900"
              }`}
              title="Mode Kisi Semua Kartu"
            >
              <LayoutGrid size={15} />
            </button>
          </div>
        </div>
      </div>

      {filteredCards.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
          <p className="text-sm font-semibold text-slate-800">
            Tidak ada flashcard yang cocok dengan kriteria pencarian.
          </p>
          <p className="text-xs text-slate-500">
            Coba pilih kategori lain atau reset kata kunci pencarian.
          </p>
        </div>
      ) : viewMode === "card" && currentCard ? (
        /* ================= MODE 3D FLIP CARD TUNGGAL ================= */
        <div className="space-y-6">
          {/* Card Meta & Navigation Bar */}
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span className="font-medium">
              Kartu {currentIndex + 1} dari {filteredCards.length}
            </span>

            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400 hidden sm:inline">
                Pintasan: [Spasi] Balik • [&larr;] [&rarr;] Ganti Kartu
              </span>
              <button
                type="button"
                onClick={handleShuffle}
                className="p-1.5 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 transition-colors"
                title="Acak Kartu"
              >
                <Shuffle size={14} />
              </button>
            </div>
          </div>

          {/* The 3D Flip Card Container */}
          <div className="perspective-1000 w-full min-h-[380px] md:min-h-[420px] select-none">
            <div
              onClick={() => setIsFlipped((prev) => !prev)}
              className={`relative w-full min-h-[380px] md:min-h-[420px] rounded-3xl cursor-pointer transition-transform duration-500 transform-style-3d shadow-md hover:shadow-xl ${
                isFlipped ? "rotate-y-180" : ""
              }`}
            >
              {/* SISI DEPAN (FRONT FACE) */}
              <div className="absolute inset-0 backface-hidden bg-white border-2 border-slate-200/90 rounded-3xl p-6 md:p-8 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                      {currentCard.categoryTitle}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-600">
                      {currentCard.tag}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl md:text-2xl font-bold text-slate-900 tracking-tight">
                      {currentCard.title}
                    </h3>
                    <p className="text-xs md:text-sm text-amber-600 font-semibold mt-1">
                      {currentCard.frontSubtitle}
                    </p>
                  </div>

                  <p className="text-xs md:text-sm text-slate-700 leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    &ldquo;{currentCard.frontSummary}&rdquo;
                  </p>

                  <div className="space-y-2 pt-1">
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Poin Kunci Konsep:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {currentCard.frontKeyPoints.map((point, idx) => (
                        <div
                          key={idx}
                          className="flex items-start gap-2 p-2 rounded-xl bg-slate-50/70 border border-slate-100 text-xs text-slate-700"
                        >
                          <span className="w-4 h-4 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Flip Card Hint Footer */}
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-1.5">
                    {progress.masteredIds.includes(currentCard.id) && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        <CheckCircle2 size={12} /> Dikuasai
                      </span>
                    )}
                    {progress.reviewNeededIds.includes(currentCard.id) && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md">
                        <RotateCw size={12} /> Perlu Diulang
                      </span>
                    )}
                  </div>
                  <span className="flex items-center gap-1 text-amber-600 font-medium">
                    <RotateCw size={14} className="animate-pulse" />
                    <span>Klik untuk membalik kartu &rarr;</span>
                  </span>
                </div>
              </div>

              {/* SISI BELAKANG (BACK FACE - ROTATED 180 DEG) */}
              <div className="absolute inset-0 backface-hidden rotate-y-180 bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 border-2 border-indigo-500/40 text-white rounded-3xl p-6 md:p-8 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30">
                      Panduan Eksekusi Teknis
                    </span>
                    <span className="text-xs text-indigo-300 font-medium">
                      {currentCard.title}
                    </span>
                  </div>

                  <div>
                    <h4 className="text-base md:text-lg font-bold text-white">
                      {currentCard.backTitle}
                    </h4>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                      {currentCard.backDescription}
                    </p>
                  </div>

                  {/* Action Steps */}
                  <div className="space-y-2 pt-1">
                    <p className="text-[11px] font-bold text-indigo-300 uppercase tracking-wider">
                      Langkah Penerapan Konkret:
                    </p>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {currentCard.backActionSteps.map((step, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-amber-400 font-bold shrink-0">
                            ✓
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Pro-Tip Alert */}
                  <div className="p-3 rounded-xl bg-indigo-900/60 border border-indigo-400/30 text-xs text-indigo-200 flex items-start gap-2">
                    <Lightbulb size={16} className="text-amber-300 shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-amber-300">Pro-Tip Mahasiswa:</strong>{" "}
                      {currentCard.backProTip}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-indigo-800/60 flex items-center justify-between text-xs text-slate-400">
                  <span>Klik lagi untuk kembali ke sisi depan</span>
                  <span className="flex items-center gap-1 text-indigo-300 font-medium">
                    <RotateCw size={14} /> Balik
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Card Action Controls */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
            >
              <ChevronLeft size={16} />
              <span>Sebelumnya</span>
            </button>

            {/* Mastery Rating Buttons */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleMarkReview(currentCard.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  progress.reviewNeededIds.includes(currentCard.id)
                    ? "bg-rose-600 text-white shadow-sm ring-2 ring-rose-400"
                    : "bg-rose-50 text-rose-700 border border-rose-200 hover:bg-rose-100"
                }`}
              >
                <XCircle size={16} />
                <span>Perlu Diulang</span>
              </button>

              <button
                type="button"
                onClick={() => handleMarkMastered(currentCard.id)}
                className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                  progress.masteredIds.includes(currentCard.id)
                    ? "bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-400"
                    : "bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
                }`}
              >
                <CheckCircle2 size={16} />
                <span>Paham & Dikuasai</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors shadow-2xs"
            >
              <span>Selanjutnya</span>
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      ) : (
        /* ================= MODE KISI (GRID BROWSE) ================= */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCards.map((card) => {
            const isMastered = progress.masteredIds.includes(card.id);
            const isReview = progress.reviewNeededIds.includes(card.id);

            return (
              <div
                key={card.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {card.categoryTitle}
                    </span>
                    {isMastered ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 flex items-center gap-1">
                        <CheckCircle2 size={11} /> Paham
                      </span>
                    ) : isReview ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 flex items-center gap-1">
                        <XCircle size={11} /> Ulang
                      </span>
                    ) : null}
                  </div>

                  <h4 className="text-sm font-bold text-slate-900">
                    {card.title}
                  </h4>
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {card.frontSummary}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] font-semibold text-slate-400">
                    {card.tag}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const idx = filteredCards.findIndex(
                        (c) => c.id === card.id
                      );
                      if (idx !== -1) {
                        setCurrentIndex(idx);
                        setViewMode("card");
                      }
                    }}
                    className="text-xs font-semibold text-amber-600 hover:text-amber-800"
                  >
                    Buka 3D &rarr;
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
