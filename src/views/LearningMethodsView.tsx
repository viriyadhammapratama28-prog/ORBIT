"use client";

import React, { useState, useEffect } from "react";
import {
  GraduationCap,
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  BookOpen,
  Laptop,
  MessageCircle,
  Eye,
  AlertTriangle,
  Lightbulb,
  ExternalLink,
} from "lucide-react";
import {
  LearningMethodModel,
  LearningStyleType,
  LearningStyleResult,
  LEARNING_STYLES_DATA,
} from "@/models/LearningMethodModel";

export const LearningMethodsView: React.FC = () => {
  const [result, setResult] = useState<LearningStyleResult | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, LearningStyleType>>({});
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [activeTabStyle, setActiveTabStyle] = useState<LearningStyleType>("visual");

  const questions = LearningMethodModel.getQuestions();

  useEffect(() => {
    const saved = LearningMethodModel.getSavedResult();
    if (saved) {
      setResult(saved);
      setActiveTabStyle(saved.primaryStyle);
      setIsQuizActive(false);
    } else {
      setIsQuizActive(true);
    }
  }, []);

  const handleSelectOption = (qId: string, style: LearningStyleType) => {
    setAnswers((prev) => ({
      ...prev,
      [qId]: style,
    }));
  };

  const handleNext = () => {
    if (currentStep < questions.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      // Calculate results
      const res = LearningMethodModel.calculateResult(answers);
      setResult(res);
      setActiveTabStyle(res.primaryStyle);
      setIsQuizActive(false);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
    }
  };

  const handleRetakeQuiz = () => {
    setAnswers({});
    setCurrentStep(0);
    setIsQuizActive(true);
  };

  const currentQuestion = questions[currentStep];
  const isCurrentAnswered = currentQuestion
    ? Boolean(answers[currentQuestion.id])
    : false;
  const progressPercent = Math.round(
    ((currentStep + 1) / questions.length) * 100
  );

  const getStyleIcon = (style: LearningStyleType, size = 18) => {
    switch (style) {
      case "visual":
        return <Eye size={size} className="text-indigo-600" />;
      case "kinesthetic":
        return <Laptop size={size} className="text-emerald-600" />;
      case "auditory":
        return <MessageCircle size={size} className="text-amber-500" />;
      case "reading":
        return <BookOpen size={size} className="text-teal-600" />;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 max-w-6xl mx-auto w-full">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 text-white flex items-center justify-center">
              <GraduationCap size={18} />
            </div>
            <h2 className="text-xl font-bold text-slate-900">
              Kuis Diagnostik & Panduan Metode Belajar
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Kenali preferensi kognitif belajarmu: Visual, Praktik (Kinestetik),
            Diskusi (Auditori), atau Membaca-Struktural beserta strategi adaptasi
            akademik.
          </p>
        </div>

        {result && !isQuizActive && (
          <button
            type="button"
            onClick={handleRetakeQuiz}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors shadow-2xs"
          >
            <RotateCcw size={14} />
            <span>Ulangi Kuis Diagnostik</span>
          </button>
        )}
      </div>

      {/* QUIZ INTERAKTIF JIKA BELUM SELESAI ATAU SEDANG DIULANG */}
      {isQuizActive ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6 max-w-3xl mx-auto">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-emerald-700">
                Pertanyaan {currentStep + 1} dari {questions.length}
              </span>
              <span className="text-slate-500">{progressPercent}% selesai</span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Question Card */}
          <div className="space-y-4">
            <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-slate-100 text-slate-600 uppercase tracking-wider">
              {currentQuestion.scenario}
            </span>
            <h3 className="text-base md:text-lg font-bold text-slate-900 leading-snug">
              {currentQuestion.question}
            </h3>

            {/* Options */}
            <div className="space-y-2.5 pt-2">
              {currentQuestion.options.map((opt, idx) => {
                const isSelected = answers[currentQuestion.id] === opt.style;

                return (
                  <div
                    key={idx}
                    onClick={() => handleSelectOption(currentQuestion.id, opt.style)}
                    className={`p-4 rounded-2xl border-2 cursor-pointer transition-all flex items-start gap-3.5 ${
                      isSelected
                        ? "border-emerald-600 bg-emerald-50/60 shadow-2xs"
                        : "border-slate-200 hover:border-slate-300 hover:bg-slate-50/70"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                        isSelected
                          ? "bg-emerald-600 text-white"
                          : "border border-slate-300 text-slate-400"
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}
                    </div>

                    <div className="space-y-0.5">
                      <p className="text-xs md:text-sm font-semibold text-slate-800">
                        {opt.text}
                      </p>
                      {isSelected && (
                        <p className="text-[11px] text-emerald-800 font-medium pt-1">
                          {opt.explanation}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
            <button
              type="button"
              disabled={currentStep === 0}
              onClick={handlePrev}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-40 transition-colors"
            >
              <ArrowLeft size={15} />
              <span>Sebelumnya</span>
            </button>

            <button
              type="button"
              disabled={!isCurrentAnswered}
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 disabled:opacity-40 transition-colors shadow-2xs"
            >
              <span>
                {currentStep === questions.length - 1
                  ? "Selesaikan & Lihat Profil Gaya Belajar"
                  : "Selanjutnya"}
              </span>
              <ArrowRight size={15} />
            </button>
          </div>
        </div>
      ) : result ? (
        /* ================= HASIL DIAGNOSTIK & REKOMENDASI ================= */
        <div className="space-y-8">
          {/* Main Result Banner */}
          <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 text-white p-6 md:p-8 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 uppercase tracking-wider">
                Hasil Diagnostik Terverifikasi
              </span>
              <span className="text-xs text-slate-400">
                Selesai pada:{" "}
                {new Date(result.completedAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>

            <div className="space-y-1">
              <h3 className="text-2xl md:text-3xl font-extrabold tracking-tight">
                Gaya Belajar Utama:{" "}
                <span className="text-emerald-400">
                  {LEARNING_STYLES_DATA[result.primaryStyle].title}
                </span>
              </h3>
              <p className="text-slate-300 text-xs md:text-sm max-w-3xl">
                {LEARNING_STYLES_DATA[result.primaryStyle].tagline}
              </p>
            </div>

            <div className="pt-2 flex flex-wrap gap-2 text-xs">
              <span className="px-3 py-1 rounded-lg bg-white/10 text-white border border-white/15">
                Kombinasi Sekunder:{" "}
                <strong className="text-amber-300 uppercase">
                  {result.secondaryStyle}
                </strong>
              </span>
            </div>
          </div>

          {/* Breakdown Percentage Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {(Object.keys(result.scores) as LearningStyleType[]).map((st) => {
              const score = result.scores[st];
              const percent = Math.round((score / result.totalQuestions) * 100);
              const isPrimary = result.primaryStyle === st;
              const isSecondary = result.secondaryStyle === st;

              return (
                <div
                  key={st}
                  onClick={() => setActiveTabStyle(st)}
                  className={`p-4 rounded-2xl border-2 cursor-pointer transition-all bg-white ${
                    activeTabStyle === st
                      ? "border-emerald-600 shadow-sm"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      {getStyleIcon(st, 18)}
                      <span className="text-xs font-bold text-slate-800">
                        {LEARNING_STYLES_DATA[st].title.replace("Gaya Belajar ", "")}
                      </span>
                    </div>
                    {isPrimary ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                        Utama
                      </span>
                    ) : isSecondary ? (
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800">
                        Sekunder
                      </span>
                    ) : null}
                  </div>

                  <p className="text-2xl font-black text-slate-900">
                    {percent}%{" "}
                    <span className="text-xs font-normal text-slate-500">
                      ({score}/{result.totalQuestions} poin)
                    </span>
                  </p>

                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
                    <div
                      className={`h-full ${
                        isPrimary
                          ? "bg-emerald-600"
                          : isSecondary
                          ? "bg-amber-500"
                          : "bg-slate-400"
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detailed Strategy Guide for Active Tab */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 shadow-xs space-y-6">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center">
                  {getStyleIcon(activeTabStyle, 20)}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">
                    Panduan & Rekomendasi Adaptasi:{" "}
                    {LEARNING_STYLES_DATA[activeTabStyle].title}
                  </h4>
                  <p className="text-xs text-slate-500">
                    {LEARNING_STYLES_DATA[activeTabStyle].tagline}
                  </p>
                </div>
              </div>
            </div>

            {/* Grid 2 Columns: Classroom vs Self-Study */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Strategi di Ruang Kuliah */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen size={16} className="text-blue-600" />
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Strategi di Ruang Kuliah
                  </h5>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {LEARNING_STYLES_DATA[activeTabStyle].classroomStrategies.map(
                    (item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-blue-600 font-bold shrink-0">✓</span>
                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              {/* Strategi Belajar Mandiri */}
              <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3">
                <div className="flex items-center gap-2">
                  <Sparkles size={16} className="text-emerald-600" />
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    Strategi Belajar Mandiri
                  </h5>
                </div>
                <ul className="space-y-2 text-xs text-slate-700">
                  {LEARNING_STYLES_DATA[activeTabStyle].selfStudyStrategies.map(
                    (item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-emerald-600 font-bold shrink-0">✓</span>
                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>
            </div>

            {/* Persiapan Ujian & Rekomendasi Software */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Persiapan Ujian */}
              <div className="p-5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={16} className="text-indigo-600" />
                  <h5 className="text-xs font-bold uppercase tracking-wider text-indigo-950">
                    Protokol Menghadapi Ujian
                  </h5>
                </div>
                <ul className="space-y-2 text-xs text-indigo-900">
                  {LEARNING_STYLES_DATA[activeTabStyle].examPreparation.map(
                    (item, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-indigo-600 font-bold shrink-0">•</span>
                        <span>{item}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              {/* Rekomendasi Tools */}
              <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-100 space-y-3">
                <div className="flex items-center gap-2">
                  <Lightbulb size={16} className="text-amber-600" />
                  <h5 className="text-xs font-bold uppercase tracking-wider text-amber-950">
                    Aplikasi Belajar Rekomendasi
                  </h5>
                </div>
                <div className="space-y-2">
                  {LEARNING_STYLES_DATA[activeTabStyle].recommendedTools.map(
                    (tool, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white border border-amber-200/80 text-xs"
                      >
                        <p className="font-bold text-amber-950">{tool.name}</p>
                        <p className="text-[11px] text-slate-600">
                          {tool.description}
                        </p>
                      </div>
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Jebakan Belajar yang Perlu Dihindari */}
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80 space-y-2">
              <div className="flex items-center gap-2 text-rose-800">
                <AlertTriangle size={16} className="shrink-0" />
                <h5 className="text-xs font-bold uppercase tracking-wider">
                  Jebakan Kognitif yang Wajib Dihindari
                </h5>
              </div>
              <ul className="space-y-1 text-xs text-rose-700 pl-6 list-disc">
                {LEARNING_STYLES_DATA[activeTabStyle].trapsToAvoid.map(
                  (trap, idx) => (
                    <li key={idx}>{trap}</li>
                  )
                )}
              </ul>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
