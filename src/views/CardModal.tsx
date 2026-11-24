"use client";

import React, { useState } from "react";
import {
  X,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  BookOpen,
  Tag,
  Award,
  MessageSquareText,
} from "lucide-react";
import { CardItem, LabelColor } from "@/models/CardModel";

interface CardModalProps {
  card: CardItem | null;
  columnTitle: string;
  onClose: () => void;
  onToggleChecklist: (cardId: string, checklistId: string) => void;
  onAddChecklist: (cardId: string, text: string) => void;
  onRemoveChecklist: (cardId: string, checklistId: string) => void;
  onUpdateCard: (updated: CardItem) => void;
  onDeleteCard: (cardId: string) => void;
  onAskAIAboutMajor?: (majorTitle: string) => void;
}

const LABEL_BADGE_STYLES: Record<LabelColor, string> = {
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200",
  teal: "bg-teal-50 text-teal-700 border-teal-200",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  rose: "bg-rose-50 text-rose-700 border-rose-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

export const CardModal: React.FC<CardModalProps> = ({
  card,
  columnTitle,
  onClose,
  onToggleChecklist,
  onAddChecklist,
  onRemoveChecklist,
  onUpdateCard,
  onDeleteCard,
  onAskAIAboutMajor,
}) => {
  const [newChecklistText, setNewChecklistText] = useState("");
  const [isEditingDescription, setIsEditingDescription] = useState(false);
  const [descriptionDraft, setDescriptionDraft] = useState(card?.description || "");

  if (!card) return null;

  const totalItems = card.checklist.length;
  const completedItems = card.checklist.filter((i) => i.completed).length;
  const progressPercent =
    totalItems > 0 ? Math.round((completedItems / totalItems) * 100) : 0;

  const handleAddChecklistSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChecklistText.trim()) return;
    onAddChecklist(card.id, newChecklistText);
    setNewChecklistText("");
  };

  const handleSaveDescription = () => {
    onUpdateCard({
      ...card,
      description: descriptionDraft.trim() || card.description,
    });
    setIsEditingDescription(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[2px] p-4">
      <div className="bg-white border border-slate-200 rounded-xl shadow-xl w-full max-w-2xl max-h-[88vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-start justify-between gap-4 bg-slate-50/60">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-medium px-2.5 py-0.5 rounded-md bg-white border border-slate-200 text-slate-600">
                Kolom: {columnTitle}
              </span>
              {typeof card.matchPercentage === "number" && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                  <Award size={14} />
                  <span>Kecocokan {card.matchPercentage}%</span>
                </span>
              )}
            </div>
            <h2 className="text-lg font-semibold text-slate-900 pt-1">
              {card.title}
            </h2>
            {card.subtitle && (
              <p className="text-xs text-slate-500">{card.subtitle}</p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
            aria-label="Tutup detail kartu"
          >
            <X size={18} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Labels */}
          {card.labels.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <Tag size={14} />
                <span>Label Kategori</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {card.labels.map((lbl) => (
                  <span
                    key={lbl.id}
                    className={`text-xs font-medium px-2.5 py-1 rounded-md border ${
                      LABEL_BADGE_STYLES[lbl.color] || LABEL_BADGE_STYLES.slate
                    }`}
                  >
                    {lbl.text}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Deskripsi Lengkap
              </span>
              {!isEditingDescription && (
                <button
                  type="button"
                  onClick={() => {
                    setDescriptionDraft(card.description);
                    setIsEditingDescription(true);
                  }}
                  className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
                >
                  Ubah Deskripsi
                </button>
              )}
            </div>

            {isEditingDescription ? (
              <div className="space-y-2">
                <textarea
                  rows={4}
                  value={descriptionDraft}
                  onChange={(e) => setDescriptionDraft(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                />
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleSaveDescription}
                    className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700"
                  >
                    Simpan
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditingDescription(false)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-medium hover:bg-slate-200"
                  >
                    Batal
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-700 leading-relaxed bg-slate-50 p-3.5 rounded-lg border border-slate-200/80">
                {card.description}
              </p>
            )}
          </div>

          {/* Gambaran Mata Kuliah (if available) */}
          {card.coursePreview && card.coursePreview.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <BookOpen size={14} />
                <span>Gambaran Mata Kuliah Inti</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {card.coursePreview.map((course, idx) => (
                  <div
                    key={idx}
                    className="px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs font-medium text-slate-700"
                  >
                    {course}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Checklist with Progress Bar */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                <CheckSquare size={14} />
                <span>Daftar Periksa Tindak Lanjut</span>
              </div>
              <span className="text-xs font-semibold text-slate-600">
                {completedItems} dari {totalItems} selesai ({progressPercent}%)
              </span>
            </div>

            {/* Progress bar */}
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200/60">
              <div
                className="h-full bg-teal-600 transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {/* Checklist items */}
            <div className="space-y-2 pt-1">
              {card.checklist.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 p-2.5 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors group"
                >
                  <button
                    type="button"
                    onClick={() => onToggleChecklist(card.id, item.id)}
                    className="flex items-start gap-2.5 text-left flex-1"
                  >
                    {item.completed ? (
                      <CheckSquare
                        size={16}
                        className="text-teal-600 shrink-0 mt-0.5"
                      />
                    ) : (
                      <Square
                        size={16}
                        className="text-slate-400 shrink-0 mt-0.5"
                      />
                    )}
                    <span
                      className={`text-sm leading-snug ${
                        item.completed
                          ? "line-through text-slate-400"
                          : "text-slate-700"
                      }`}
                    >
                      {item.text}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onRemoveChecklist(card.id, item.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 text-slate-400 hover:text-rose-600 transition-opacity"
                    title="Hapus langkah"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>

            {/* Add checklist item form */}
            <form
              onSubmit={handleAddChecklistSubmit}
              className="flex items-center gap-2 pt-1"
            >
              <input
                type="text"
                value={newChecklistText}
                onChange={(e) => setNewChecklistText(e.target.value)}
                placeholder="Tambahkan item daftar periksa baru..."
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
              >
                <Plus size={14} />
                <span>Tambah</span>
              </button>
            </form>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onDeleteCard(card.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <Trash2 size={14} />
              <span>Hapus Kartu</span>
            </button>

            {card.boardId === "major" && onAskAIAboutMajor && (
              <button
                type="button"
                onClick={() => {
                  onAskAIAboutMajor(card.title);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold hover:bg-blue-100 transition-colors"
              >
                <MessageSquareText size={14} />
                <span>Tanya Jurusan AI tentang {card.title}</span>
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 transition-colors"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
