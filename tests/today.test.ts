import { it, expect } from 'vitest'
import { daily, another } from '../src/menu/today'
it('北京时间零点换杯，不受设备时区影响', () => {
  const pool = ['a', 'b', 'c']
  const t = Date.parse('2026-12-14T16:00:00Z')
  expect(daily(pool, t - 1)).not.toBe(daily(pool, t))
  expect(daily(pool, t)).toBe(daily(pool, t + 86399999))
  expect(daily([], t)).toBeUndefined()
  expect(another(pool, 'a', () => 0)).toBe('b')
  expect(another(['a'], 'a')).toBe('a')
})
