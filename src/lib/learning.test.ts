import { describe, expect, it } from 'vitest'
import { type Question, activities, activityById, questionById, questions } from '../content'
import { type Answer, type Data, defaultSettings } from './db'
import {
  type Response,
  addDays,
  checkpointQuestions,
  currentStage,
  dailyPlan,
  dayKey,
  dueQuestions,
  isCorrect,
  mistakes,
  nextReading,
  normalise,
  pickQuestions,
  practicePool,
  recommend,
  schedule,
  scoreBy,
  streak,
  topicStates,
} from './learning'

const today = '2026-03-10'
const at = (day: string) => new Date(`${day}T21:30:00`).getTime()
const answer = (questionId: string, correct: boolean, time = 1): Answer => {
  const q = questionById.get(questionId)!
  return { questionId, topic: q.topic, kind: q.kind, correct, at: time }
}
const check = (q: Question, response: Response) => q.kind !== 'write' && isCorrect(q, response)
/** Several answers about one topic on one day. */
const run = (topic: string, pattern: string, day: string) => [...pattern].map((c, i) => answer(`${topic}:${i % 5}`, c === '1', at(day)))
const done = (ids: string[], score?: { correct: number; total: number }) =>
  Object.fromEntries(ids.map((id) => [id, { id, category: activityById.get(id)!.category, status: 'done' as const, progress: 1, updatedAt: 1, score }]))
const data = (patch: Partial<Data> = {}): Data => ({
  settings: defaultSettings, activities: {}, answers: [], words: {}, drafts: {}, log: [], ...patch,
})

describe('days', () => {
  it('uses the local calendar day, even late in the evening', () => {
    expect(dayKey(new Date(2026, 0, 31, 23, 59))).toBe('2026-01-31')
  })
  it('crosses months and leap days', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01')
    expect(addDays('2028-03-01', -1)).toBe('2028-02-29')
  })
})

describe('checking answers', () => {
  it('ignores case, spacing, quotes, punctuation and contractions', () => {
    expect(normalise(' It’s  LATE, isn’t it? ')).toBe(normalise("it's late isn't it"))
    expect(normalise("I can't")).toBe(normalise('I cannot.'))
    expect(normalise("They won't")).toBe(normalise('They will not'))
  })
  it('still sees the mistakes that matter', () => {
    expect(normalise('She work here')).not.toBe(normalise('She works here'))
  })
  it('checks choices by position and typed answers by text', () => {
    const choiceQuestion = questions.flatMap((q) => (q.kind === 'choice' ? [q] : []))[0]
    expect(check(choiceQuestion, choiceQuestion.answer)).toBe(true)
    expect(check(choiceQuestion, choiceQuestion.answer + 1)).toBe(false)
    expect(check(questionById.get('present-simple-continuous:4')!, 'look, it’s snowing outside')).toBe(true)
    expect(check(questionById.get('word:realise')!, 'Realize')).toBe(true)
    expect(check(questionById.get('word:realise')!, '')).toBe(false)
  })
  it('checks built sentences by the words, not by which tile was used', () => {
    const base = { id: 'x', topic: 'articles', explain: '' }
    const order: Question = { ...base, kind: 'order', parts: ['The more', 'you read,', 'the more', 'you know.'], accept: ['The more you read, the more you know.'] }
    expect(check(order, [0, 1, 2, 3])).toBe(true)
    expect(check(order, [2, 1, 0, 3])).toBe(true)
    expect(check(order, [0, 3, 2, 1])).toBe(false)
  })
  it('needs every pair to match, and lets equal partners swap', () => {
    const match: Question = { id: 'x', topic: 'articles', explain: '', kind: 'match', prompt: '', pairs: [['a', 'one'], ['b', 'two'], ['c', 'one']] }
    expect(check(match, [2, 1, 0])).toBe(true)
    expect(check(match, [1, 0, 2])).toBe(false)
    expect(check(match, [0, 1, -1])).toBe(false)
  })
})

