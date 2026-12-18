import { useEffect } from 'react';
import type { GameState, Player, ScoreCategory } from '../types/game';
import { useLocalStorage } from './useLocalStorage';
import { createEmptyScores, validateScore } from '../utils/scoring';
import { DEFAULT_PLAYERS, MAX_PLAYERS, MIN_PLAYERS } from '../constants/scoring';

function createInitialState(): GameState {
  const players: Player[] = Array.from({ length: DEFAULT_PLAYERS }, (_, i) => ({
    id: i,
    name: `플레이어 ${i + 1}`,
  }));

  const scores: GameState['scores'] = {};
  players.forEach(p => { scores[p.id] = createEmptyScores(); });

  return { players, scores, currentTurn: 0, nextPlayerId: DEFAULT_PLAYERS };
}

export function useGameState() {
  const [state, setState] = useLocalStorage<GameState>('yacht-dice-scorecard', createInitialState());

  // Migrate old state that lacks nextPlayerId
  useEffect(() => {
    if (state.nextPlayerId === undefined) {
      const maxId = Math.max(...state.players.map(p => p.id), -1);
      setState(prev => ({ ...prev, nextPlayerId: maxId + 1 }));
    }
  }, []);

  const setScore = (playerId: number, category: ScoreCategory, value: number): boolean => {
    if (!validateScore(category, value)) return false;

    setState(prev => {
      const playerIndex = prev.players.findIndex(p => p.id === playerId);
      const nextIndex = (playerIndex + 1) % prev.players.length;
      const nextTurn = prev.players[nextIndex].id;

      return {
        ...prev,
        scores: {
          ...prev.scores,
          [playerId]: {
            ...prev.scores[playerId],
            [category]: value,
          },
        },
        currentTurn: nextTurn,
      };
    });
    return true;
  };

  const clearScore = (playerId: number, category: ScoreCategory) => {
    setState(prev => ({
      ...prev,
      scores: {
        ...prev.scores,
        [playerId]: {
          ...prev.scores[playerId],
          [category]: null,
        },
      },
    }));
  };

  const renamePlayer = (playerId: number, name: string) => {
    setState(prev => {
      const index = prev.players.findIndex(p => p.id === playerId);
      return {
        ...prev,
        players: prev.players.map(p =>
          p.id === playerId ? { ...p, name: name.trim() || `플레이어 ${index + 1}` } : p
        ),
      };
    });
  };

  const addPlayer = () => {
    setState(prev => {
      if (prev.players.length >= MAX_PLAYERS) return prev;

      const newId = prev.nextPlayerId;
      const newPlayer: Player = {
        id: newId,
        name: `플레이어 ${prev.players.length + 1}`,
      };

      return {
        ...prev,
        players: [...prev.players, newPlayer],
        scores: {
          ...prev.scores,
          [newId]: createEmptyScores(),
        },
        nextPlayerId: newId + 1,
      };
    });
  };

  const removePlayer = (playerId: number) => {
    setState(prev => {
      if (prev.players.length <= MIN_PLAYERS) return prev;

      const newPlayers = prev.players.filter(p => p.id !== playerId);
      const newScores = { ...prev.scores };
      delete newScores[playerId];

      let newTurn = prev.currentTurn;
      if (newTurn === playerId) {
        const oldIndex = prev.players.findIndex(p => p.id === playerId);
        const nextIndex = oldIndex % newPlayers.length;
        newTurn = newPlayers[nextIndex].id;
      }

      return {
        ...prev,
        players: newPlayers,
        scores: newScores,
        currentTurn: newTurn,
      };
    });
  };

  const resetGame = () => {
    setState(prev => {
      const scores: GameState['scores'] = {};
      prev.players.forEach(p => { scores[p.id] = createEmptyScores(); });
      return {
        ...prev,
        scores,
        currentTurn: prev.players[0].id,
      };
    });
  };

  const reorderPlayers = (orderedIds: number[]) => {
    setState(prev => {
      const playerMap = new Map(prev.players.map(p => [p.id, p]));
      const newPlayers = orderedIds.map(id => playerMap.get(id)!).filter(Boolean);
      return { ...prev, players: newPlayers };
    });
  };

  const resetAll = () => {
    setState(createInitialState());
  };

  return { state, setScore, clearScore, renamePlayer, addPlayer, removePlayer, reorderPlayers, resetGame, resetAll };
}
