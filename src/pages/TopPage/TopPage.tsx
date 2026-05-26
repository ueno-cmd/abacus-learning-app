import type { AppMode } from '../../types/mode';
import styles from './TopPage.module.css';

interface TopPageProps {
  onSelectMode: (mode: AppMode) => void;
}

export function TopPage({ onSelectMode }: TopPageProps) {
  const modes: { mode: AppMode; label: string; description: string; emoji: string }[] = [
    {
      mode: 'tutorial',
      label: 'チュートリアル',
      description: 'たし算・ひき算・かけ算・わり算をステップで学ぼう',
      emoji: '📖',
    },
    {
      mode: 'freePractice',
      label: '自由練習',
      description: 'そろばんを自由に動かして感覚をつかもう',
      emoji: '🎯',
    },
    {
      mode: 'timerPractice',
      label: 'タイマー練習',
      description: '時間を計りながら教科書の問題を解こう',
      emoji: '⏱️',
    },
  ];

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <h1 className={styles.title}>そろばん練習</h1>
        <p className={styles.subtitle}>珠を動かして、算術を学ぼう</p>
      </header>
      <main className={styles.modeList}>
        {modes.map(({ mode, label, description, emoji }) => (
          <button
            key={mode}
            className={styles.modeCard}
            onClick={() => onSelectMode(mode)}
          >
            <span className={styles.modeEmoji}>{emoji}</span>
            <span className={styles.modeLabel}>{label}</span>
            <span className={styles.modeDescription}>{description}</span>
          </button>
        ))}
      </main>
    </div>
  );
}
