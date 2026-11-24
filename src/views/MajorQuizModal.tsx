"use client";

import React, { useState } from "react";
import {
  X,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  MajorController,
  MajorMatchResponse,
} from "@/controllers/majorController";

interface MajorQuizModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitQuiz: (
    answers: Record<string, string>
  ) => Promise<MajorMatchResponse>;
}

export const MajorQuizModal: React.FC<MajorQuizModalProps> = ({
  isOpen,
  onClose,
  onSubmitQuiz,
}) => {
  const questions = MajorController.getQuizQuestions();
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultSummary, setResultSummary] = useState<MajorMatchResponse | null>(
    null
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const currentQuestion = questions[currentStep];
  const selectedAnswer = answers[currentQuestion.id];
  const allAnswered = questions.every((q) => Boolean(answers[q.id]));

  const handleSelectOption = (val: string) => {
    setAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: val,
    }));
  };

  const handleAnalyze = async () => {
    if (!allAnswered) return;
    setIsSubmitting(true);
    setErrorMessage(null);
    try {
      const res = await onSubmitQuiz(answers);
      setResultSummary(res);
    } catch (err) {
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Terjadi kendala saat menganalisis jawaban."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setCurrentStep(0);
    setAnswers({});
    setResultSummary(null);
    setErrorMessage(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
      <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <Sparkles size={16} />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Tes Minat Bakat RIASEC
              </h2>
              <p className="text-xs text-slate-500">
                Pemetaan 8 dimensi minat untuk rekomendasi Top 3 jurusan kuliah
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {resultSummary ? (
            <div className="space-y-5">
              <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 flex items-start gap-3">
                <CheckCircle2
                  size={18}
                  className="text-teal-600 shrink-0 mt-0.5"
                />
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-teal-900">
                    3 Kartu Jurusan Berhasil Ditambahkan ke Kolom Rekomendasi AI
                  </h3>
                  <p className="text-xs text-teal-800 leading-relaxed">
                    {resultSummary.summary}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Ringkasan Top 3 Rekomendasi
                </p>
                {resultSummary.recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900">
                          {rec.majorName}
                        </h4>
                        <p className="text-xs text-slate-500">{rec.faculty}</p>
                      </div>
                      <span className="px-2.5 py-1 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-semibold">
                        Kecocokan {rec.matchPercentage}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">
                      {rec.reason}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <>
              {/* Step progress bar */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium text-slate-700">
                    Pertanyaan {currentStep + 1} dari {questions.length}
                  </span>
                  <span>Dimensi: {currentQuestion.dimension}</span>
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-600 transition-all duration-300"
                    style={{
                      width: `${((currentStep + 1) / questions.length) * 100}%`,
                    }}
                  />
                </div>
              </div>

              {/* Question text */}
              <div className="pt-2">
                <h3 className="text-base font-semibold text-slate-900 leading-snug">
                  {currentQuestion.question}
                </h3>
              </div>

              {/* Options */}
              <div className="space-y-2.5 pt-1">
                {currentQuestion.options.map((opt, idx) => {
                  const isSelected = selectedAnswer === opt.value;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleSelectOption(opt.value)}
                      className={`w-full text-left p-4 rounded-xl border transition-all flex items-start gap-3 ${
                        isSelected
                          ? "bg-indigo-50/70 border-indigo-600 text-indigo-950 shadow-sm"
                          : "bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          isSelected
                            ? "border-indigo-600 bg-indigo-600"
                            : "border-slate-300"
                        }`}
                      >
                        {isSelected && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        )}
                      </div>
                      <span className="text-sm font-medium leading-relaxed">
                        {opt.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {errorMessage && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                  {errorMessage}
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          {resultSummary ? (
            <div className="flex justify-end w-full">
              <button
                type="button"
                onClick={handleResetAndClose}
                className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors"
              >
                Lihat di Board Eksplorasi Jurusan
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                disabled={currentStep === 0 || isSubmitting}
                onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-slate-600 hover:bg-slate-200/70 disabled:opacity-40"
              >
                <ArrowLeft size={14} />
                <span>Sebelumnya</span>
              </button>

              {currentStep < questions.length - 1 ? (
                <button
                  type="button"
                  disabled={!selectedAnswer}
                  onClick={() =>
                    setCurrentStep((s) => Math.min(questions.length - 1, s + 1))
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-40 transition-colors"
                >
                  <span>Selanjutnya</span>
                  <ArrowRight size={14} />
                </button>
              ) : (
                <button
                  type="button"
                  disabled={!allAnswered || isSubmitting}
                  onClick={handleAnalyze}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 disabled:opacity-40 transition-colors"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Menganalisis Kecocokan...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={14} />
                      <span>Dapatkan Top 3 Rekomendasi AI</span>
                    </>
                  )}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
