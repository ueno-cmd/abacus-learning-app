import type { KeyboardEvent } from 'react';
import styles from './Bead.module.css';

interface BeadProps {
  isActive: boolean;
  isHighlighted: boolean;
  onClick: () => void;
  type: 'heaven' | 'earth';
  label: string;
}

export function Bead({ isActive, isHighlighted, onClick, type, label }: BeadProps) {
  function handleKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  }

  return (
    <div
      className={[
        styles.bead,
        styles[type],
        isActive ? styles.active : styles.inactive,
        isHighlighted ? styles.highlighted : '',
      ].join(' ')}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      role="button"
      aria-pressed={isActive}
      aria-label={label}
      tabIndex={0}
    />
  );
}
