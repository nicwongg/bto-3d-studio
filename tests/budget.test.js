import { describe, it, expect } from 'vitest';
import { createInitialState, PALETTES } from '../src/scene/constants.js';
import { calculateBudget } from '../src/scene/budget.js';

describe('SGD Renovation Budget Estimator (Unit Tests)', () => {
  it('returns $0 handover budget in Bare BTO mode', () => {
    const state = { ...createInitialState(), isBare: true };
    const res = calculateBudget(state);
    expect(res.totalText).toBe('$0 (Handover)');
    expect(res.minTotal).toBe(0);
    expect(res.maxTotal).toBe(0);
    expect(res.items).toHaveLength(1);
  });

  it('prices System-5 dual Living/Dining AC higher than System-4', () => {
    const sys4 = calculateBudget({ ...createInitialState(), dualLivingAC: false });
    const sys5 = calculateBudget({ ...createInitialState(), dualLivingAC: true });
    expect(sys5.minTotal).toBeGreaterThan(sys4.minTotal);
    expect(sys5.maxTotal).toBeGreaterThan(sys4.maxTotal);
    expect(sys5.items.some((i) => i.label.includes('System-5'))).toBe(true);
  });

  it('adds DC ceiling fan cost when showFans is toggled ON', () => {
    const noFans = calculateBudget({ ...createInitialState(), showFans: false });
    const withFans = calculateBudget({ ...createInitialState(), showFans: true });
    expect(withFans.minTotal - noFans.minTotal).toBeGreaterThanOrEqual(1);
    expect(withFans.maxTotal - noFans.maxTotal).toBeGreaterThanOrEqual(2);
  });

  it('maintains realistic cost hierarchy across the 4 ceiling lighting options', () => {
    const base = createInitialState();
    const bMin = calculateBudget({ ...base, lightStyle: 'fan_minimal' });
    const bTrk = calculateBudget({ ...base, lightStyle: 'track' });
    const bCov = calculateBudget({ ...base, lightStyle: 'cove' });
    const bRec = calculateBudget({ ...base, lightStyle: 'recessed' });
    expect(bMin.minTotal).toBeLessThanOrEqual(bTrk.minTotal);
    expect(bTrk.minTotal).toBeLessThan(bCov.minTotal);
    expect(bCov.minTotal).toBeLessThanOrEqual(bRec.minTotal);
    expect(bMin.maxTotal).toBeLessThan(bRec.maxTotal);
  });

  it('produces valid non-NaN ranges across all style × kitchen × brew combinations', () => {
    const base = createInitialState();
    for (const style of Object.keys(PALETTES)) {
      for (const kitchenMode of ['island', 'galley', 'open', 'glass']) {
        for (const brewMode of ['drybar', 'peninsula', 'living_niche']) {
          const res = calculateBudget({ ...base, style, kitchenMode, brewMode });
          expect(Number.isFinite(res.minTotal)).toBe(true);
          expect(Number.isFinite(res.maxTotal)).toBe(true);
          expect(res.minTotal).toBeGreaterThan(20);
          expect(res.maxTotal).toBeGreaterThan(res.minTotal);
          expect(res.totalText).toMatch(/^\$\d+k – \$\d+k$/);
        }
      }
    }
  });
});
