import { afterEach, expect, test, vi } from 'vitest'
import { addSecond, clearStudyTime, clock, studyTime } from './studyTime'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

test('time adds up during a day and starts again the next day', () => {
  const storage = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => storage.set(k, v),
    removeItem: (k: string) => storage.delete(k),
  })
  vi.useFakeTimers({ now: new Date('2026-03-10T23:59:58') })
  addSecond()
  expect(addSecond()).toBe(2)
  vi.setSystemTime(new Date('2026-03-11T00:00:00'))
  expect(studyTime()).toBe(0)
  expect(addSecond()).toBe(1)
  clearStudyTime()
  expect(studyTime()).toBe(0)
})

test('the clock shows hours only when there are any', () => {
  expect([0, 65, 3599, 3725].map(clock)).toEqual(['0:00', '1:05', '59:59', '1:02:05'])
})
