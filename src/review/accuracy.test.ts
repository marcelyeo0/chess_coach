import { describe, expect, it } from 'vitest';
import { accuracyFromAverageLoss, formatAccuracy, sideAccuracy } from './accuracy';

describe('accuracy', () => {
  it('is 100 % without loss and decreases with the average loss', () => {
    expect(accuracyFromAverageLoss(0)).toBeCloseTo(100, 0);
    expect(accuracyFromAverageLoss(5)).toBeCloseTo(79.8, 0);
    expect(accuracyFromAverageLoss(10)).toBeCloseTo(63.6, 0);
    expect(accuracyFromAverageLoss(20)).toBeCloseTo(40, 0);
    expect(accuracyFromAverageLoss(100)).toBe(0);
  });

  it('averages the losses of a side', () => {
    expect(sideAccuracy([0, 10])).toBeCloseTo(accuracyFromAverageLoss(5));
    expect(sideAccuracy([])).toBeNull();
  });

  it('formats for display', () => {
    expect(formatAccuracy(91.4)).toBe('91 %');
    expect(formatAccuracy(null)).toBe('—');
  });
});
