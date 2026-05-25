import { useState, useEffect, useCallback, useRef } from 'react';
import type { TimerConfig } from '../types/abacus';
import { TIMER_MAX_SECONDS } from '../constants/appConfig';

// TimerConfig（時・分・秒）を合計秒数に変換する。最大値でクランプする
export function configToSeconds(config: TimerConfig): number {
  return Math.min(
    config.hours * 3600 + config.minutes * 60 + config.seconds,
    TIMER_MAX_SECONDS
  );
}

// 合計秒数を "HH:MM:SS" 形式の文字列に変換する
export function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':');
}

// タイマーの状態と操作を提供するカスタムフック
export function useTimer() {
  const [config, setConfig] = useState<TimerConfig>({ hours: 0, minutes: 0, seconds: 0 });
  const [remaining, setRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // isRunning が true の間、1秒ごとに残り時間を減らす
  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          // 残り時間が0になったらタイマーを停止して完了フラグを立てる
          setIsRunning(false);
          setIsFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  // タイマーを開始する。remaining が 0 の場合は config から初期値をセットする
  const start = useCallback(() => {
    if (remaining === 0) {
      const total = configToSeconds(config);
      if (total === 0) return;
      setRemaining(total);
    }
    setIsFinished(false);
    setIsRunning(true);
  }, [config, remaining]);

  // タイマーを一時停止する
  const pause = useCallback(() => {
    setIsRunning(false);
  }, []);

  // タイマーを初期状態にリセットする
  const reset = useCallback(() => {
    setIsRunning(false);
    setIsFinished(false);
    setRemaining(0);
  }, []);

  return { config, setConfig, remaining, isRunning, isFinished, start, pause, reset };
}
