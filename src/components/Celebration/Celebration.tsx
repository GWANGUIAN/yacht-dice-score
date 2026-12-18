import { useEffect } from 'react';
import confetti from 'canvas-confetti';
import styles from './Celebration.module.css';

export type CelebrationKind = 'yacht' | 'bonus' | 'largeStraight' | 'smallStraight' | 'fullHouse';

export interface CelebrationEvent {
  id: number;
  kind: CelebrationKind;
  playerName: string;
}

const CONFIG: Record<CelebrationKind, { title: string; sub: string; tone: 'green' | 'purple' | 'gold'; duration: number }> = {
  yacht: { title: 'YACHT!!', sub: '+50', tone: 'gold', duration: 2600 },
  bonus: { title: 'BONUS!', sub: '+35', tone: 'green', duration: 2000 },
  largeStraight: { title: 'L STRAIGHT', sub: '+30', tone: 'purple', duration: 1700 },
  smallStraight: { title: 'S STRAIGHT', sub: '+15', tone: 'purple', duration: 1500 },
  fullHouse: { title: 'FULL HOUSE', sub: '', tone: 'purple', duration: 1500 },
};

const COLORS = ['#39ff14', '#5fff3a', '#b829dd', '#d052ff', '#ffffff'];

function reducedMotion() {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

interface CelebrationProps {
  event: CelebrationEvent;
  onDone: () => void;
}

export default function Celebration({ event, onDone }: CelebrationProps) {
  const cfg = CONFIG[event.kind];

  useEffect(() => {
    if (!reducedMotion()) {
      if (event.kind === 'yacht') {
        const end = Date.now() + 1500;
        const frame = () => {
          confetti({ particleCount: 6, angle: 60, spread: 70, origin: { x: 0, y: 0.8 }, colors: ['#ffd700', '#fff4a3', ...COLORS] });
          confetti({ particleCount: 6, angle: 120, spread: 70, origin: { x: 1, y: 0.8 }, colors: ['#ffd700', '#fff4a3', ...COLORS] });
          if (Date.now() < end) requestAnimationFrame(frame);
        };
        frame();
        confetti({ particleCount: 160, spread: 120, startVelocity: 45, origin: { y: 0.55 }, colors: ['#ffd700', '#fff4a3', ...COLORS] });
      } else if (event.kind === 'bonus') {
        confetti({ particleCount: 90, spread: 90, origin: { y: 0.6 }, colors: COLORS });
      } else {
        confetti({ particleCount: 40, spread: 60, startVelocity: 30, origin: { y: 0.65 }, colors: COLORS, scalar: 0.8 });
      }
    }
    const t = window.setTimeout(onDone, cfg.duration);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event.id]);

  return (
    <div className={`${styles.layer} ${event.kind === 'yacht' ? styles.flash : ''}`} onClick={onDone} aria-live="polite">
      <div className={`${styles.banner} ${styles[cfg.tone]}`} style={{ animationDuration: `${cfg.duration}ms` }}>
        <p className={styles.player}>{event.playerName}</p>
        <p className={styles.title}>
          {cfg.title.split('').map((ch, i) => (
            <span key={i} className={styles.char} style={{ animationDelay: `${i * 45}ms` }}>{ch === ' ' ? '\u00a0' : ch}</span>
          ))}
        </p>
        {cfg.sub && <p className={styles.sub}>{cfg.sub}</p>}
      </div>
    </div>
  );
}
