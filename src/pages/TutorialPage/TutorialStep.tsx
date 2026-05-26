import type { TutorialStep as TutorialStepType } from '../../constants/tutorialContent';
import { Abacus } from '../../components/Abacus/Abacus';
import { Button } from '../../components/common/Button';
import styles from './TutorialStep.module.css';

interface TutorialStepProps {
  step: TutorialStepType;
  stepIndex: number;
  totalSteps: number;
  onNext: () => void;
  onPrev: () => void;
}

export function TutorialStep({
  step,
  stepIndex,
  totalSteps,
  onNext,
  onPrev,
}: TutorialStepProps) {
  return (
    <div className={styles.wrapper}>
      {/* 金色進捗バー */}
      <div className={styles.progressBar}>
        <div
          className={styles.progressFill}
          style={{ width: `${((stepIndex + 1) / totalSteps) * 100}%` }}
        />
      </div>
      <div className={styles.progress}>
        {stepIndex + 1} / {totalSteps}
      </div>
      <h2 className={styles.title}>{step.title}</h2>
      <p className={styles.description}>{step.description}</p>

      <div className={styles.abacusArea}>
        <Abacus animationStep={step.abacusSnapshot ?? null} />
      </div>

      <div className={styles.navigation}>
        <Button onClick={onPrev} variant="secondary" disabled={stepIndex === 0}>
          ← 前へ
        </Button>
        <Button
          onClick={onNext}
          variant="primary"
          disabled={stepIndex === totalSteps - 1}
        >
          次へ →
        </Button>
      </div>
    </div>
  );
}
