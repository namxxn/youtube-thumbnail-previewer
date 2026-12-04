import { describe, expect, it } from 'vitest';
import { parseClockDuration, parseIsoDuration } from './parseDuration';

describe('parseIsoDuration', () => {
  it('parses hours, minutes and seconds', () => {
    expect(parseIsoDuration('PT1H2M3S')).toBe(3723);
  });

  it('parses seconds-only and minutes-only durations', () => {
    expect(parseIsoDuration('PT45S')).toBe(45);
    expect(parseIsoDuration('PT10M')).toBe(600);
  });

  it('parses hour-only durations', () => {
    expect(parseIsoDuration('PT2H')).toBe(7200);
  });

  it('parses multi-day durations', () => {
    expect(parseIsoDuration('P1DT1H')).toBe(90000);
  });

  it('returns zero for malformed input', () => {
    expect(parseIsoDuration('')).toBe(0);
    expect(parseIsoDuration('nonsense')).toBe(0);
  });
});

describe('parseClockDuration', () => {
  it('parses M:SS and H:MM:SS', () => {
    expect(parseClockDuration('11:45')).toBe(705);
    expect(parseClockDuration('1:07:16')).toBe(4036);
    expect(parseClockDuration(' 0:45 ')).toBe(45);
  });

  it('treats a bare number as seconds', () => {
    expect(parseClockDuration('45')).toBe(45);
  });

  it('allows long minute counts without an hours field', () => {
    expect(parseClockDuration('75:00')).toBe(4500);
  });

  it('rejects malformed, zero and out-of-range values', () => {
    expect(parseClockDuration('')).toBeNull();
    expect(parseClockDuration('abc')).toBeNull();
    expect(parseClockDuration('1:2:3:4')).toBeNull();
    expect(parseClockDuration('0:00')).toBeNull();
    expect(parseClockDuration('5:60')).toBeNull();
    expect(parseClockDuration('1:60:00')).toBeNull();
  });
});
