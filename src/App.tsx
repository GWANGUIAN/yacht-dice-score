import { useRef, useState } from 'react';
import { useGameState } from './hooks/useGameState';
import Celebration from './components/Celebration/Celebration';
import type { CelebrationEvent, CelebrationKind } from './components/Celebration/Celebration';
import type { ScoreCategory } from './types/game';
import Header from './components/Header/Header';
import PlayerControls from './components/PlayerControls/PlayerControls';
import Scorecard from './components/Scorecard/Scorecard';
import ResetButton from './components/ResetButton/ResetButton';
import GameOver from './components/GameOver/GameOver';
import { calcUpperBonus, isGameComplete } from './utils/scoring';
import './App.css';

export default function App() {
  const { state, setScore, clearScore, renamePlayer, addPlayer, removePlayer, reorderPlayers, resetGame, resetAll } = useGameState();

  const gameComplete = isGameComplete(
    state.scores,
    state.players.map(p => p.id)
  );

  const [celebration, setCelebration] = useState<CelebrationEvent | null>(null);
  const celebrationId = useRef(0);

  const handleSetScore = (playerId: number, category: ScoreCategory, value: number): boolean => {
    const before = state.scores[playerId];
    const ok = setScore(playerId, category, value);
    if (!ok || !before || before[category] === value) return ok;

    const after = { ...before, [category]: value };
    let kind: CelebrationKind | null = null;
    if (category === 'yacht' && value === 50) kind = 'yacht';
    else if (calcUpperBonus(before) === 0 && calcUpperBonus(after) > 0) kind = 'bonus';
    else if (category === 'largeStraight' && value > 0) kind = 'largeStraight';
    else if (category === 'smallStraight' && value > 0) kind = 'smallStraight';
    else if (category === 'fullHouse' && value > 0) kind = 'fullHouse';

    if (kind) {
      const playerName = state.players.find(p => p.id === playerId)?.name ?? '';
      celebrationId.current += 1;
      setCelebration({ id: celebrationId.current, kind, playerName });
    }
    return ok;
  };

  const handleRemoveLastPlayer = () => {
    const lastPlayer = state.players[state.players.length - 1];
    removePlayer(lastPlayer.id);
  };

  return (
    <div className="app">
      <Header />
      <PlayerControls
        playerCount={state.players.length}
        onAddPlayer={addPlayer}
        onRemoveLastPlayer={handleRemoveLastPlayer}
      />
      <Scorecard
        state={state}
        currentTurn={state.currentTurn}
        onSetScore={handleSetScore}
        onClearScore={clearScore}
        onRenamePlayer={renamePlayer}
        onReorderPlayers={reorderPlayers}
      />
      <ResetButton onReset={resetGame} onResetAll={resetAll} />
      {celebration && !gameComplete && (
        <Celebration key={celebration.id} event={celebration} onDone={() => setCelebration(null)} />
      )}
      {gameComplete && (
        <GameOver
          players={state.players}
          scores={state.scores}
          onNewGame={resetGame}
        />
      )}
    </div>
  );
}