describe('word schedule', () => {
  it('spaces words out as they are remembered', () => {
    const first = schedule(undefined, 'good', today)
    expect(first).toEqual({ box: 1, due: '2026-03-11' })
    expect(schedule(first, 'good', today)).toEqual({ box: 2, due: '2026-03-13' })
    expect(schedule({ box: 5 }, 'good', today)).toEqual({ box: 5, due: '2026-04-09' })
  })
  it('brings forgotten words back tomorrow', () => {
    expect(schedule({ box: 4 }, 'again', today)).toEqual({ box: 1, due: '2026-03-11' })
    expect(schedule({ box: 3 }, 'hard', today)).toEqual({ box: 3, due: '2026-03-17' })
  })
})

describe('streak', () => {
  it('survives until the end of the next day', () => {
    expect(streak([{ at: at('2026-03-08') }, { at: at('2026-03-09') }], today)).toBe(2)
    expect(streak([{ at: at('2026-03-09') }, { at: at(today) }, { at: at(today) }], today)).toBe(2)
    expect(streak([{ at: at('2026-03-08') }], today)).toBe(0)
  })
})

describe('mistakes and practice', () => {
  it('keeps only questions whose latest answer was wrong', () => {
    const list = [answer('articles:0', false), answer('articles:0', true), answer('articles:1', true), answer('articles:1', false)]
    expect(mistakes(list).map((q: Question) => q.id)).toEqual(['articles:1'])
  })
  it('puts missed questions first, then unseen, then old ones', () => {
    const pool = questions.filter((q) => q.topic === 'articles')
    const list = [answer('articles:0', true, 100), answer('articles:1', false, 200), answer('articles:2', true, 300)]
    const picked = pickQuestions(pool, list, pool.length - 1).map((q) => q.id)
    expect(picked).toContain('articles:1')
    expect(picked).not.toContain('articles:2')
  })
  it('scores only the last ten answers', () => {
    const list = [...Array(5).fill(answer('articles:0', false)), ...Array(10).fill(answer('articles:0', true))]
    expect(scoreBy(list, (a) => a.topic)).toEqual([{ key: 'articles', correct: 10, total: 10 }])
  })
})

describe('spaced review', () => {
  const due = (list: [correct: boolean, day: string][], on: string) => dueQuestions(list.map(([c, day]) => answer('articles:0', c, at(day))), on).length
  it('waits 3 days after a right answer, then longer', () => {
    expect([due([[true, '2026-03-01']], '2026-03-03'), due([[true, '2026-03-01']], '2026-03-04')]).toEqual([0, 1])
    const twice: [boolean, string][] = [[true, '2026-03-01'], [true, '2026-03-04']]
    expect([due(twice, '2026-03-10'), due(twice, '2026-03-11')]).toEqual([0, 1])
  })
  it('brings a wrong answer back the next day, even when it is put right the same day', () => {
    expect([due([[false, '2026-03-01'], [true, '2026-03-01']], '2026-03-01'), due([[false, '2026-03-01'], [true, '2026-03-01']], '2026-03-02')]).toEqual([0, 1])
  })
  it('does not push the date away for extra practice, and leaves open writing out', () => {
    expect(due([[true, '2026-03-01'], [true, '2026-03-02'], [true, '2026-03-03']], '2026-03-04')).toBe(1)
    expect(dueQuestions([{ ...answer('articles:0', true, at('2026-03-01')), kind: 'write' }], today)).toEqual([])
  })
})

describe('recommendations', () => {
  it('starts a new learner on the first lesson', () => {
    expect(recommend(data(), today)[0].to).toBe('/grammar/parts-of-speech')
  })
  it('follows the chosen focus', () => {
    expect(recommend(data({ settings: { ...defaultSettings, focus: 'reading' } }), today)[0].category).toBe('reading')
  })
  it('puts a weak topic before new material', () => {
    const answers = ['articles:0', 'articles:1', 'articles:2'].map((id) => answer(id, false))
    expect(recommend(data({ answers }), today).map((s) => s.to).slice(0, 2)).toEqual(['/practice/topic/articles', '/practice/mistakes'])
  })
  it('ticks off the daily plan from today’s log only', () => {
    const log = [
      { category: 'reading' as const, title: '', detail: '', at: at('2026-03-09') },
      { category: 'practice' as const, title: '', detail: '', at: at(today) },
    ]
    expect(dailyPlan(data({ log }), today).filter((p) => p.done).map((p) => p.category)).toEqual(['practice'])
    expect(dailyPlan(data(), today).map((p) => p.category)).toEqual(['grammar', 'vocabulary', 'reading', 'writing', 'practice'])
  })
  it('offers an unfinished text and draft first in the daily plan', () => {
    const started = (id: string) => ({ ...done([id])[id], status: 'started' as const, progress: 0.4 })
    const plan = dailyPlan(data({ activities: { 'repair-cafe': started('repair-cafe'), 'build-an-argument': started('build-an-argument') } }), today)
    expect(plan.map((p) => p.to)).toEqual(expect.arrayContaining(['/reading/repair-cafe', '/writing/build-an-argument']))
  })
})

