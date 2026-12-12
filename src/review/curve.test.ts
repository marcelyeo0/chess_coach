import { describe, expect, it } from 'vitest';
import { curvePoints, indexAt } from './curve';

describe('eval curve', () => {
  it('maps evaluations to the white area', () => {
    expect(
      curvePoints([
        { kind: 'cp', value: 0 },
        { kind: 'cp', value: 1000 },
        { kind: 'mate', value: -2 },
      ]),
    ).toBe('0,80 0.0,40.0 150.0,0.0 300.0,80.0 300,80');
    expect(curvePoints([])).toBe('');
  });

  it('finds the position under a click', () => {
    expect(indexAt(0, 600, 11)).toBe(0);
    expect(indexAt(290, 600, 11)).toBe(5);
    expect(indexAt(9999, 600, 11)).toBe(10);
    expect(indexAt(10, 600, 1)).toBe(0);
  });
});
