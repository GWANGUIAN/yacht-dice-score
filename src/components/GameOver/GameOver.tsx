import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import type { Player, PlayerScores } from '../../types/game';
import { calcGrandTotal } from '../../utils/scoring';
import styles from './GameOver.module.css';

interface GameOverProps {
  players: Player[];
  scores: Record<number, PlayerScores>;
  onNewGame: () => void;
}

export default function GameOver({ players, scores, onNewGame }: GameOverProps) {
  const ranked = players
    .map(p => ({ ...p, total: calcGrandTotal(scores[p.id]) }))
    .sort((a, b) => b.total - a.total);

  const winner = ranked[0];

  useEffect(() => {
    const duration = 3000;
    const end = Date.now() + duration;

    const frame = () => {
      confetti({
        particleCount: 3,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors: ['#39ff14', '#5fff3a', '#b829dd', '#d052ff', '#ffffff'],
      });
      confetti({
        particleCount: 3,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors: ['#39ff14', '#5fff3a', '#b829dd', '#d052ff', '#ffffff'],
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    };

    frame();

    // Big burst at start
    confetti({
      particleCount: 100,
      spread: 100,
      origin: { y: 0.6 },
      colors: ['#39ff14', '#5fff3a', '#b829dd', '#d052ff', '#ffffff'],
    });
  }, []);

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.trophy}>🏆</div>
        <h1 className={styles.title}>GAME OVER</h1>

        <div className={styles.winnerCard}>
          <p className={styles.winnerLabel}>우승</p>
          <p className={styles.winnerName}>{winner.name}</p>
          <p className={styles.winnerScore}>
            {winner.total}
            <span className={styles.scoreSuffix}>점</span>
          </p>
        </div>

        {ranked.length > 1 && (
          <div className={styles.rankings}>
            {ranked.slice(1).map((p, i) => (
              <div key={p.id} className={styles.rankItem}>
                <p className={styles.rankPosition}>{i + 2}위</p>
                <p className={styles.rankName}>{p.name}</p>
                <p className={styles.rankScore}>{p.total}</p>
              </div>
            ))}
          </div>
        )}

        <button className={styles.newGameBtn} onClick={onNewGame}>
          새 게임
        </button>
      </div>
    </div>
  );
}
