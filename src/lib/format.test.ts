import { describe, expect, it } from 'vitest';
import { formatInt, formatMinutes, initials, percent } from './format';

describe('format', () => {
  it('formats dwell minutes as a duration', () => {
    expect(formatMinutes(21.84)).toBe('21m 50s');
    expect(formatMinutes(95.5)).toBe('1h 35m');
    expect(formatMinutes(0.5)).toBe('30s');
    expect(formatMinutes(null)).toBe('—');
  });

  it('formats integers and handles missing values', () => {
    expect(formatInt(2927)).toBe('2,927');
    expect(formatInt(undefined)).toBe('—');
  });

  it('computes safe percentages', () => {
    expect(percent(1, 3)).toBe(33);
    expect(percent(5, 0)).toBe(0);
  });

  it('skips honorifics in initials', () => {
    expect(initials('Miss Dana Durgan')).toBe('DD');
    expect(initials('Adrienne Schroeder')).toBe('AS');
  });
});
