import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTimer, formatTime, configToSeconds } from './useTimer';

describe('formatTime', () => {
  it('0秒を 00:00:00 に変換する', () => {
    expect(formatTime(0)).toBe('00:00:00');
  });

  it('3661秒を 01:01:01 に変換する', () => {
    expect(formatTime(3661)).toBe('01:01:01');
  });

  it('86399秒を 23:59:59 に変換する', () => {
    expect(formatTime(86399)).toBe('23:59:59');
  });
});

describe('configToSeconds', () => {
  it('1時間2分3秒を3723秒に変換する', () => {
    expect(configToSeconds({ hours: 1, minutes: 2, seconds: 3 })).toBe(3723);
  });

  it('最大値を86400秒にクランプする', () => {
    expect(configToSeconds({ hours: 25, minutes: 0, seconds: 0 })).toBe(86400);
  });
});

describe('useTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('初期状態: remaining=0, isRunning=false, isFinished=false', () => {
    const { result } = renderHook(() => useTimer());
    expect(result.current.remaining).toBe(0);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.isFinished).toBe(false);
  });

  it('start() でカウントダウンが始まる', () => {
    const { result } = renderHook(() => useTimer());
    act(() => {
      result.current.setConfig({ hours: 0, minutes: 0, seconds: 5 });
    });
    act(() => {
      result.current.start();
    });
    expect(result.current.isRunning).toBe(true);
    expect(result.current.remaining).toBe(5);
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.remaining).toBe(3);
  });

  it('0秒になると isFinished=true になる', () => {
    const { result } = renderHook(() => useTimer());
    act(() => {
      result.current.setConfig({ hours: 0, minutes: 0, seconds: 2 });
    });
    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(result.current.isFinished).toBe(true);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.remaining).toBe(0);
  });

  it('reset() で状態が初期化される', () => {
    const { result } = renderHook(() => useTimer());
    act(() => {
      result.current.setConfig({ hours: 0, minutes: 0, seconds: 5 });
    });
    act(() => {
      result.current.start();
    });
    act(() => {
      result.current.reset();
    });
    expect(result.current.remaining).toBe(0);
    expect(result.current.isRunning).toBe(false);
    expect(result.current.isFinished).toBe(false);
  });
});
