"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  MessageSquareText,
  Compass,
  HeartHandshake,
  Users,
  LogOut,
  Menu,
  Home,
  GraduationCap,
  CreditCard,
  Brain,
  Layers,
} from "lucide-react";
import { BoardId, BoardModel } from "@/models/BoardModel";
import { CardItem } from "@/models/CardModel";
import {
  ChatMessage,
  ScreeningActionCard,
} from "@/models/ChatModel";
import { PsychologistProfile } from "@/models/PsychologistModel";
import { UserProfile, UserContextData } from "@/models/AuthModel";
import { AuthController } from "@/controllers/authController";
import { BoardController, CreateCardInput } from "@/controllers/boardController";
import { MajorController } from "@/controllers/majorController";
import { ChatController } from "@/controllers/chatController";
import { FlashcardModel } from "@/models/FlashcardModel";
import { LearningMethodModel } from "@/models/LearningMethodModel";
import { DailyRecordModel } from "@/models/DailyRecordModel";
import { TeamRoomModel } from "@/models/TeamRoomModel";

// Views
import { Sidebar, ActiveNavView } from "@/views/Sidebar";
import { HomeView } from "@/views/HomeView";
import { KanbanCanvas } from "@/views/KanbanCanvas";
import { CardModal } from "@/views/CardModal";
import { MajorQuizModal } from "@/views/MajorQuizModal";
import { MajorQuizView } from "@/views/MajorQuizView";
import { MajorAIChatView } from "@/views/MajorAIChatView";
import { MentalScreeningAIView } from "@/views/MentalScreeningAIView";
import { FlashcardView } from "@/views/FlashcardView";
import { LearningMethodsView } from "@/views/LearningMethodsView";
import { PsychologistDirectory } from "@/views/PsychologistDirectory";
import { RuangPulihView } from "@/views/RuangPulihView";
import { TeamRoomView } from "@/views/TeamRoomView";
import { LoginSimulationView } from "@/views/LoginSimulationView";
import { UserContextWizardView } from "@/views/UserContextWizardView";

