import { useEffect, useRef } from 'react';
import type { ScoreCategory } from '../../types/game';
import { getCategoryInfo } from '../../constants/scoring';
import styles from './ScoreInput.module.css';

interface ScoreInputProps {
  category: ScoreCategory;
  currentValue: number | null;
  onSubmit: (value: number) => void;
  onClear: () => void;
  onClose: () => void;
}

export default function ScoreInput({ category, currentValue, onSubmit, onClear, onClose }: ScoreInputProps) {
  const info = getCategoryInfo(category);
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  const handleOverlayClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (e.target === overlayRef.current) onClose();
  };

  return (
    <div className={styles.overlay} ref={overlayRef} onClick={handleOverlayClick}>
      <div className={styles.modal}>
        <div className={styles.modalHeader}>
          <span className={styles.categoryLabel}>{info.label}</span>
          <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        </div>

        <div className={styles.buttonGrid}>
          {info.validValues.map(v => (
            <button
              key={v}
              className={`${styles.valueBtn} ${v === currentValue ? styles.valueBtnActive : ''} ${v === 0 ? styles.valueBtnZero : ''}`}
              onClick={() => onSubmit(v)}
            >
              {v}
            </button>
          ))}
        </div>

        {currentValue !== null && (
          <button className={styles.clearBtn} onClick={onClear}>
            점수 지우기
          </button>
        )}
      </div>
    </div>
  );
}
