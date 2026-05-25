import styles from './Bead.module.css';

interface BeadProps {
  isActive: boolean;
  isHighlighted: boolean;
  onClick: () => void;
  type: 'heaven' | 'earth';
}

export function Bead({ isActive, isHighlighted, onClick, type }: BeadProps) {
  return (
    <div
      className={[
        styles.bead,
        styles[type],
        isActive ? styles.active : styles.inactive,
        isHighlighted ? styles.highlighted : '',
      ].join(' ')}
      onClick={onClick}
      role="button"
      aria-pressed={isActive}
    />
  );
}
