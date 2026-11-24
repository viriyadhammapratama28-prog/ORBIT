"use client";

import React, { useState, useEffect } from "react";
import {
  HeartHandshake,
  Wind,
  Play,
  Square,
} from "lucide-react";
import { BoardDefinition, BoardModel } from "@/models/BoardModel";
import { CardItem } from "@/models/CardModel";
import { CreateCardInput } from "@/controllers/boardController";
import { KanbanCanvas } from "@/views/KanbanCanvas";

interface RuangPulihViewProps {
  cards: CardItem[];
  onMoveCard: (
    activeCardId: string,
    targetColumnId: string,
    overCardId?: string
  ) => void;
  onSelectCard: (card: CardItem) => void;
  onCreateCard: (input: CreateCardInput) => void;
}

export const RuangPulihView: React.FC<RuangPulihViewProps> = ({
  cards,
  onMoveCard,
  onSelectCard,
  onCreateCard,
}) => {
  const mentalBoardDef = BoardModel.getBoardDefinition("mental");

  // Box Breathing Exercise State (4-4-4-4)
  const [isBreathingActive, setIsBreathingActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<
    "Inhale" | "Hold1" | "Exhale" | "Hold2"
  >("Inhale");
  const [breathSeconds, setBreathSeconds] = useState(4);

  // Breathing interval timer
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isBreathingActive) {
      interval = setInterval(() => {
        setBreathSeconds((prev) => {
          if (prev > 1) {
            return prev - 1;
          }

          // Cycle to next phase
          setBreathPhase((currentPhase) => {
            if (currentPhase === "Inhale") return "Hold1";
            if (currentPhase === "Hold1") return "Exhale";
            if (currentPhase === "Exhale") return "Hold2";
            return "Inhale";
          });
          return 4;
        });
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isBreathingActive]);

  const getPhaseInstruction = () => {
    switch (breathPhase) {
      case "Inhale":
        return "Tarik Napas Perlahan (4 detik)";
      case "Hold1":
        return "Tahan Napas Penuh (4 detik)";
      case "Exhale":
        return "Hembuskan Napas Panjang (4 detik)";
      case "Hold2":
        return "Tahan Kosong dan Rileks (4 detik)";
    }
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
      {/* Top Interactive Health Panel: Breathing & Mindfulness */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 shrink-0">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {/* Interactive Box Breathing Widget */}
          <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-teal-50/70 border border-teal-200/80 w-full">
            <div className="w-10 h-10 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Wind
                size={20}
                className={isBreathingActive ? "animate-pulse" : ""}
              />
            </div>

            <div className="flex-1 min-w-0 pr-2">
              <div className="flex items-center gap-2">
                <p className="text-[11px] font-bold text-teal-950 uppercase tracking-tight">
                  Latihan Box Breathing (4-4-4-4)
                </p>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-teal-100/80 text-teal-800 font-semibold hidden md:inline-block">
                  Regulasi Saraf Vagus
                </span>
              </div>
              {isBreathingActive ? (
                <p className="text-xs font-bold text-teal-700 mt-0.5">
                  {getPhaseInstruction()}:{" "}
                  <span className="text-base text-teal-900 font-extrabold">
                    {breathSeconds}s
                  </span>
                </p>
              ) : (
                <p className="text-xs text-teal-800/90 mt-0.5 truncate">
                  Tarik napas, tahan, hembuskan, dan jeda masing-masing 4 detik untuk meredakan ketegangan.
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                setIsBreathingActive((prev) => !prev);
                setBreathSeconds(4);
                setBreathPhase("Inhale");
              }}
              className={`p-2.5 rounded-xl text-xs font-bold transition-all shrink-0 ${
                isBreathingActive
                  ? "bg-rose-600 text-white hover:bg-rose-700 shadow-2xs"
                  : "bg-teal-700 text-white hover:bg-teal-800 shadow-2xs"
              }`}
            >
              {isBreathingActive ? (
                <div className="flex items-center gap-1.5 px-1">
                  <Square size={13} />
                  <span>Berhenti</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-1.5">
                  <Play size={13} />
                  <span>Mulai Latihan</span>
                </div>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Main Kanban Board: Ruang Pulih */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <KanbanCanvas
          board={mentalBoardDef}
          cards={cards}
          onMoveCard={onMoveCard}
          onSelectCard={onSelectCard}
          onCreateCard={onCreateCard}
        />
      </div>
    </div>
  );
};
