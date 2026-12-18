import { useGameState } from './hooks/useGameState';
import Header from './components/Header/Header';
import PlayerControls from './components/PlayerControls/PlayerControls';
import Scorecard from './components/Scorecard/Scorecard';
import ResetButton from './components/ResetButton/ResetButton';
import GameOver from './components/GameOver/GameOver';
import { isGameComplete } from './utils/scoring';
import './App.css';

export default function App() {
  const { state, setScore, clearScore, renamePlayer, addPlayer, removePlayer, reorderPlayers, resetGame, resetAll } = useGameState();

  const gameComplete = isGameComplete(
    state.scores,
    state.players.map(p => p.id)
  );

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
        onSetScore={setScore}
        onClearScore={clearScore}
        onRenamePlayer={renamePlayer}
        onReorderPlayers={reorderPlayers}
      />
      <ResetButton onReset={resetGame} onResetAll={resetAll} />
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
