import { beforeEach, expect, test, vi } from 'vitest'
import { questions } from '../content'
import { clearPlaces, clearQuiz, loadQuiz, loadStep, saveQuiz, saveStep } from './places'

const storage = new Map<string, string>()
beforeEach(() => {
  storage.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => storage.get(k) ?? null,
    setItem: (k: string, v: string) => storage.set(k, v),
    removeItem: (k: string) => storage.delete(k),
  })
})
const round = questions.slice(0, 4)

test('a half-finished quiz comes back with the same questions, and others are left alone', () => {
  saveQuiz('a', { round, index: 2, missed: [round[0]], retry: false })
  saveQuiz('b', { round, index: 1, missed: [], retry: true })
  saveStep('articles', 2)
  expect(loadQuiz('a')).toEqual({ round, index: 2, missed: [round[0]], retry: false })
  clearQuiz('a')
  expect(loadQuiz('a')).toBeUndefined()
  expect(loadQuiz('b')?.retry).toBe(true)
  expect(loadStep('articles').step).toBe(2)
  clearPlaces()
  expect(loadQuiz('b')).toBeUndefined()
  expect(loadStep('articles')).toBeUndefined()
})

test('a quiz whose questions have changed, or unreadable storage, starts again', () => {
  storage.set('english-places', JSON.stringify({ quizzes: { a: { round: [round[0].id, 'gone:1'], index: 1, missed: [], retry: false } } }))
  expect(loadQuiz('a')).toBeUndefined()
  storage.set('english-places', '{oops')
  expect(loadQuiz('a')).toBeUndefined()
})
