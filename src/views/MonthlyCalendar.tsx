"use client";

import React, { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Sparkles,
  BookOpen,
  FileText,
  HeartHandshake,
  Brain,
  Users,
  CheckCircle2,
  Clock,
  ArrowRight,
  Smile,
} from "lucide-react";
import {
  DailyRecord,
  DailyRecordsMap,
  DailyRecordModel,
  MOOD_OPTIONS,
} from "@/models/DailyRecordModel";
import { ActiveNavView } from "@/views/Sidebar";

interface MonthlyCalendarProps {
  records: DailyRecordsMap;
  selectedDate: string;
  onSelectDate: (dateStr: string) => void;
  onRequestValidation: (dateStr: string) => Promise<void>;
  isValidating: boolean;
  onNavigate: (view: ActiveNavView) => void;
}

export const MonthlyCalendar: React.FC<MonthlyCalendarProps> = ({
  records,
  selectedDate,
  onSelectDate,
  onRequestValidation,
  isValidating,
  onNavigate,
}) => {
  const today = new Date();
  const todayStr = DailyRecordModel.formatDateKey(today);

  // Parse initial year and month from selectedDate or today
  const [displayedYear, setDisplayedYear] = useState(today.getFullYear());
  const [displayedMonth, setDisplayedMonth] = useState(today.getMonth()); // 0-indexed

  const monthNames = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
  ];

  const daysOfWeek = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

  const handlePrevMonth = () => {
    if (displayedMonth === 0) {
      setDisplayedMonth(11);
      setDisplayedYear((y) => y - 1);
    } else {
      setDisplayedMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (displayedMonth === 11) {
      setDisplayedMonth(0);
      setDisplayedYear((y) => y + 1);
    } else {
      setDisplayedMonth((m) => m + 1);
    }
  };

  const handleJumpToToday = () => {
    setDisplayedYear(today.getFullYear());
    setDisplayedMonth(today.getMonth());
    onSelectDate(todayStr);
  };

  // Calendar cells generation
  const daysInCurrentMonth = new Date(
    displayedYear,
    displayedMonth + 1,
    0
  ).getDate();
  const firstDayOfWeek = new Date(displayedYear, displayedMonth, 1).getDay(); // 0 = Sun
  const daysInPrevMonth = new Date(
    displayedYear,
    displayedMonth,
    0
  ).getDate();

  interface CalendarCell {
    dayNumber: number;
    dateStr: string;
    isCurrentMonth: boolean;
    isToday: boolean;
    isSelected: boolean;
    record?: DailyRecord;
  }

  const cells: CalendarCell[] = [];

  // Trailing days from previous month
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const d = daysInPrevMonth - i;
    const prevMonthIdx = displayedMonth === 0 ? 11 : displayedMonth - 1;
    const prevYear = displayedMonth === 0 ? displayedYear - 1 : displayedYear;
    const dStr = `${prevYear}-${String(prevMonthIdx + 1).padStart(2, "0")}-${String(
      d
    ).padStart(2, "0")}`;

    cells.push({
      dayNumber: d,
      dateStr: dStr,
      isCurrentMonth: false,
      isToday: dStr === todayStr,
      isSelected: dStr === selectedDate,
      record: records[dStr],
    });
  }

  // Days of current month
  for (let d = 1; d <= daysInCurrentMonth; d++) {
    const dStr = `${displayedYear}-${String(displayedMonth + 1).padStart(
      2,
      "0"
    )}-${String(d).padStart(2, "0")}`;

    cells.push({
      dayNumber: d,
      dateStr: dStr,
      isCurrentMonth: true,
      isToday: dStr === todayStr,
      isSelected: dStr === selectedDate,
      record: records[dStr],
    });
  }

  // Leading days of next month to complete 35 or 42 cells
  const totalSlots = cells.length > 35 ? 42 : 35;
  const remainingSlots = totalSlots - cells.length;
  for (let d = 1; d <= remainingSlots; d++) {
    const nextMonthIdx = displayedMonth === 11 ? 0 : displayedMonth + 1;
    const nextYear = displayedMonth === 11 ? displayedYear + 1 : displayedYear;
    const dStr = `${nextYear}-${String(nextMonthIdx + 1).padStart(2, "0")}-${String(
      d
    ).padStart(2, "0")}`;

    cells.push({
      dayNumber: d,
      dateStr: dStr,
      isCurrentMonth: false,
      isToday: dStr === todayStr,
      isSelected: dStr === selectedDate,
      record: records[dStr],
    });
  }

  const activeRecord = records[selectedDate];
  const isSelectedDateToday = selectedDate === todayStr;

  return (
    <div className="space-y-6">
      {/* KARTU 1: KALENDER BULANAN INTERAKTIF */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
        {/* Calendar Top Navigation Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center border border-indigo-100">
              <CalendarIcon size={16} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                {monthNames[displayedMonth]} {displayedYear}
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">
                Rekap Check-in & Jurnal Harian
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleJumpToToday}
              className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-semibold transition-colors"
            >
              Hari Ini
            </button>
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              aria-label="Bulan sebelumnya"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
              aria-label="Bulan berikutnya"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 pt-3 pb-1 text-center">
          {daysOfWeek.map((dayName, idx) => (
            <div
              key={dayName}
              className={`text-[11px] font-bold uppercase tracking-wider py-1 ${
                idx === 0 ? "text-rose-500" : "text-slate-400"
              }`}
            >
              {dayName}
            </div>
          ))}
        </div>

        {/* Days Cells Grid */}
        <div className="grid grid-cols-7 gap-1.5 pt-1">
          {cells.map((cell) => {
            const hasCheckin = Boolean(cell.record?.moodId);
            const hasJournal = Boolean(cell.record?.journalText);
            const hasAIValidation = Boolean(cell.record?.aiValidation);
            const mood = MOOD_OPTIONS.find((m) => m.id === cell.record?.moodId);

            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => onSelectDate(cell.dateStr)}
                className={`min-h-[58px] p-1.5 rounded-xl text-left flex flex-col justify-between transition-all relative group ${
                  cell.isSelected
                    ? "bg-blue-50/80 border-2 border-blue-600 text-blue-950 font-semibold shadow-2xs"
                    : cell.isCurrentMonth
                    ? "bg-white hover:bg-slate-50 text-slate-800 border border-slate-200/70"
                    : "bg-slate-50/40 text-slate-300 border border-transparent hover:bg-slate-100/50"
                }`}
              >
                {/* Day Header: Number + Today indicator */}
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs font-semibold leading-none ${
                      cell.isSelected
                        ? "text-blue-950 font-bold"
                        : cell.isToday
                        ? "text-blue-600 font-bold underline decoration-2 underline-offset-2"
                        : cell.isCurrentMonth
                        ? "text-slate-700"
                        : "text-slate-400"
                    }`}
                  >
                    {cell.dayNumber}
                  </span>

                  {cell.isToday && (
                    <span
                      className={`text-[9px] px-1 rounded-sm font-semibold leading-tight ${
                        cell.isSelected
                          ? "bg-blue-600 text-white"
                          : "bg-blue-100 text-blue-800"
                      }`}
                    >
                      Kini
                    </span>
                  )}
                </div>

                {/* Minimalist Visual Indicator Dots on Date Cell */}
                <div className="flex items-center gap-1 mt-1 flex-wrap">
                  {/* Mood Dot Indicator */}
                  {hasCheckin && mood && (
                    <span
                      title={`Check-in: ${mood.label}`}
                      className={`w-1.5 h-1.5 rounded-full shrink-0 ${mood.dotColor}`}
                    />
                  )}

                  {/* Journal Note Dot Indicator */}
                  {hasJournal && (
                    <span
                      title="Ada catatan jurnal harian"
                      className="w-1.5 h-1.5 rounded-full shrink-0 bg-slate-400"
                    />
                  )}

                  {/* AI Validation Dot Indicator */}
                  {hasAIValidation && (
                    <span
                      title="Tervalidasi AI"
                      className="w-1.5 h-1.5 rounded-full shrink-0 bg-blue-500 ring-1 ring-blue-300"
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Calendar Legend */}
        <div className="pt-3.5 mt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 flex-wrap gap-2">
          <div className="flex items-center gap-3.5">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
              <span>Check-in mood</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400 inline-block" />
              <span>Jurnal refleksi</span>
            </span>
            <span className="flex items-center gap-1.5 text-blue-600">
              <span className="w-2 h-2 rounded-full bg-blue-500 ring-1 ring-blue-300 inline-block" />
              <span>Validasi AI</span>
            </span>
          </div>
        </div>
      </div>

      {/* KARTU 2: PANEL DETAIL REKAP SAAT TANGGAL DIKLIK */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs space-y-4">
        {/* Panel Header */}
        <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">
                Detail rekap tanggal
              </span>
              {isSelectedDateToday && (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200">
                  Hari Ini
                </span>
              )}
            </div>
            <h4 className="text-sm md:text-base font-bold text-slate-900">
              {DailyRecordModel.formatIndonesianDate(selectedDate)}
            </h4>
          </div>
        </div>

        {/* 1. Status Check-in Harian */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1.5">
              <Smile size={14} className="text-blue-600" />
              <span>Status check-in suasana hati</span>
            </span>
            {activeRecord?.checkinTime && (
              <span className="text-[11px] font-normal text-slate-400 flex items-center gap-1">
                <Clock size={11} />
                {activeRecord.checkinTime}
              </span>
            )}
          </div>

          {activeRecord?.moodId ? (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1.5">
              <div className="flex items-center gap-2">
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                    MOOD_OPTIONS.find((m) => m.id === activeRecord.moodId)
                      ?.dotColor || "bg-slate-400"
                  }`}
                />
                <span className="text-xs font-semibold text-slate-800">
                  {activeRecord.moodLabel || activeRecord.moodId}
                </span>
              </div>
              {activeRecord.moodNote ? (
                <p className="text-xs text-slate-600 italic leading-relaxed">
                  &ldquo;{activeRecord.moodNote}&rdquo;
                </p>
              ) : (
                <p className="text-[11px] text-slate-400">
                  Tidak ada catatan singkat kondisi.
                </p>
              )}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-50/60 border border-slate-100 text-xs text-slate-400">
              Belum ada check-in pada tanggal ini.
            </div>
          )}
        </div>

        {/* 2. Isi Lengkap Jurnal Harian */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
            <span className="flex items-center gap-1.5">
              <BookOpen size={14} className="text-slate-500" />
              <span>Isi jurnal harian</span>
            </span>
            {activeRecord?.journalTime && (
              <span className="text-[11px] font-normal text-slate-400 flex items-center gap-1">
                <Clock size={11} />
                {activeRecord.journalTime}
              </span>
            )}
          </div>

          {activeRecord?.journalText ? (
            <div className="p-3.5 rounded-xl bg-slate-50/80 border border-slate-200/80 text-xs md:text-sm text-slate-800 leading-relaxed whitespace-pre-wrap font-normal">
              {activeRecord.journalText}
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-50/60 border border-slate-100 text-xs text-slate-400">
              Belum ada jurnal yang ditulis pada tanggal ini.
            </div>
          )}
        </div>

        {/* 3. Hasil Validasi / Respons AI */}
        {activeRecord?.journalText && (
          <div className="space-y-2 pt-1">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span className="flex items-center gap-1.5 text-blue-700">
                <Sparkles size={14} />
                <span>Hasil validasi emosional AI</span>
              </span>
              {activeRecord.aiValidation?.validatedAt && (
                <span className="text-[11px] font-normal text-slate-400 flex items-center gap-1">
                  <Clock size={11} />
                  {activeRecord.aiValidation.validatedAt}
                </span>
              )}
            </div>

            {activeRecord.aiValidation ? (
              <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50/80 to-indigo-50/40 border border-blue-200/80 space-y-3">
                <p className="text-xs md:text-sm text-slate-800 leading-relaxed">
                  {activeRecord.aiValidation.response}
                </p>

                {activeRecord.aiValidation.shortAffirmation && (
                  <div className="p-2.5 rounded-lg bg-white/90 border border-blue-100 text-xs font-medium text-slate-800 italic">
                    &ldquo;{activeRecord.aiValidation.shortAffirmation}&rdquo;
                  </div>
                )}

                {/* Tombol pintasan jika ada distress berat */}
                {activeRecord.aiValidation.hasHeavyDistress && (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 space-y-2">
                    <p className="text-xs font-bold text-amber-900">
                      Rekomendasi Pendampingan
                    </p>
                    <p className="text-[11px] text-amber-800">
                      Kamu dapat bercerita lebih dalam atau berkonsultasi secara aman melalui layanan pendamping kampus:
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => onNavigate("mental-ai")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs"
                      >
                        <Brain size={12} />
                        <span>Skrining Mental AI</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate("psychologist-directory")}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold"
                      >
                        <Users size={12} />
                        <span>Direktori Psikolog</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Opsi Minta Validasi AI (Opt-in halus) */
              <div className="p-3.5 rounded-xl bg-blue-50/60 border border-blue-200/80 space-y-2.5">
                <div className="flex items-start gap-2">
                  <Sparkles size={16} className="text-blue-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-slate-900">
                      Validasi AI belum diminta
                    </p>
                    <p className="text-xs text-slate-600">
                      Ingin mendapatkan validasi dan sudut pandang menenangkan dari AI untuk tulisan ini?
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isValidating}
                  onClick={() => onRequestValidation(selectedDate)}
                  className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium shadow-2xs transition-all disabled:opacity-60"
                >
                  <Sparkles size={13} />
                  <span>
                    {isValidating
                      ? "Menganalisis & Menyiapkan Validasi..."
                      : "Minta Validasi AI"}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
