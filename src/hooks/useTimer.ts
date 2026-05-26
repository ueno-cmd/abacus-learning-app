import { useReducer, useEffect, useCallback, useRef } from 'react';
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

type TimerState = {
  config: TimerConfig;
  remaining: number;
  isRunning: boolean;
  isFinished: boolean;
  total: number;
  startedAt: number | null;
};

type TimerAction =
  | { type: 'START'; total: number; startedAt: number }
  | { type: 'PAUSE' }
  | { type: 'RESET' }
  | { type: 'TICK'; now: number }
  | { type: 'SET_CONFIG'; config: TimerConfig };

const initialState: TimerState = {
  config: { hours: 0, minutes: 0, seconds: 0 },
  remaining: 0,
  isRunning: false,
  isFinished: false,
  total: 0,
  startedAt: null,
};

function timerReducer(state: TimerState, action: TimerAction): TimerState {
  switch (action.type) {
    case 'START': {
      // remaining が残っている場合はそこから再開、0なら新規開始
      const remaining = state.remaining > 0 ? state.remaining : action.total;
      return {
        ...state,
        remaining,
        total: action.total,
        isRunning: true,
        isFinished: false,
        // 再開の場合は「今から remaining 秒後が終了」になるよう startedAt を調整
        startedAt: action.startedAt - (action.total - remaining) * 1000,
      };
    }
    case 'PAUSE':
      return { ...state, isRunning: false };
    case 'RESET':
      return { ...initialState, config: state.config };
    case 'TICK': {
      if (!state.isRunning || state.startedAt === null) return state;
      const elapsed = Math.floor((action.now - state.startedAt) / 1000);
      const remaining = Math.max(state.total - elapsed, 0);
      if (remaining === 0) {
        return { ...state, remaining: 0, isRunning: false, isFinished: true };
      }
      return { ...state, remaining };
    }
    case 'SET_CONFIG':
      return { ...state, config: action.config };
    default:
      return state;
  }
}

// タイマーの状態と操作を提供するカスタムフック
export function useTimer() {
  const [state, dispatch] = useReducer(timerReducer, initialState);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // isRunning が true の間、1秒ごとに TICK を送る
  useEffect(() => {
    if (!state.isRunning) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }
    intervalRef.current = setInterval(() => {
      dispatch({ type: 'TICK', now: Date.now() });
    }, 1000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state.isRunning]);

  // タイマーを開始する。remaining が 0 の場合は config から初期値をセットする
  const start = useCallback(() => {
    const total = configToSeconds(state.config);
    if (total === 0 && state.remaining === 0) return;
    dispatch({ type: 'START', total, startedAt: Date.now() });
  }, [state.config, state.remaining]);

  // タイマーを一時停止する
  const pause = useCallback(() => {
    dispatch({ type: 'PAUSE' });
  }, []);

  // タイマーを初期状態にリセットする
  const reset = useCallback(() => {
    dispatch({ type: 'RESET' });
  }, []);

  const setConfig = useCallback((config: TimerConfig) => {
    dispatch({ type: 'SET_CONFIG', config });
  }, []);

  return {
    config: state.config,
    setConfig,
    remaining: state.remaining,
    isRunning: state.isRunning,
    isFinished: state.isFinished,
    start,
    pause,
    reset,
  };
}
