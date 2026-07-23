import { Card, Installment } from '../interfaces';

export interface CardDueOccurrence {
  cardId: string;
  cardName: string;
  dueDate: Date;
  amount: number;
  installments: { id: string; description: string; monthlyAmount: number }[];
}

const firstDueOffset = (from: Date, dueDay: number): number => (from.getDate() > dueDay ? 1 : 0);

const dateForMonthOffset = (from: Date, monthOffset: number, day: number): Date => {
  const candidate = new Date(from.getFullYear(), from.getMonth() + monthOffset, 1);
  const daysInMonth = new Date(candidate.getFullYear(), candidate.getMonth() + 1, 0).getDate();
  candidate.setDate(Math.min(day, daysInMonth));
  return candidate;
};

/**
 * Projects each credit card's upcoming due dates forward, repeating monthly for as long as
 * its installments have remaining payments (capped at `monthsAhead`, default a full year).
 */
export const buildNextCardDueTimeline = (
  cards: Card[],
  installments: Installment[],
  monthsAhead = 12,
  from: Date = new Date()
): CardDueOccurrence[] => {
  const creditCards = cards.filter((c) => (c.cardType || 'credit') === 'credit');
  const occurrences: CardDueOccurrence[] = [];

  for (const card of creditCards) {
    const cardInstallments = installments.filter(
      (i) => i.cardId === card.id && i.remainingInstallments > 0
    );
    if (cardInstallments.length === 0) continue;

    const offsetStart = firstDueOffset(from, card.dueDay);

    for (let k = 0; k < monthsAhead; k++) {
      const activeThisCycle = cardInstallments.filter((i) => i.remainingInstallments > k);
      if (activeThisCycle.length === 0) continue;

      const dueDate = dateForMonthOffset(from, offsetStart + k, card.dueDay);
      occurrences.push({
        cardId: card.id,
        cardName: card.name,
        dueDate,
        amount: activeThisCycle.reduce((sum, i) => sum + i.monthlyAmount, 0),
        installments: activeThisCycle.map((i) => ({
          id: i.id,
          description: i.description,
          monthlyAmount: i.monthlyAmount,
        })),
      });
    }
  }

  return occurrences.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
};
