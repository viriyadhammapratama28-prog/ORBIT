import { BoardId, BoardModel } from "@/models/BoardModel";
import { CardItem, CardLabel, ChecklistItem, LabelColor } from "@/models/CardModel";
import { ScreeningActionCard } from "@/models/ChatModel";

export interface CreateCardInput {
  boardId: BoardId;
  columnId: string;
  title: string;
  subtitle?: string;
  description: string;
  labelName?: string;
  labelColor?: LabelColor;
  checklistItems?: string[];
  matchPercentage?: number;
  coursePreview?: string[];
}

export class BoardController {
  static async loadInitialCards(): Promise<CardItem[]> {
    return BoardModel.getCards();
  }

  static getCardsByColumn(cards: CardItem[], boardId: BoardId, columnId: string): CardItem[] {
    return cards
      .filter((c) => c.boardId === boardId && c.columnId === columnId)
      .sort((a, b) => a.order - b.order);
  }

  static createCard(cards: CardItem[], input: CreateCardInput, persist = true): CardItem[] {
    const cleanTitle = input.title.trim();
    if (!cleanTitle) return cards;

    const columnCards = this.getCardsByColumn(cards, input.boardId, input.columnId);
    const nextOrder = columnCards.length;

    const labels: CardLabel[] = input.labelName
      ? [
        {
          id: `lbl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          text: input.labelName.trim(),
          color: input.labelColor || "indigo",
        },
      ]
      : [];

    const checklist: ChecklistItem[] = (input.checklistItems || [])
      .map((item) => item.trim())
      .filter(Boolean)
      .map((text, idx) => ({
        id: `chk-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        text,
        completed: false,
      }));

    const newCard: CardItem = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      boardId: input.boardId,
      columnId: input.columnId,
      title: cleanTitle,
      subtitle: input.subtitle?.trim() || undefined,
      description: input.description.trim() || "Belum ada deskripsi rinci.",
      matchPercentage: input.matchPercentage,
      coursePreview: input.coursePreview,
      labels,
      checklist,
      order: nextOrder,
      createdAt: new Date().toISOString(),
    };

    const updated = [...cards, newCard];
    if (persist) {
      void BoardModel.saveCards(updated);
    }
    return updated;
  }

  static updateCard(cards: CardItem[], updatedCard: CardItem): CardItem[] {
    const updated = cards.map((c) => (c.id === updatedCard.id ? updatedCard : c));
    BoardModel.saveCards(updated);
    return updated;
  }

  static deleteCard(cards: CardItem[], cardId: string): CardItem[] {
    const updated = cards.filter((c) => c.id !== cardId);
    BoardModel.saveCards(updated);
    return updated;
  }

  static toggleChecklistItem(cards: CardItem[], cardId: string, checklistId: string): CardItem[] {
    const updated = cards.map((card) => {
      if (card.id !== cardId) return card;
      return {
        ...card,
        checklist: card.checklist.map((item) =>
          item.id === checklistId ? { ...item, completed: !item.completed } : item
        ),
      };
    });
    BoardModel.saveCards(updated);
    return updated;
  }

  static addChecklistItem(cards: CardItem[], cardId: string, text: string): CardItem[] {
    const clean = text.trim();
    if (!clean) return cards;

    const updated = cards.map((card) => {
      if (card.id !== cardId) return card;
      const newItem: ChecklistItem = {
        id: `chk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        text: clean,
        completed: false,
      };
      return {
        ...card,
        checklist: [...card.checklist, newItem],
      };
    });
    BoardModel.saveCards(updated);
    return updated;
  }

  static removeChecklistItem(cards: CardItem[], cardId: string, checklistId: string): CardItem[] {
    const updated = cards.map((card) => {
      if (card.id !== cardId) return card;
      return {
        ...card,
        checklist: card.checklist.filter((item) => item.id !== checklistId),
      };
    });
    BoardModel.saveCards(updated);
    return updated;
  }

  /**
   * Handles drag-and-drop card movement across or within columns.
   */
  static moveCard(
    cards: CardItem[],
    activeCardId: string,
    targetColumnId: string,
    overCardId?: string
  ): CardItem[] {
    const activeCard = cards.find((c) => c.id === activeCardId);
    if (!activeCard) return cards;

    const boardId = activeCard.boardId;
    const sourceColumnId = activeCard.columnId;

    // Separate cards not in the affected columns
    const unaffectedCards = cards.filter(
      (c) =>
        c.boardId !== boardId ||
        (c.columnId !== sourceColumnId && c.columnId !== targetColumnId)
    );

    if (sourceColumnId === targetColumnId) {
      const colCards = this.getCardsByColumn(cards, boardId, sourceColumnId);
      const oldIndex = colCards.findIndex((c) => c.id === activeCardId);
      const newIndex = overCardId
        ? colCards.findIndex((c) => c.id === overCardId)
        : colCards.length - 1;

      if (oldIndex === -1 || newIndex === -1 || oldIndex === newIndex) {
        return cards;
      }

      const reordered = [...colCards];
      const [moved] = reordered.splice(oldIndex, 1);
      reordered.splice(newIndex, 0, moved);

      const normalized = reordered.map((c, idx) => ({ ...c, order: idx }));
      const result = [...unaffectedCards, ...normalized];
      BoardModel.saveCards(result);
      return result;
    } else {
      const sourceCards = this.getCardsByColumn(cards, boardId, sourceColumnId)
        .filter((c) => c.id !== activeCardId)
        .map((c, idx) => ({ ...c, order: idx }));

      const targetCards = this.getCardsByColumn(cards, boardId, targetColumnId);
      const insertIndex = overCardId
        ? targetCards.findIndex((c) => c.id === overCardId)
        : targetCards.length;

      const movedCard: CardItem = {
        ...activeCard,
        columnId: targetColumnId,
      };

      const updatedTarget = [...targetCards];
      if (insertIndex >= 0 && insertIndex <= updatedTarget.length) {
        updatedTarget.splice(insertIndex, 0, movedCard);
      } else {
        updatedTarget.push(movedCard);
      }

      const normalizedTarget = updatedTarget.map((c, idx) => ({ ...c, order: idx }));
      const result = [...unaffectedCards, ...sourceCards, ...normalizedTarget];
      BoardModel.saveCards(result);
      return result;
    }
  }

  /**
   * Converts AI screening action_cards into actual Kanban cards in "Ruang Pulih".
   */
  static convertScreeningActionCardsToBoard(
    cards: CardItem[],
    actionCards: ScreeningActionCard[]
  ): CardItem[] {
    let workingCards = [...cards];

    const columnMap: Record<string, { colId: string; color: LabelColor }> = {
      "Keluhan & Pemicu": { colId: "col-mental-trigger", color: "amber" },
      "Langkah Mandiri": { colId: "col-mental-self", color: "teal" },
      "Rujukan Psikolog": { colId: "col-mental-ref", color: "indigo" },
    };

    actionCards.forEach((ac) => {
      const target = columnMap[ac.target_column] || {
        colId: "col-mental-self",
        color: "teal" as LabelColor,
      };

      workingCards = this.createCard(
        workingCards,
        {
          boardId: "mental",
          columnId: target.colId,
          title: ac.title,
          subtitle: ac.subtitle,
          description: ac.description,
          labelName: ac.label,
          labelColor: target.color,
          checklistItems: ac.checklist,
        },
        false
      );
    });

    void BoardModel.saveCards(workingCards);
    return workingCards;
  }
}
