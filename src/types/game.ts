export type UpperCategory = 'aces' | 'twos' | 'threes' | 'fours' | 'fives' | 'sixes';

export type LowerCategory = 'choice' | 'fourOfAKind' | 'fullHouse' | 'smallStraight' | 'largeStraight' | 'yacht';

export type ScoreCategory = UpperCategory | LowerCategory;

export interface Player {
  id: number;
  name: string;
}

export type PlayerScores = Record<ScoreCategory, number | null>;

export interface GameState {
  players: Player[];
  scores: Record<number, PlayerScores>;
  currentTurn: number;
  nextPlayerId: number;
}

export interface CategoryInfo {
  id: ScoreCategory;
  label: string;
  section: 'upper' | 'lower';
  maxScore: number;
  validValues: number[];
}
