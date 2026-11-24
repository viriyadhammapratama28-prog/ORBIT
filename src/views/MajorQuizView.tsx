"use client";

import React from "react";
import {
  Sparkles,
  Award,
  BookOpen,
  ArrowRight,
  RotateCcw,
  Compass,
  CheckCircle2,
  Layers,
} from "lucide-react";
import { CardItem } from "@/models/CardModel";

interface MajorQuizViewProps {
  cards: CardItem[];
  onOpenQuizModal: () => void;
  onNavigateToKanban: () => void;
}

const RIASEC_DIMENSIONS = [
  {
    name: "Realistic",
    badge: "Praktikal & Rekayasa",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    desc: "Menyukai aktivitas praktis yang melibatkan alat, teknologi, perangkat keras, atau simulasi nyata.",
  },
  {
    name: "Investigative",
    badge: "Analitis & Riset",
    color: "bg-indigo-50 text-indigo-700 border-indigo-200",
    desc: "Menyukai penyelidikan mendalam, pemecahan teka-teki logika, sains murni, dan analisis data sistematis.",
  },
  {
    name: "Artistic",
    badge: "Kreatif & Visual",
    color: "bg-purple-50 text-purple-700 border-purple-200",
    desc: "Mengekspresikan gagasan melalui seni rupa, desain antarmuka, penulisan naratif, atau media audio-visual.",
  },
  {
    name: "Social",
    badge: "Empati & Pengembangan",
    color: "bg-emerald-50 text-emerald-700 border-emerald-200",
    desc: "Berorientasi pada interaksi interpersonal, membimbing sesama, konseling, dan kesehatan psikologis.",
  },
  {
    name: "Enterprising",
    badge: "Kepemimpinan & Bisnis",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    desc: "Tertarik pada koordinasi proyek, negosiasi, presentasi persuasif, dan pengelolaan peluang bisnis.",
  },
  {
    name: "Conventional",
    badge: "Struktural & Data",
    color: "bg-teal-50 text-teal-700 border-teal-200",
    desc: "Menghargai keteraturan data, tata kelola dokumen akurat, administrasi, dan sistem yang terencana.",
  },
];

export const MajorQuizView: React.FC<MajorQuizViewProps> = ({
  cards,
  onOpenQuizModal,
  onNavigateToKanban,
}) => {
  const recommendedCards = cards
    .filter(
      (c) =>
        c.boardId === "major" &&
        c.columnId === "col-major-rec" &&
        c.matchPercentage !== undefined
    )
    .sort((a, b) => (b.matchPercentage || 0) - (a.matchPercentage || 0));

  const hasResults = recommendedCards.length > 0;

  return (
    <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 max-w-6xl mx-auto w-full">
      {/* Header Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 md:p-8 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-xs font-semibold">
            <Sparkles size={14} />
            <span>Asesmen Psikometrika Belanda John L. Holland</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Tes Minat Bakat RIASEC
          </h2>
          <p className="text-slate-300 text-xs md:text-sm leading-relaxed">
            Temukan keselarasan antara kepribadian, gaya pemecahan masalah, dan
            pilihan jurusan kuliah. Asesmen ini memetakan 6 dimensi potensi dan
            secara otomatis menambahkan Top Rekomendasi ke papan Eksplorasi
            Jurusan.
          </p>
        </div>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onOpenQuizModal}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-2xl bg-indigo-600 text-white font-bold text-xs hover:bg-indigo-700 transition-colors shadow-sm"
          >
            <Sparkles size={16} />
            <span>{hasResults ? "Ulangi Asesmen RIASEC" : "Mulai Tes RIASEC Sekarang"}</span>
          </button>
        </div>
      </div>

      {/* HASIL REKOMENDASI JIKA SUDAH ADA */}
      {hasResults && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Top Rekomendasi Jurusan Berdasarkan Hasil Tes
              </h3>
              <p className="text-xs text-slate-500">
                Kartu-kartu berikut telah dipetakan langsung ke kolom &ldquo;Rekomendasi AI&rdquo; di papan Kanban.
              </p>
            </div>

            <button
              type="button"
              onClick={onNavigateToKanban}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800"
            >
              <span>Buka di Papan Kanban</span>
              <ArrowRight size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {recommendedCards.map((card) => (
              <div
                key={card.id}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                      <Award size={13} />
                      <span>Kecocokan {card.matchPercentage}%</span>
                    </span>
                    <span className="text-xs text-slate-400">
                      {card.subtitle}
                    </span>
                  </div>

                  <h4 className="text-base font-bold text-slate-900">
                    {card.title}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-3">
                    {card.description}
                  </p>

                  {card.coursePreview && card.coursePreview.length > 0 && (
                    <div className="space-y-1 pt-1">
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                        Mata Kuliah Inti:
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {card.coursePreview.slice(0, 3).map((course, idx) => (
                          <span
                            key={idx}
                            className="text-[10px] px-2 py-0.5 rounded bg-slate-100 text-slate-600"
                          >
                            {course}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    {card.checklist.length} checklist riset
                  </span>
                  <button
                    type="button"
                    onClick={onNavigateToKanban}
                    className="text-xs font-bold text-blue-600 hover:text-blue-800"
                  >
                    Riset &rarr;
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6 DIMENSI RIASEC GUIDE */}
      <div className="space-y-4">
        <h3 className="text-base font-bold text-slate-900">
          6 Dimensi Kepribadian & Karir RIASEC
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {RIASEC_DIMENSIONS.map((dim) => (
            <div
              key={dim.name}
              className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5 shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-slate-900">{dim.name}</h4>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${dim.color}`}
                >
                  {dim.badge}
                </span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {dim.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
