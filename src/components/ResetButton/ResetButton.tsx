import { useState } from 'react';
import styles from './ResetButton.module.css';

interface ResetButtonProps {
  onReset: () => void;
  onResetAll: () => void;
}

export default function ResetButton({ onReset, onResetAll }: ResetButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  return (
    <div className={styles.wrapper}>
      {!showConfirm ? (
        <button className={styles.resetBtn} onClick={() => setShowConfirm(true)}>
          새 게임
        </button>
      ) : (
        <div className={styles.confirm}>
          <p className={styles.confirmText}>정말 초기화하시겠습니까?</p>
          <div className={styles.confirmButtons}>
            <button
              className={styles.confirmYes}
              onClick={() => { onReset(); setShowConfirm(false); }}
            >
              점수만 초기화
            </button>
            <button
              className={styles.confirmYesAll}
              onClick={() => { onResetAll(); setShowConfirm(false); }}
            >
              전체 초기화
            </button>
            <button
              className={styles.confirmNo}
              onClick={() => setShowConfirm(false)}
            >
              취소
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
