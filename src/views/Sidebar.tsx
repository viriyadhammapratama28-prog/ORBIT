"use client";

import React, { useState } from "react";
import {
  Home,
  Folder,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  LogOut,
  RotateCcw,
  X,
  SlidersHorizontal,
} from "lucide-react";
import { UserProfile, formatUserRole } from "@/models/AuthModel";

export type ActiveNavView =
  | "home"
  // Folder 1: Akademik
  | "major-kanban"
  | "major-quiz"
  | "major-ai"
  | "flashcard"
  | "learning-methods"
  | "team-room"
  // Folder 2: Mental
  | "mental-ai"
  | "psychologist-directory"
  | "ruang-pulih";

interface SidebarProps {
  activeView: ActiveNavView;
  onSelectView: (view: ActiveNavView) => void;
  currentUser?: UserProfile | null;
  onLogout?: () => void;
  onResetDemoData: () => void;
  cardCounts: {
    major: number;
    mental: number;
  };
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
  onEditContext?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onSelectView,
  currentUser,
  onLogout,
  onResetDemoData,
  cardCounts,
  isMobileOpen = false,
  onCloseMobile,
  onEditContext,
}) => {
  // Folder Accordion States: open by default
  const [isAcademicOpen, setIsAcademicOpen] = useState(true);
  const [isMentalOpen, setIsMentalOpen] = useState(true);

  const isAcademicActive = [
    "major-kanban",
    "major-quiz",
    "major-ai",
    "flashcard",
    "learning-methods",
    "team-room",
  ].includes(activeView);

  const isMentalActive = [
    "mental-ai",
    "psychologist-directory",
    "ruang-pulih",
  ].includes(activeView);

  const handleItemClick = (view: ActiveNavView) => {
    onSelectView(view);
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-xs md:hidden"
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar Container */}
      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 w-72 shrink-0 bg-white border-r border-slate-200 flex flex-col justify-between select-none transition-transform duration-300 ease-in-out ${
          isMobileOpen
            ? "translate-x-0 shadow-2xl"
            : "-translate-x-full md:translate-x-0"
        }`}
      >
        {/* Top Header & Navigation Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Brand Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 px-2">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-sm">
                <Layers size={18} />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-900">
                  ORBIT
                </h1>
                <p className="text-[11px] text-slate-500 font-medium">
                  Navigasi Terpadu Mahasiswa
                </p>
              </div>
            </div>

            {/* Mobile Close Button */}
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 md:hidden"
                aria-label="Tutup menu navigasi"
              >
                <X size={18} />
              </button>
            )}
          </div>

          {/* Item Paling Atas: Home */}
          <button
            type="button"
            onClick={() => handleItemClick("home")}
            className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              activeView === "home"
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-800 hover:bg-slate-100/80 hover:text-slate-900"
            }`}
          >
            <Home
              size={18}
              className={
                activeView === "home" ? "text-indigo-300" : "text-slate-700"
              }
            />
            <span>Home</span>
          </button>

          {/* Section: Dua Menu Folder Utama Gaya SIKADU */}
          <div className="space-y-3 pt-1">
            {/* ================= FOLDER 1: AKADEMIK ================= */}
            <div
              className={`rounded-xl transition-all border ${
                isAcademicOpen
                  ? "bg-slate-50/90 border-slate-200/80 p-1.5 shadow-2xs"
                  : "bg-transparent border-transparent"
              }`}
            >
              {/* Folder Accordion Header */}
              <button
                type="button"
                onClick={() => setIsAcademicOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isAcademicActive && !isAcademicOpen
                    ? "bg-indigo-50/80 text-indigo-900"
                    : "text-slate-800 hover:bg-slate-100/70"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {/* Ikon Folder Hijau #10B981 */}
                  <Folder
                    size={18}
                    className="text-[#10B981] fill-[#10B981]/15"
                  />
                  <span className="font-semibold text-slate-800 tracking-tight">
                    Akademik
                  </span>
                </div>

                {/* Indikator Panah: Bawah (v) saat terbuka, Kiri (<) saat tertutup */}
                <div className="text-slate-400">
                  {isAcademicOpen ? (
                    <ChevronDown size={17} />
                  ) : (
                    <ChevronLeft size={17} />
                  )}
                </div>
              </button>

              {/* Sub-Menu Folder Akademik */}
              {isAcademicOpen && (
                <div className="mt-1 space-y-0.5 pb-1">
                  {/* Sub 1: Eksplorasi Jurusan */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("major-kanban")}
                    className={`w-full flex items-center justify-between pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "major-kanban"
                        ? "text-blue-600 font-semibold bg-blue-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">Eksplorasi Jurusan</span>
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
                        activeView === "major-kanban"
                          ? "bg-blue-100 text-blue-700"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {cardCounts.major}
                    </span>
                  </button>

                  {/* Sub 2: Tes Minat Bakat */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("major-quiz")}
                    className={`w-full flex items-center pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "major-quiz"
                        ? "text-blue-600 font-semibold bg-blue-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">Tes Minat Bakat</span>
                    </span>
                  </button>

                  {/* Sub 3: Tanya Jurusan AI */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("major-ai")}
                    className={`w-full flex items-center justify-between pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "major-ai"
                        ? "text-blue-600 font-semibold bg-blue-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">Tanya Jurusan AI</span>
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-700">
                      AI
                    </span>
                  </button>

                  {/* Sub 4: Flashcard (FITUR BARU) */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("flashcard")}
                    className={`w-full flex items-center justify-between pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "flashcard"
                        ? "text-blue-600 font-semibold bg-blue-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">Flashcard</span>
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-700">
                      3D
                    </span>
                  </button>

                  {/* Sub 5: Metode Belajar (FITUR BARU) */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("learning-methods")}
                    className={`w-full flex items-center justify-between pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "learning-methods"
                        ? "text-blue-600 font-semibold bg-blue-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">Metode Belajar</span>
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700">
                      Kuis
                    </span>
                  </button>

                  {/* Sub 6: Ruang Tim (FITUR BARU) */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("team-room")}
                    className={`w-full flex items-center justify-between pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "team-room"
                        ? "text-blue-600 font-semibold bg-blue-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">Ruang Tim</span>
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-blue-100 text-blue-700">
                      Tim
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* ================= FOLDER 2: MENTAL ================= */}
            <div
              className={`rounded-xl transition-all border ${
                isMentalOpen
                  ? "bg-slate-50/90 border-slate-200/80 p-1.5 shadow-2xs"
                  : "bg-transparent border-transparent"
              }`}
            >
              {/* Folder Accordion Header */}
              <button
                type="button"
                onClick={() => setIsMentalOpen((prev) => !prev)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isMentalActive && !isMentalOpen
                    ? "bg-emerald-50/80 text-emerald-900"
                    : "text-slate-800 hover:bg-slate-100/70"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  {/* Ikon Folder Hijau #10B981 */}
                  <Folder
                    size={18}
                    className="text-[#10B981] fill-[#10B981]/15"
                  />
                  <span className="font-semibold text-slate-800 tracking-tight">
                    Mental
                  </span>
                </div>

                {/* Indikator Panah: Bawah (v) saat terbuka, Kiri (<) saat tertutup */}
                <div className="text-slate-400">
                  {isMentalOpen ? (
                    <ChevronDown size={17} />
                  ) : (
                    <ChevronLeft size={17} />
                  )}
                </div>
              </button>

              {/* Sub-Menu Folder Mental */}
              {isMentalOpen && (
                <div className="mt-1 space-y-0.5 pb-1">
                  {/* Sub 1: Asisten AI Skrining Mental */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("mental-ai")}
                    className={`w-full flex items-center justify-between pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "mental-ai"
                        ? "text-emerald-600 font-semibold bg-emerald-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">
                        Asisten AI Skrining Mental
                      </span>
                    </span>
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-teal-100 text-teal-700">
                      PHQ-9
                    </span>
                  </button>

                  {/* Sub 2: Direktori Psikolog */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("psychologist-directory")}
                    className={`w-full flex items-center pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "psychologist-directory"
                        ? "text-emerald-600 font-semibold bg-emerald-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">Direktori Psikolog</span>
                    </span>
                  </button>

                  {/* Sub 3: Ruang Pulih */}
                  <button
                    type="button"
                    onClick={() => handleItemClick("ruang-pulih")}
                    className={`w-full flex items-center justify-between pl-9 pr-3 py-2 rounded-lg text-xs transition-colors ${
                      activeView === "ruang-pulih"
                        ? "text-emerald-600 font-semibold bg-emerald-50/70"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-100/60 font-medium"
                    }`}
                  >
                    <span className="flex items-center gap-2 truncate">
                      <ChevronRight
                        size={13}
                        className="text-[#F59E0B] shrink-0"
                      />
                      <span className="truncate">Ruang Pulih</span>
                    </span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-medium ${
                        activeView === "ruang-pulih"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-slate-200/80 text-slate-600"
                      }`}
                    >
                      {cardCounts.mental}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer Sidebar: User Profile, Penyimpanan Lokal & Pulihkan Data */}
        <div className="p-4 border-t border-slate-100 space-y-3 bg-white">
          {currentUser && (
            <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/90 space-y-2">
              <div className="flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
                    {currentUser.name
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {currentUser.name}
                    </p>
                    <p className="text-[10px] text-slate-500 truncate font-medium">
                      {formatUserRole(currentUser)}
                    </p>
                  </div>
                </div>

                {onLogout && (
                  <button
                    type="button"
                    onClick={onLogout}
                    title="Keluar / Ganti Akun"
                    className="w-7 h-7 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors shrink-0"
                  >
                    <LogOut size={14} />
                  </button>
                )}
              </div>

              {onEditContext && (
                <button
                  type="button"
                  onClick={onEditContext}
                  className="w-full flex items-center justify-center gap-1.5 py-1 px-2 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50 text-[11px] font-medium text-slate-600 hover:text-blue-700 transition-colors shadow-2xs"
                >
                  <SlidersHorizontal size={12} className="text-blue-600" />
                  <span>Ubah Konteks</span>
                </button>
              )}
            </div>
          )}

          {/* Indikator Penyimpanan Lokal */}
          <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <p className="text-[11px] font-semibold text-slate-700">
                Penyimpanan Lokal Aktif
              </p>
            </div>
            <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">
              Perubahan posisi kartu, riwayat AI, dan progres kuis tersimpan
              otomatis di peramban Anda.
            </p>
          </div>

          {/* Tombol Pulihkan Data Awal */}
          <button
            type="button"
            onClick={onResetDemoData}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <RotateCcw size={13} />
            <span>Pulihkan Data Awal</span>
          </button>
        </div>
      </aside>
    </>
  );
};