describe('mastery', () => {
  const state = (answers: Answer[]) => topicStates(answers)[0]
  it('does not call one good day mastery', () => {
    expect(state(run('articles', '1111111111', '2026-03-09'))).toMatchObject({ state: 'learning', due: '2026-03-12' })
  })
  it('needs good results on two days, then waits longer', () => {
    expect(state([...run('articles', '11111', '2026-03-05'), ...run('articles', '11111', '2026-03-09')])).toMatchObject({ state: 'mastered', due: '2026-03-30' })
  })
  it('brings difficult topics back the next day', () => {
    expect(state(run('articles', '01001', '2026-03-09'))).toMatchObject({ state: 'weak', due: '2026-03-10' })
  })
  it('leaves self-judged writing out', () => {
    expect(topicStates([{ ...answer('articles:0', true), kind: 'write' }])).toEqual([])
  })
  it('suggests refreshing a topic once it is due', () => {
    const answers = run('articles', '11111', '2026-03-07')
    expect(recommend(data({ answers }), '2026-03-09')[0].to).toBe('/grammar/parts-of-speech')
    expect(recommend(data({ answers }), today)[0].to).toBe('/practice/topic/articles')
  })
})

describe('the learning path', () => {
  const topicsOf = (level: string) => activities.filter((a) => a.level === level && (a.category === 'grammar' || a.category === 'vocabulary')).map((a) => a.id)
  it('offers the checkpoint after the last topic of a stage, and moves on only when it is passed', () => {
    const finished = done(topicsOf('A2'))
    expect(recommend(data({ activities: finished }), today)[0].to).toBe('/checkpoint/A2')
    expect(currentStage(finished).level).toBe('A2')
    const passed = { ...finished, ...done(['checkpoint-A2']) }
    expect(currentStage(passed).level).toBe('B1')
    expect(recommend(data({ activities: passed }), today)[0].to).toBe('/grammar/past-simple-present-perfect')
  })
  it.each(['A2', 'B1', 'B2', 'C1'] as const)('spreads the %s checkpoint over its topics', (level) => {
    const picked = checkpointQuestions(level)
    const topics = topicsOf(level)
    expect(new Set(picked.map((q) => q.id)).size).toBe(12)
    expect(picked.every((q) => q.kind !== 'write' && topics.includes(q.topic))).toBe(true)
    expect(new Set(picked.map((q) => q.topic)).size).toBe(Math.min(12, topics.length))
  })
  it('raises the reading level after good results, not after poor ones', () => {
    const texts = ['last-bus-home', 'kitchen-without-waste']
    expect(nextReading(done(texts, { correct: 4, total: 5 }))!.level).toBe('B1')
    expect(nextReading(done(texts, { correct: 2, total: 5 }))!.id).toBe('blue-umbrella')
    expect(nextReading(done(texts))!.level).toBe('A2')
    expect(nextReading(done(activities.map((a) => a.id)))).toBeUndefined()
  })
  it('practises only what has been studied, once there is enough of it', () => {
    const studied = ['articles', 'pronouns', 'parts-of-speech']
    const pool = practicePool('mixed', data({ activities: done(studied) }), 8)
    expect(pool.every((q) => studied.includes(q.topic))).toBe(true)
    expect(practicePool('match', data(), 8).length).toBeGreaterThanOrEqual(8)
  })
})
