import { Abacus } from '../../components/Abacus/Abacus';
import { Button } from '../../components/common/Button';
import styles from './FreePracticePage.module.css';

interface FreePracticePageProps {
  onBack: () => void;
}

export function FreePracticePage({ onBack }: FreePracticePageProps) {
  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Button onClick={onBack} variant="secondary">
          ← トップへ戻る
        </Button>
        <h1 className={styles.title}>自由練習</h1>
      </header>
      <main className={styles.main}>
        <p className={styles.description}>珠をクリック（またはタップ）して動かしてみよう</p>
        <Abacus />
      </main>
    </div>
  );
}
