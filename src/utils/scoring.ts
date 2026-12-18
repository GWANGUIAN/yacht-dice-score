import type { PlayerScores, ScoreCategory } from '../types/game';
import { CATEGORIES, UPPER_BONUS_THRESHOLD, UPPER_BONUS_AMOUNT, UPPER_CATEGORIES } from '../constants/scoring';

export function calcUpperSubtotal(scores: PlayerScores): number {
  return UPPER_CATEGORIES.reduce((sum, cat) => sum + (scores[cat] ?? 0), 0);
}

export function calcUpperBonus(scores: PlayerScores): number {
  return calcUpperSubtotal(scores) >= UPPER_BONUS_THRESHOLD ? UPPER_BONUS_AMOUNT : 0;
}

export function calcUpperTotal(scores: PlayerScores): number {
  return calcUpperSubtotal(scores) + calcUpperBonus(scores);
}

export function calcLowerSubtotal(scores: PlayerScores): number {
  return CATEGORIES
    .filter(c => c.section === 'lower')
    .reduce((sum, cat) => sum + (scores[cat.id] ?? 0), 0);
}

export function calcGrandTotal(scores: PlayerScores): number {
  return calcUpperTotal(scores) + calcLowerSubtotal(scores);
}

export function validateScore(categoryId: ScoreCategory, value: number): boolean {
  const info = CATEGORIES.find(c => c.id === categoryId);
  if (!info) return false;
  return info.validValues.includes(value);
}

export function isGameComplete(scores: Record<number, PlayerScores>, playerIds: number[]): boolean {
  return playerIds.every(id =>
    CATEGORIES.every(cat => scores[id]?.[cat.id] !== null && scores[id]?.[cat.id] !== undefined)
  );
}

export function createEmptyScores(): PlayerScores {
  const scores: Partial<PlayerScores> = {};
  CATEGORIES.forEach(cat => { scores[cat.id] = null; });
  return scores as PlayerScores;
}