export default function OrbitWorkspacePage() {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [activeNavView, setActiveNavView] = useState<ActiveNavView>("home");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [focusedMajorForAI, setFocusedMajorForAI] = useState<string | null>(null);

  const [cards, setCards] = useState<CardItem[]>([]);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
  const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);
  const [demoResetCount, setDemoResetCount] = useState(0);
  const [isEditingContext, setIsEditingContext] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const hydrate = async () => {
      const [user, loadedCards] = await Promise.all([
        AuthController.getCurrentUser(),
        BoardController.loadInitialCards(),
      ]);
      if (!cancelled) {
        setCurrentUser(user);
        setCards(loadedCards);
        setIsHydrated(true);
      }
    };
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleLoginSuccess = async (user: UserProfile) => {
    setCurrentUser(user);
    setActiveNavView("home");
    const userCards = await BoardController.loadInitialCards();
    setCards(userCards);
  };

  const handleCompleteContext = async (contextData: UserContextData) => {
    if (!currentUser) return;
    const updated = await AuthController.updateContext(currentUser, contextData);
    setCurrentUser(updated);
    setIsEditingContext(false);
    setActiveNavView("home");
  };

  const handleLogout = async () => {
    await AuthController.logout();
    setCurrentUser(null);
  };

  const majorBoardDef = BoardModel.getBoardDefinition("major");
  const selectedCard = cards.find((c) => c.id === selectedCardId) || null;
  const selectedCardColumnTitle = selectedCard
    ? (selectedCard.boardId === "major"
        ? majorBoardDef
        : BoardModel.getBoardDefinition("mental")
      ).columns.find((col) => col.id === selectedCard.columnId)?.title || "Ruang Kerja"
    : "Ruang Kerja";

  const cardCounts = {
    major: cards.filter((c) => c.boardId === "major").length,
    mental: cards.filter((c) => c.boardId === "mental").length,
  };

  // Card Operations delegated to BoardController
  const handleMoveCard = (
    activeCardId: string,
    targetColumnId: string,
    overCardId?: string
  ) => {
    setCards((prev) =>
      BoardController.moveCard(prev, activeCardId, targetColumnId, overCardId)
    );
  };

  const handleCreateCard = (input: CreateCardInput) => {
    setCards((prev) => BoardController.createCard(prev, input));
  };

  const handleUpdateCard = (updated: CardItem) => {
    setCards((prev) => BoardController.updateCard(prev, updated));
  };

  const handleDeleteCard = (cardId: string) => {
    setCards((prev) => BoardController.deleteCard(prev, cardId));
  };

  const handleToggleChecklist = (cardId: string, checklistId: string) => {
    setCards((prev) =>
      BoardController.toggleChecklistItem(prev, cardId, checklistId)
    );
  };

  const handleAddChecklist = (cardId: string, text: string) => {
    setCards((prev) => BoardController.addChecklistItem(prev, cardId, text));
  };

  const handleRemoveChecklist = (cardId: string, checklistId: string) => {
    setCards((prev) =>
      BoardController.removeChecklistItem(prev, cardId, checklistId)
    );
  };

  // RIASEC Quiz Submission
  const handleSubmitQuiz = async (answers: Record<string, string>) => {
    const { updatedCards, result } =
      await MajorController.submitQuizAndCreateCards(cards, answers);
    setCards(updatedCards);
    setActiveNavView("major-kanban");
    return result;
  };

  // Psychologist Referral Booking to Ruang Pulih
  const handleAddReferralToBoard = (psy: PsychologistProfile) => {
    setCards((prev) =>
      BoardController.createCard(prev, {
        boardId: "mental",
        columnId: "col-mental-ref",
        title: `Konseling bersama ${psy.name}`,
        subtitle: `${psy.title} (${psy.schedule})`,
        description: `${psy.bio} Fokus penanganan mencakup ${psy.specialization.join(
          ", "
        )}.`,
        labelName: psy.primaryCategory,
        labelColor: "indigo",
        checklistItems: [
          "Siapkan catatan keluhan utama dan pemicu stres selama perkuliahan",
          `Konfirmasi jadwal sesi: ${psy.schedule}`,
          "Evaluasi perasaan dan langkah tindak lanjut setelah sesi selesai",
        ],
      })
    );
  };

  // Save AI Mental Action Cards to Ruang Pulih
  const handleSaveActionCardsToBoard = (
    messageId: string,
    actionCards: ScreeningActionCard[]
  ) => {
    setCards((prev) =>
      BoardController.convertScreeningActionCardsToBoard(prev, actionCards)
    );
    setActiveNavView("ruang-pulih");
  };

  // When asking AI about a specific major from Kanban card
  const handleAskAIAboutMajor = (majorTitle: string) => {
    setFocusedMajorForAI(majorTitle);
    setActiveNavView("major-ai");
  };

  // Reset Demo Data
  const handleResetDemoData = async () => {
    if (confirm("Pulihkan seluruh data awal dan reset progres di semua modul?")) {
      ChatController.clearMajorHistory();
      ChatController.clearMentalHistory();
      FlashcardModel.resetProgress();
      LearningMethodModel.resetResult();
      const [seedCards] = await Promise.all([
        BoardModel.resetToSeed(),
        DailyRecordModel.resetToSeed(),
        TeamRoomModel.resetToSeed(),
      ]);
      setCards(seedCards);
      setSelectedCardId(null);
      setFocusedMajorForAI(null);
      setDemoResetCount((prev) => prev + 1);
      setActiveNavView("home");
    }
  };

  if (!isHydrated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <p className="text-xs font-medium text-slate-500">
          Memuat ruang kerja ORBIT...
        </p>
      </div>
    );
  }

  // Jika belum login, tampilkan layar simulasi login
  if (!currentUser) {
    return <LoginSimulationView onLoginSuccess={handleLoginSuccess} />;
  }

  // Jika belum melengkapi konteks (atau user klik 'Ubah Konteks'), tampilkan formulir konteks 2 tahap
  if (!currentUser.hasCompletedContext || isEditingContext) {
    return (
      <UserContextWizardView
        user={currentUser}
        onComplete={handleCompleteContext}
        onCancel={
          currentUser.hasCompletedContext
            ? () => setIsEditingContext(false)
            : undefined
        }
      />
    );
  }

  // Header Titles & Taglines per view
  const getViewHeaderMeta = () => {
    switch (activeNavView) {
      case "home":
        return {
          icon: <Home size={18} />,
          title: "Beranda ORBIT",
          tagline: "Pusat ringkasan eksplorasi akademik, teknik belajar, dan kesejahteraan mental",
          badgeColor: "bg-slate-900 text-white",
        };
      case "major-kanban":
        return {
          icon: <Compass size={18} />,
          title: "Eksplorasi Jurusan",
          tagline: "Papan Kanban riset kurikulum, daya tampung, dan pencocokan program studi",
          badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
        };
      case "major-quiz":
        return {
          icon: <Sparkles size={18} />,
          title: "Tes Minat Bakat RIASEC",
          tagline: "Pemetaan 6 dimensi kepribadian Holland untuk rekomendasi Top 3 jurusan kuliah",
          badgeColor: "bg-indigo-50 text-indigo-700 border-indigo-200",
        };
      case "major-ai":
        return {
          icon: <MessageSquareText size={18} />,
          title: "Tanya Jurusan AI",
          tagline: "Konsultasi cerdas perbandingan prodi, kurikulum, karir, dan strategi SNBP/SNBT",
          badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
        };
      case "flashcard":
        return {
          icon: <CreditCard size={18} />,
          title: "Flashcard Mahasiswa",
          tagline: "Kartu 3D teknik belajar, aturan slide presentasi, penulisan ilmiah & prompt AI",
          badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
        };
      case "learning-methods":
        return {
          icon: <GraduationCap size={18} />,
          title: "Metode Belajar",
          tagline: "Kuis diagnostik gaya belajar (Visual, Praktik, Diskusi, Membaca-Struktural) & strategi adaptasi",
          badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
      case "team-room":
        return {
          icon: <Users size={18} />,
          title: "Ruang Tim Mahasiswa",
          tagline: "Ruang kolaborasi proyek terpusat ala Cicle App: Papan Kanban, Diskusi Tim & Hub Dokumen",
          badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
        };
      case "mental-ai":
        return {
          icon: <Brain size={18} />,
          title: "Asisten AI Skrining Mental",
          tagline: "Pendamping refleksi emosional, pemetaan skala PHQ-9 & DASS-21, trauma-informed",
          badgeColor: "bg-teal-50 text-teal-700 border-teal-200",
        };
      case "psychologist-directory":
        return {
          icon: <Users size={18} />,
          title: "Direktori Psikolog & Konselor",
          tagline: "Temukan tenaga profesional berlisensi dan jadwalkan sesi konseling kampus",
          badgeColor: "bg-teal-50 text-teal-700 border-teal-200",
        };
      case "ruang-pulih":
        return {
          icon: <HeartHandshake size={18} />,
          title: "Ruang Pulih & Regulasi Diri",
          tagline: "Latihan box breathing dan papan langkah pemulihan regulasi mandiri",
          badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
        };
    }
  };

  const headerMeta = getViewHeaderMeta();

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-slate-50">
      {/* Area 1: Sidebar Kiri Bergaya SIKADU */}
      <Sidebar
        activeView={activeNavView}
        onSelectView={(v) => {
          setActiveNavView(v);
          if (v !== "major-ai") {
            setFocusedMajorForAI(null);
          }
        }}
        currentUser={currentUser}
        onLogout={handleLogout}
        onResetDemoData={handleResetDemoData}
        cardCounts={cardCounts}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onEditContext={() => setIsEditingContext(true)}
      />

      {/* Area 2: Main Workspace Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Workspace Top Header: Ditampilkan HANYA untuk pilar selain Home */}
        {activeNavView !== "home" && (
          <header className="h-16 shrink-0 bg-white border-b border-slate-200 px-4 md:px-6 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              {/* Hamburger button for mobile */}
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                className="p-2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 md:hidden shrink-0"
                aria-label="Buka navigasi menu"
              >
                <Menu size={20} />
              </button>

              {/* View Icon Badge */}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${headerMeta.badgeColor}`}
              >
                {headerMeta.icon}
              </div>

              {/* View Title & Tagline */}
              <div className="truncate">
                <h2 className="text-sm md:text-base font-bold text-slate-900 truncate">
                  {headerMeta.title}
                </h2>
                <p className="text-[11px] text-slate-500 truncate hidden sm:block">
                  {headerMeta.tagline}
                </p>
              </div>
            </div>

            {/* Quick Header Actions */}
            <div className="flex items-center gap-2 shrink-0">
              {/* In Eksplorasi Jurusan, show dedicated action buttons */}
              {activeNavView === "major-kanban" && (
                <>
                  <button
                    type="button"
                    onClick={() => setIsQuizModalOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 hover:border-slate-300 shadow-2xs transition-all"
                  >
                    <Sparkles size={14} className="text-indigo-600" />
                    <span className="hidden sm:inline">Tes Minat Bakat</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveNavView("major-ai")}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 shadow-2xs transition-all"
                  >
                    <MessageSquareText size={14} />
                    <span>Tanya Jurusan AI</span>
                  </button>
                </>
              )}
            </div>
          </header>
        )}

        {/* View Switcher Container */}
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {activeNavView === "home" && (
            <HomeView
              currentUser={currentUser}
              cards={cards}
              onNavigate={(v) => setActiveNavView(v)}
              onOpenQuizModal={() => setIsQuizModalOpen(true)}
              onOpenMobileMenu={() => setIsMobileMenuOpen(true)}
              resetKey={demoResetCount}
            />
          )}

          {activeNavView === "major-kanban" && (
            <KanbanCanvas
              board={majorBoardDef}
              cards={cards}
              onMoveCard={handleMoveCard}
              onSelectCard={(card) => setSelectedCardId(card.id)}
              onCreateCard={handleCreateCard}
              currentUser={currentUser}
            />
          )}

          {activeNavView === "major-quiz" && (
            <MajorQuizView
              cards={cards}
              onOpenQuizModal={() => setIsQuizModalOpen(true)}
              onNavigateToKanban={() => setActiveNavView("major-kanban")}
            />
          )}

          {activeNavView === "major-ai" && (
            <MajorAIChatView
              initialMajorContext={focusedMajorForAI}
              onClearMajorContext={() => setFocusedMajorForAI(null)}
              onNavigateToQuiz={() => setIsQuizModalOpen(true)}
              onNavigateToKanban={() => setActiveNavView("major-kanban")}
              currentUser={currentUser}
            />
          )}

          {activeNavView === "flashcard" && <FlashcardView />}

          {activeNavView === "learning-methods" && <LearningMethodsView />}

          {activeNavView === "team-room" && <TeamRoomView />}

          {activeNavView === "mental-ai" && (
            <MentalScreeningAIView
              onNavigateToDirectory={() => setActiveNavView("psychologist-directory")}
              onNavigateToRuangPulih={() => setActiveNavView("ruang-pulih")}
              onSaveActionCardsToBoard={handleSaveActionCardsToBoard}
              currentUser={currentUser}
            />
          )}

          {activeNavView === "psychologist-directory" && (
            <PsychologistDirectory
              onAddReferralToBoard={handleAddReferralToBoard}
            />
          )}

          {activeNavView === "ruang-pulih" && (
            <RuangPulihView
              cards={cards}
              onMoveCard={handleMoveCard}
              onSelectCard={(card) => setSelectedCardId(card.id)}
              onCreateCard={handleCreateCard}
            />
          )}
        </div>
      </main>

      {/* Card Detail Modal (Reusable across major and mental boards) */}
      <CardModal
        card={selectedCard}
        columnTitle={selectedCardColumnTitle}
        onClose={() => setSelectedCardId(null)}
        onToggleChecklist={handleToggleChecklist}
        onAddChecklist={handleAddChecklist}
        onRemoveChecklist={handleRemoveChecklist}
        onUpdateCard={handleUpdateCard}
        onDeleteCard={handleDeleteCard}
        onAskAIAboutMajor={handleAskAIAboutMajor}
      />

      {/* RIASEC Major Quiz Modal */}
      <MajorQuizModal
        isOpen={isQuizModalOpen}
        onClose={() => setIsQuizModalOpen(false)}
        onSubmitQuiz={handleSubmitQuiz}
      />
    </div>
  );
}
