"use client";

import React, { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
  useDroppable,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus,
  CheckSquare,
  GripVertical,
  Award,
  BookOpen,
  X,
  GraduationCap,
} from "lucide-react";
import { BoardColumn, BoardDefinition } from "@/models/BoardModel";
import { CardItem, LabelColor } from "@/models/CardModel";
import { BoardController, CreateCardInput } from "@/controllers/boardController";
import { UserProfile } from "@/models/AuthModel";

interface KanbanCanvasProps {
  board: BoardDefinition;
  cards: CardItem[];
  onMoveCard: (
    activeCardId: string,
    targetColumnId: string,
    overCardId?: string
  ) => void;
  onSelectCard: (card: CardItem) => void;
  onCreateCard: (input: CreateCardInput) => void;
  currentUser?: UserProfile | null;
}

const LABEL_STYLES: Record<LabelColor, string> = {
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  teal: "bg-teal-50 text-teal-700 border-teal-200/80",
  slate: "bg-slate-100 text-slate-700 border-slate-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200/80",
  rose: "bg-rose-50 text-rose-700 border-rose-200/80",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
};

interface SortableCardProps {
  card: CardItem;
  onClick: () => void;
  isPrimaryMajor?: boolean;
}

const SortableKanbanCard: React.FC<SortableCardProps> = ({
  card,
  onClick,
  isPrimaryMajor = false,
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    data: {
      type: "Card",
      card,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const completedCount = card.checklist.filter((c) => c.completed).length;
  const totalCount = card.checklist.length;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group bg-white rounded-xl border p-3.5 shadow-sm hover:shadow-md transition-all cursor-pointer select-none ${
        isPrimaryMajor
          ? "border-blue-400 ring-2 ring-blue-100/80 bg-blue-50/20"
          : "border-slate-200 hover:border-slate-300"
      } ${
        isDragging ? "opacity-40 ring-2 ring-indigo-500/30" : ""
      }`}
      onClick={onClick}
    >
      {/* Top Row: Labels & Drag Handle */}
      <div className="flex items-start justify-between gap-2 mb-2">
        <div className="flex flex-wrap gap-1.5">
          {isPrimaryMajor && (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-blue-100 text-blue-800 border border-blue-200">
              <GraduationCap size={12} />
              <span>Jurusan Utama Anda</span>
            </span>
          )}
          {card.labels.map((lbl) => (
            <span
              key={lbl.id}
              className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                LABEL_STYLES[lbl.color] || LABEL_STYLES.slate
              }`}
            >
              {lbl.text}
            </span>
          ))}
          {typeof card.matchPercentage === "number" && (
            <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200/80">
              <Award size={12} />
              <span>{card.matchPercentage}%</span>
            </span>
          )}
        </div>

        <button
          type="button"
          {...attributes}
          {...listeners}
          onClick={(e) => e.stopPropagation()}
          className="p-1 rounded text-slate-300 hover:text-slate-600 hover:bg-slate-100 cursor-grab active:cursor-grabbing"
          title="Geser kartu"
        >
          <GripVertical size={15} />
        </button>
      </div>

      {/* Title & Subtitle */}
      <h4 className="text-sm font-semibold text-slate-900 leading-snug group-hover:text-indigo-700 transition-colors">
        {card.title}
      </h4>
      {card.subtitle && (
        <p className="text-xs text-slate-500 mt-0.5">{card.subtitle}</p>
      )}

      {/* Snippet Description */}
      <p className="text-xs text-slate-600 mt-2 line-clamp-2 leading-relaxed">
        {card.description}
      </p>

      {/* Footer Meta: Courses & Checklist progress */}
      {(totalCount > 0 || (card.coursePreview && card.coursePreview.length > 0)) && (
        <div className="mt-3 pt-2.5 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          {card.coursePreview && card.coursePreview.length > 0 ? (
            <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
              <BookOpen size={13} className="text-slate-400" />
              <span>{card.coursePreview.length} mata kuliah</span>
            </span>
          ) : (
            <span />
          )}

          {totalCount > 0 && (
            <span
              className={`inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-md ${
                completedCount === totalCount
                  ? "bg-teal-50 text-teal-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              <CheckSquare size={12} />
              <span>
                {completedCount}/{totalCount}
              </span>
            </span>
          )}
        </div>
      )}
    </div>
  );
};

interface ColumnContainerProps {
  column: BoardColumn;
  cards: CardItem[];
  onSelectCard: (card: CardItem) => void;
  onCreateCard: (input: CreateCardInput) => void;
  userStudyProgram?: string;
}

const KanbanColumnContainer: React.FC<ColumnContainerProps> = ({
  column,
  cards,
  onSelectCard,
  onCreateCard,
  userStudyProgram,
}) => {
  const { setNodeRef, isOver } = useDroppable({
    id: column.id,
    data: {
      type: "Column",
      column,
    },
  });

  const [isAdding, setIsAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [description, setDescription] = useState("");
  const [labelName, setLabelName] = useState("");

  const handleSubmitNewCard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    onCreateCard({
      boardId: column.boardId,
      columnId: column.id,
      title,
      subtitle,
      description,
      labelName: labelName.trim() || undefined,
      labelColor: column.boardId === "major" ? "indigo" : "teal",
      checklistItems: [
        "Identifikasi informasi utama terkait kartu ini",
        "Diskusikan atau evaluasi langkah selanjutnya",
      ],
    });

    setTitle("");
    setSubtitle("");
    setDescription("");
    setLabelName("");
    setIsAdding(false);
  };

  return (
    <div
      ref={setNodeRef}
      className={`w-80 shrink-0 flex flex-col rounded-xl bg-slate-100/80 border transition-colors max-h-full ${
        isOver ? "border-indigo-300 bg-indigo-50/40" : "border-slate-200/90"
      }`}
    >
      {/* Column Header */}
      <div className="p-3.5 border-b border-slate-200/70 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold text-slate-800">
              {column.title}
            </h3>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
              {cards.length}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-0.5">{column.subtitle}</p>
        </div>
      </div>

      {/* Cards List */}
      <div className="p-3 flex-1 overflow-y-auto space-y-2.5 min-h-[140px]">
        <SortableContext
          items={cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {cards.map((card) => {
            const isPrimary =
              Boolean(userStudyProgram) &&
              (card.title.toLowerCase().includes(userStudyProgram!.toLowerCase()) ||
                userStudyProgram!.toLowerCase().includes(card.title.toLowerCase()));

            return (
              <SortableKanbanCard
                key={card.id}
                card={card}
                onClick={() => onSelectCard(card)}
                isPrimaryMajor={isPrimary}
              />
            );
          })}
        </SortableContext>

        {cards.length === 0 && !isAdding && (
          <div className="h-28 rounded-lg border border-slate-200/80 bg-white/50 flex items-center justify-center p-4 text-center">
            <p className="text-xs text-slate-400">
              Geser kartu ke kolom ini atau tambahkan kartu baru
            </p>
          </div>
        )}

        {/* Inline Add Card Form */}
        {isAdding && (
          <form
            onSubmit={handleSubmitNewCard}
            className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm space-y-2.5"
          >
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Judul kartu..."
              autoFocus
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Subjudul atau fakultas (opsional)..."
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Catatan atau deskripsi singkat..."
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <input
              type="text"
              value={labelName}
              onChange={(e) => setLabelName(e.target.value)}
              placeholder="Nama label kategori (opsional)..."
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <div className="flex items-center justify-between pt-1">
              <button
                type="submit"
                className="px-3 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-medium hover:bg-indigo-700 transition-colors"
              >
                Simpan Kartu
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X size={15} />
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Column Footer: Clean "+ Tambah Kartu" button */}
      {!isAdding && (
        <div className="p-3 pt-1">
          <button
            type="button"
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white border border-slate-200 text-xs font-medium text-slate-600 hover:text-slate-900 hover:border-slate-300 shadow-sm transition-all"
          >
            <Plus size={15} />
            <span>Tambah Kartu</span>
          </button>
        </div>
      )}
    </div>
  );
};

export const KanbanCanvas: React.FC<KanbanCanvasProps> = ({
  board,
  cards,
  onMoveCard,
  onSelectCard,
  onCreateCard,
  currentUser,
}) => {
  const [activeDragCard, setActiveDragCard] = useState<CardItem | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  const handleDragStart = (event: DragStartEvent) => {
    const card = event.active.data.current?.card as CardItem | undefined;
    if (card) {
      setActiveDragCard(card);
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const activeCard = cards.find((c) => c.id === activeId);
    if (!activeCard) return;

    const isOverColumn = board.columns.some((col) => col.id === overId);
    if (isOverColumn) {
      if (activeCard.columnId !== overId) {
        onMoveCard(activeId, overId);
      }
      return;
    }

    const overCard = cards.find((c) => c.id === overId);
    if (overCard && activeCard.columnId !== overCard.columnId) {
      onMoveCard(activeId, overCard.columnId, overCard.id);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    setActiveDragCard(null);
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);
    if (activeId === overId) return;

    const activeCard = cards.find((c) => c.id === activeId);
    if (!activeCard) return;

    const isOverColumn = board.columns.some((col) => col.id === overId);
    if (isOverColumn) {
      onMoveCard(activeId, overId);
      return;
    }

    const overCard = cards.find((c) => c.id === overId);
    if (overCard) {
      onMoveCard(activeId, overCard.columnId, overCard.id);
    }
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <div className="flex-1 flex flex-col min-h-0 overflow-hidden">
        {board.id === "major" &&
          currentUser?.educationStatus === "mahasiswa" &&
          currentUser.studyProgram && (
            <div className="mx-6 mt-4 p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-blue-950 shrink-0">
              <div className="flex items-center gap-2.5">
                <GraduationCap size={18} className="text-blue-600 shrink-0" />
                <div>
                  <span className="font-bold">
                    Jurusan Aktif Anda: {currentUser.studyProgram}
                  </span>
                  <span className="text-slate-500 font-normal">
                    {" "}
                    &bull; {currentUser.semester || "Semester 1–2"}
                  </span>
                  <p className="text-[11px] text-slate-500 font-normal mt-0.5">
                    Gunakan papan ini untuk mengeksplorasi jalur konsentrasi
                    keahlian, lintas bidang, atau rencana studi lanjut.
                  </p>
                </div>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 shrink-0">
                Mahasiswa Aktif
              </span>
            </div>
          )}

        <div className="flex-1 overflow-x-auto overflow-y-hidden p-6">
          <div className="flex items-start gap-5 h-full min-w-max">
            {board.columns.map((column) => {
              const colCards = BoardController.getCardsByColumn(
                cards,
                board.id,
                column.id
              );
              return (
                <KanbanColumnContainer
                  key={column.id}
                  column={column}
                  cards={colCards}
                  onSelectCard={onSelectCard}
                  onCreateCard={onCreateCard}
                  userStudyProgram={
                    currentUser?.educationStatus === "mahasiswa"
                      ? currentUser.studyProgram
                      : undefined
                  }
                />
              );
            })}
          </div>
        </div>
      </div>

      <DragOverlay>
        {activeDragCard ? (
          <div className="w-80 bg-white rounded-xl border-2 border-indigo-500 p-3.5 shadow-xl rotate-1 opacity-95">
            <h4 className="text-sm font-semibold text-slate-900">
              {activeDragCard.title}
            </h4>
            {activeDragCard.subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">
                {activeDragCard.subtitle}
              </p>
            )}
            <p className="text-xs text-slate-600 mt-2 line-clamp-2">
              {activeDragCard.description}
            </p>
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
};
