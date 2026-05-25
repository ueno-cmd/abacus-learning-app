import { Timer } from '../../components/Timer/Timer';
import { Abacus } from '../../components/Abacus/Abacus';
import { Button } from '../../components/common/Button';
import styles from './TimerPracticePage.module.css';

interface TimerPracticePageProps {
  onBack: () => void;
}

export function TimerPracticePage({ onBack }: TimerPracticePageProps) {
  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Button onClick={onBack} variant="secondary">
          ← トップへ戻る
        </Button>
        <h1 className={styles.title}>タイマー練習</h1>
      </header>
      <main className={styles.main}>
        <section className={styles.timerSection}>
          <h2 className={styles.sectionTitle}>タイマー</h2>
          <Timer />
        </section>
        <section className={styles.abacusSection}>
          <h2 className={styles.sectionTitle}>そろばん</h2>
          <p className={styles.hint}>教科書の問題を見ながら解いてみよう</p>
          <Abacus />
        </section>
      </main>
    </div>
  );
}
