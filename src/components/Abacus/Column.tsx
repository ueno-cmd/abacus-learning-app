import type { ColumnState, AbacusSnapshot } from '../../types/abacus';
import { Bead } from './Bead';
import styles from './Column.module.css';

interface ColumnProps {
  columnState: ColumnState;
  columnIndex: number;
  targetSnapshot: AbacusSnapshot | null;
  onToggleHeavenBead: (columnIndex: number) => void;
  onToggleEarthBead: (columnIndex: number, beadIndex: number) => void;
}

export function Column({
  columnState,
  columnIndex,
  targetSnapshot,
  onToggleHeavenBead,
  onToggleEarthBead,
}: ColumnProps) {
  const targetColumn = targetSnapshot?.[columnIndex] ?? null;

  const isHeavenHighlighted =
    targetColumn !== null &&
    targetColumn.heavenBead.isActive !== columnState.heavenBead.isActive;

  return (
    <div className={styles.column}>
      <div className={styles.heavenArea}>
        <Bead
          type="heaven"
          isActive={columnState.heavenBead.isActive}
          isHighlighted={isHeavenHighlighted}
          onClick={() => onToggleHeavenBead(columnIndex)}
        />
      </div>

      <div className={styles.beam} />

      <div className={styles.earthArea}>
        {columnState.earthBeads.map((bead, beadIndex) => {
          const isEarthHighlighted =
            targetColumn !== null &&
            targetColumn.earthBeads[beadIndex].isActive !== bead.isActive;
          return (
            <Bead
              key={beadIndex}
              type="earth"
              isActive={bead.isActive}
              isHighlighted={isEarthHighlighted}
              onClick={() => onToggleEarthBead(columnIndex, beadIndex)}
            />
          );
        })}
      </div>
    </div>
  );
}
