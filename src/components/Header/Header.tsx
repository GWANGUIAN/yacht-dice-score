import { Dice5 } from 'lucide-react';
import styles from './Header.module.css';

export default function Header() {
  return (
    <header className={styles.header}>
      <h1 className={styles.title}>
        <Dice5 className={styles.dice} size={44} />
        요트 스코어카드
      </h1>
      <p className={styles.subtitle}>Yacht Dice Scorecard</p>
    </header>
  );
}
