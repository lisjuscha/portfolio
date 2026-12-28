import { describe, it, expect } from 'vitest'
import { toISODate, parseDate, addMonths, subtractDays, daysBetween } from '../src/utils/format'

describe('toISODate (local, not UTC)', () => {
  it('returns the LOCAL calendar date, not a UTC-shifted one', () => {
    // Local midnight on this date. Under the old toISOString() impl this would
    // return 2026-01-14 in any UTC+ timezone (e.g. Germany). Must be 2026-01-15.
    expect(toISODate(new Date(2026, 0, 15))).toBe('2026-01-15')
    expect(toISODate(new Date(2026, 11, 31))).toBe('2026-12-31')
    expect(toISODate(new Date(2026, 0, 1))).toBe('2026-01-01')
  })

  it('round-trips with parseDate', () => {
    for (const s of ['2026-01-01', '2026-02-28', '2024-02-29', '2026-07-15', '2026-12-31']) {
      expect(toISODate(parseDate(s))).toBe(s)
    }
  })
})

describe('addMonths (month-end clamping)', () => {
  it('clamps Jan 31 + 1 month to Feb (28 in common year)', () => {
    expect(toISODate(addMonths(parseDate('2026-01-31'), 1))).toBe('2026-02-28')
  })
  it('clamps to Feb 29 in a leap year', () => {
    expect(toISODate(addMonths(parseDate('2024-01-31'), 1))).toBe('2024-02-29')
  })
  it('handles year rollover', () => {
    expect(toISODate(addMonths(parseDate('2026-11-15'), 3))).toBe('2027-02-15')
  })
  it('handles negative months with clamping (used for Kündigungsfrist)', () => {
    expect(toISODate(addMonths(parseDate('2026-03-31'), -1))).toBe('2026-02-28')
    expect(toISODate(addMonths(parseDate('2026-01-15'), -2))).toBe('2025-11-15')
  })
})

describe('subtractDays', () => {
  it('crosses month and year boundaries', () => {
    expect(toISODate(subtractDays(parseDate('2026-03-01'), 1))).toBe('2026-02-28')
    expect(toISODate(subtractDays(parseDate('2026-01-01'), 1))).toBe('2025-12-31')
  })
})

describe('daysBetween', () => {
  it('counts whole days, DST-safe', () => {
    expect(daysBetween(parseDate('2026-01-01'), parseDate('2026-01-08'))).toBe(7)
    // Spans the German DST spring-forward (2026-03-29) — still exactly 1 day
    expect(daysBetween(parseDate('2026-03-28'), parseDate('2026-03-30'))).toBe(2)
  })
})
