import { UserPlus, UserMinus } from 'lucide-react';
import { MIN_PLAYERS, MAX_PLAYERS } from '../../constants/scoring';
import styles from './PlayerControls.module.css';

interface PlayerControlsProps {
  playerCount: number;
  onAddPlayer: () => void;
  onRemoveLastPlayer: () => void;
}

export default function PlayerControls({ playerCount, onAddPlayer, onRemoveLastPlayer }: PlayerControlsProps) {
  return (
    <div className={styles.wrapper}>
      <button
        className={styles.btn}
        onClick={onRemoveLastPlayer}
        disabled={playerCount <= MIN_PLAYERS}
        aria-label="플레이어 제거"
      >
        <UserMinus size={14} />
      </button>
      <span className={styles.count}>
        {playerCount}P
      </span>
      <button
        className={styles.btn}
        onClick={onAddPlayer}
        disabled={playerCount >= MAX_PLAYERS}
        aria-label="플레이어 추가"
      >
        <UserPlus size={14} />
      </button>
    </div>
  );
}
