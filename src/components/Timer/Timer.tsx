import { useTimer, formatTime } from '../../hooks/useTimer';
import { TimerInput } from './TimerInput';
import { Button } from '../common/Button';
import styles from './Timer.module.css';

export function Timer() {
  const { config, setConfig, remaining, isRunning, isFinished, start, pause, reset } =
    useTimer();

  return (
    <div className={styles.wrapper}>
      <TimerInput config={config} onChange={setConfig} disabled={isRunning} />

      <div className={styles.display}>
        <span className={[styles.time, isFinished ? styles.finished : ''].join(' ')}>
          {formatTime(remaining)}
        </span>
      </div>

      {isFinished && (
        <div className={styles.alert} role="alert">
          ⏰ 時間切れ！
        </div>
      )}

      <div className={styles.controls}>
        {!isRunning ? (
          <Button onClick={start} variant="primary">
            {remaining > 0 ? '再開' : 'スタート'}
          </Button>
        ) : (
          <Button onClick={pause} variant="secondary">
            一時停止
          </Button>
        )}
        <Button onClick={reset} variant="secondary">
          リセット
        </Button>
      </div>
    </div>
  );
}
