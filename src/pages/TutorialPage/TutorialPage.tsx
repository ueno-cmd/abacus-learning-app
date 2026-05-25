import { useState } from 'react';
import { TUTORIAL_CHAPTERS } from '../../constants/tutorialContent';
import type { OperationType } from '../../types/problem';
import { TutorialStep } from './TutorialStep';
import { Button } from '../../components/common/Button';
import styles from './TutorialPage.module.css';

interface TutorialPageProps {
  onBack: () => void;
}

export function TutorialPage({ onBack }: TutorialPageProps) {
  const [selectedOperation, setSelectedOperation] = useState<OperationType | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  const chapter = TUTORIAL_CHAPTERS.find((c) => c.operationType === selectedOperation);

  const handleSelectOperation = (op: OperationType) => {
    setSelectedOperation(op);
    setStepIndex(0);
  };

  const handleBack = () => {
    if (selectedOperation) {
      setSelectedOperation(null);
    } else {
      onBack();
    }
  };

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Button onClick={handleBack} variant="secondary">
          ← {selectedOperation ? '演算選択へ' : 'トップへ戻る'}
        </Button>
        <h1 className={styles.title}>
          チュートリアル{chapter ? `：${chapter.label}` : ''}
        </h1>
      </header>

      {!selectedOperation && (
        <main className={styles.chapterList}>
          <p className={styles.lead}>学びたい演算を選んでね</p>
          {TUTORIAL_CHAPTERS.map((ch) => (
            <button
              key={ch.operationType}
              className={styles.chapterCard}
              onClick={() => handleSelectOperation(ch.operationType)}
            >
              <span className={styles.chapterLabel}>{ch.label}</span>
              <span className={styles.chapterCount}>{ch.steps.length}ステップ</span>
            </button>
          ))}
        </main>
      )}

      {chapter && (
        <main className={styles.stepArea}>
          <TutorialStep
            step={chapter.steps[stepIndex]}
            stepIndex={stepIndex}
            totalSteps={chapter.steps.length}
            onNext={() => setStepIndex((i) => Math.min(i + 1, chapter.steps.length - 1))}
            onPrev={() => setStepIndex((i) => Math.max(i - 1, 0))}
          />
        </main>
      )}
    </div>
  );
}
