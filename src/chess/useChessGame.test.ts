// @vitest-environment jsdom
import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useChessGame } from './useChessGame';

describe('useChessGame', () => {
  it('applies moves and tracks the last move', () => {
    const { result } = renderHook(() => useChessGame());
    act(() => {
      result.current.move('e2', 'e4');
    });
    expect(result.current.turn).toBe('b');
    expect(result.current.lastMove).toEqual({ from: 'e2', to: 'e4' });
    act(() => {
      result.current.moveUci('e7e5');
    });
    expect(result.current.history.map((m) => m.san)).toEqual(['e4', 'e5']);
  });

  it('ignores illegal moves', () => {
    const { result } = renderHook(() => useChessGame());
    let played: unknown;
    act(() => {
      played = result.current.move('e2', 'e5');
    });
    expect(played).toBeNull();
    expect(result.current.history).toHaveLength(0);
  });

  it('stops accepting moves after a resignation', () => {
    const { result } = renderHook(() => useChessGame());
    act(() => result.current.finish('0-1', 'resign'));
    expect(result.current.status).toEqual({ over: true, result: '0-1', reason: 'resign' });
    expect(result.current.dests.size).toBe(0);
    act(() => {
      result.current.move('e2', 'e4');
    });
    expect(result.current.history).toHaveLength(0);
  });

  it('restores a game from PGN', () => {
    const { result } = renderHook(() => useChessGame('1. e4 e5 2. Nf3'));
    expect(result.current.history).toHaveLength(3);
    expect(result.current.turn).toBe('b');
  });
});
