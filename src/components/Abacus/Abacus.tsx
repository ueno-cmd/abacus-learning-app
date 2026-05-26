import { useEffect, useRef } from 'react';
import type { AbacusSnapshot } from '../../types/abacus';
import { useAbacus } from '../../hooks/useAbacus';
import { Column } from './Column';
import styles from './Abacus.module.css';

interface AbacusProps {
  animationStep?: AbacusSnapshot | null;
  onChange?: (value: number) => void;
}

export function Abacus({ animationStep = null, onChange }: AbacusProps) {
  const { state, value, toggleHeavenBead, toggleEarthBead, resetAbacus, applySnapshot } =
    useAbacus();

  // animationStep が null/undefined のときはリセットする
  useEffect(() => {
    if (animationStep) {
      applySnapshot(animationStep);
    } else {
      resetAbacus();
    }
  }, [animationStep, applySnapshot, resetAbacus]);

  // onChange を ref に退避して依存配列から除外し、無限ループを防止する
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });
  useEffect(() => {
    onChangeRef.current?.(value);
  }, [value]);

  const digitLabels = ['一', '十', '百', '千', '万'];

  return (
    <div className={styles.wrapper}>
      <div className={styles.frame}>
        {state.map((columnState, columnIndex) => (
          <Column
            key={columnIndex}
            columnState={columnState}
            columnIndex={columnIndex}
            targetSnapshot={animationStep}
            onToggleHeavenBead={toggleHeavenBead}
            onToggleEarthBead={toggleEarthBead}
          />
        )).reverse()}
      </div>

      <div className={styles.digitLabels}>
        {[...digitLabels].reverse().map((label, i) => (
          <span key={i} className={styles.digitLabel}>{label}</span>
        ))}
      </div>

      <div className={styles.valueDisplay}>
        <span className={styles.valueLabel}>現在の値：</span>
        <span className={styles.value}>{value.toLocaleString()}</span>
      </div>

      <div className={styles.resetArea}>
        <button className={styles.resetButton} onClick={resetAbacus}>
          リセット
        </button>
      </div>
    </div>
  );
}
