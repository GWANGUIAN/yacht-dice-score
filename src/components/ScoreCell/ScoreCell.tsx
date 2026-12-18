import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { ScoreCategory } from '../../types/game';
import ScoreInput from '../ScoreInput/ScoreInput';
import styles from './ScoreCell.module.css';

interface ScoreCellProps {
  category: ScoreCategory;
  value: number | null;
  section: 'upper' | 'lower';
  isActive: boolean;
  onSetScore: (value: number) => boolean;
  onClearScore: () => void;
}

export default function ScoreCell({ category, value, section, isActive, onSetScore, onClearScore }: ScoreCellProps) {
  const [editing, setEditing] = useState(false);

  const handleSubmit = (val: number) => {
    if (onSetScore(val)) {
      setEditing(false);
    }
  };

  const handleClear = () => {
    onClearScore();
    setEditing(false);
  };

  return (
    <td
      className={`${styles.cell} ${styles[section]} ${value !== null ? styles.filled : styles.empty} ${isActive ? styles.active : ''}`}
      onClick={() => setEditing(true)}
    >
      {value !== null ? (
        <span className={styles.value}>{value}</span>
      ) : (
        <span className={styles.dash}>—</span>
      )}
      {editing && createPortal(
        <ScoreInput
          category={category}
          currentValue={value}
          onSubmit={handleSubmit}
          onClear={handleClear}
          onClose={() => setEditing(false)}
        />,
        document.body
      )}
    </td>
  );
}
