import type { CategoryInfo, UpperCategory, ScoreCategory } from '../types/game';

export const UPPER_BONUS_THRESHOLD = 63;
export const UPPER_BONUS_AMOUNT = 35;
export const MIN_PLAYERS = 1;
export const MAX_PLAYERS = 8;
export const DEFAULT_PLAYERS = 5;

export const UPPER_CATEGORIES: UpperCategory[] = [
  'aces', 'twos', 'threes', 'fours', 'fives', 'sixes'
];

export const LOWER_CATEGORIES: ScoreCategory[] = [
  'choice', 'fourOfAKind', 'fullHouse', 'smallStraight', 'largeStraight', 'yacht'
];

function multiples(n: number, count: number): number[] {
  return Array.from({ length: count + 1 }, (_, i) => i * n);
}

function range(min: number, max: number): number[] {
  return Array.from({ length: max - min + 1 }, (_, i) => min + i);
}

export const CATEGORIES: CategoryInfo[] = [
  { id: 'aces', label: 'Ace', section: 'upper', maxScore: 5, validValues: multiples(1, 5) },
  { id: 'twos', label:  'Two', section: 'upper', maxScore: 10, validValues: multiples(2, 5) },
  { id: 'threes', label: 'Three', section: 'upper', maxScore: 15, validValues: multiples(3, 5) },
  { id: 'fours', label: 'Four', section: 'upper', maxScore: 20, validValues: multiples(4, 5) },
  { id: 'fives', label: 'Five', section: 'upper', maxScore: 25, validValues: multiples(5, 5) },
  { id: 'sixes', label: 'Six', section: 'upper', maxScore: 30, validValues: multiples(6, 5) },
  { id: 'choice', label: 'Choice', section: 'lower', maxScore: 30, validValues: range(0, 30) },
  { id: 'fourOfAKind', label: 'Four of Kind', section: 'lower', maxScore: 30, validValues: range(0, 30) },
  { id: 'fullHouse', label: '풀하우스', section: 'lower', maxScore: 28, validValues: range(0, 28) },
  { id: 'smallStraight', label: 'S 스트레이트', section: 'lower', maxScore: 15, validValues: [0, 15] },
  { id: 'largeStraight', label: 'L 스트레이트', section: 'lower', maxScore: 30, validValues: [0, 30] },
  { id: 'yacht', label: '요트', section: 'lower', maxScore: 50, validValues: [0, 50] },
];

export function getCategoryInfo(id: ScoreCategory): CategoryInfo {
  return CATEGORIES.find(c => c.id === id)!;
}
