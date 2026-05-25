import type { TimerConfig } from '../../types/abacus';
import styles from './TimerInput.module.css';

interface TimerInputProps {
  config: TimerConfig;
  onChange: (config: TimerConfig) => void;
  disabled?: boolean;
}

export function TimerInput({ config, onChange, disabled = false }: TimerInputProps) {
  const handleChange = (field: keyof TimerConfig, raw: string) => {
    const num = Math.max(0, parseInt(raw, 10) || 0);
    const clamped =
      field === 'hours' ? Math.min(num, 23) :
      field === 'minutes' ? Math.min(num, 59) :
      Math.min(num, 59);
    onChange({ ...config, [field]: clamped });
  };

  return (
    <div className={styles.wrapper}>
      <label className={styles.label}>
        <input
          type="number"
          className={styles.input}
          value={config.hours}
          min={0}
          max={23}
          disabled={disabled}
          onChange={(e) => handleChange('hours', e.target.value)}
        />
        <span className={styles.unit}>時間</span>
      </label>
      <span className={styles.separator}>:</span>
      <label className={styles.label}>
        <input
          type="number"
          className={styles.input}
          value={config.minutes}
          min={0}
          max={59}
          disabled={disabled}
          onChange={(e) => handleChange('minutes', e.target.value)}
        />
        <span className={styles.unit}>分</span>
      </label>
      <span className={styles.separator}>:</span>
      <label className={styles.label}>
        <input
          type="number"
          className={styles.input}
          value={config.seconds}
          min={0}
          max={59}
          disabled={disabled}
          onChange={(e) => handleChange('seconds', e.target.value)}
        />
        <span className={styles.unit}>秒</span>
      </label>
    </div>
  );
}
