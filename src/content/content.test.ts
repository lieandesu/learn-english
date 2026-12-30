import { expect, it } from 'vitest'
import { isCorrect, normalise, practiceSets } from '../lib/learning'
import {
  activities,
  grammarLessons,
  noteTopics,
  questionById,
  questions,
  readings,
  splitWordLinks,
  stages,
  vocabularyTopics,
  wordById,
  wordChoices,
  words,
  writingKinds,
  writingTasks,
} from '.'
import { notes } from './notes'

const every = [...questionById.values()]

it('has unique ids', () => {
  for (const list of [questions, activities, words]) expect(new Set(list.map((x) => x.id)).size).toBe(list.length)
  expect(new Set(activities.map((a) => a.to)).size).toBe(activities.length)
})

it('has an answerable, explained question every time', () => {
  for (const q of every) {
    expect(q.explain, q.id).toBeTruthy()
    if (q.kind === 'gap') expect(q.prompt.split('___').length, q.id).toBe(2)
    if (q.kind === 'spot') expect(q.parts[q.answer], q.id).toBeTruthy()
    if (q.kind === 'choice' || q.kind === 'reading') {
      expect(q.options[q.answer], q.id).toBeTruthy()
      expect(new Set(q.options).size, q.id).toBe(q.options.length)
    }
    // The sentence to fix must not already count as fixed.
    if (q.kind === 'correct') expect(isCorrect(q, q.sentence), q.id).toBe(false)
    if (q.kind === 'recall') expect(q.example, q.id).toContain('____')
    if (q.kind === 'order') {
      expect(q.parts.length, q.id).toBeGreaterThan(2)
      const letters = (text: string) => normalise(text).split(' ').sort().join(' ')
      for (const answer of q.accept) expect(letters(answer), q.id).toBe(letters(q.parts.join(' ')))
      expect(isCorrect(q, q.parts.map((_, i) => i).reverse()), q.id).toBe(false)
    }
    if (q.kind === 'match') {
      expect(new Set(q.pairs.map(([left]) => left)).size, q.id).toBe(q.pairs.length)
      expect(new Set(q.pairs.map(([, right]) => right)).size, `${q.id} has two right answers`).toBe(q.pairs.length)
    }
    if (q.kind === 'write') expect(q.lookFor.length, q.id).toBeGreaterThan(1)
  }
})

it('does not put the right answer in the same place every time', () => {
  for (const kind of ['choice', 'reading'] as const) {
    const places = questions.flatMap((q) => (q.kind === kind && q.options.length === 3 ? [q.answer] : []))
    for (const place of [0, 1, 2]) expect(places.filter((p) => p === place).length / places.length, `${kind} ${place}`).toBeGreaterThan(0.2)
  }
})

// Answers are shuffled, so “the first one” would point at the wrong answer.
it('never explains an answer by its position', () => {
  for (const q of every)
    if (q.kind === 'choice' || q.kind === 'reading')
      expect(q.explain, q.id).not.toMatch(/\bthe (first|second|third|last)( one| two| version| sentence| option| answer)? (is|has|leaves|sounds|treats|only|gives|means|joins|could|also|puts|says)\b/i)
})

it('has notes for every lesson and word choice, once', () => {
  const ids = noteTopics.flatMap((t) => t.ids)
  expect([...ids].sort()).toEqual([...grammarLessons, ...wordChoices].map((x) => x.id).sort())
  expect(Object.keys(notes).sort()).toEqual([...ids].sort())
  for (const [id, { text, more }] of Object.entries(notes)) {
    expect(new Set(more.map(([example]) => example)).size, id).toBeGreaterThan(3)
    for (const rich of [...text, ...more.map(([example]) => example)]) expect((rich.match(/\*/g) ?? []).length % 2, `${id}: ${rich}`).toBe(0)
  }
})

it('gives every lesson all its parts', () => {
  for (const l of grammarLessons) {
    expect(l.check.length, l.id).toBe(2)
    expect(l.takeaways.length, l.id).toBeGreaterThan(1)
    expect(new Set(l.questions.map((q) => q.kind)).size, `${l.id} needs a mix of exercises`).toBeGreaterThan(2)
    for (const row of l.table?.rows ?? []) expect(row.length, l.id).toBe(l.table!.head.length)
  }
  for (const c of wordChoices) expect(c.questions.length, c.id).toBeGreaterThan(2)
})

it('gives every text questions of each kind', () => {
  for (const r of readings) {
    expect(new Set(r.questions.map((q) => q.skill)).size, r.id).toBe(3)
    expect(r.discuss.length, r.id).toBeGreaterThan(1)
    for (const q of r.questions) expect(r.paragraphs[q.para], r.id).toBeTruthy()
    expect(new Set(r.paragraphs).size, r.id).toBe(r.paragraphs.length)
  }
})

it('covers every stage and shows every task', () => {
  for (const { level } of stages)
    expect(new Set(activities.filter((a) => a.level === level).map((a) => a.category)).size, level).toBe(5)
  for (const t of writingTasks) expect(writingKinds.map((k) => k.kind)).toContain(t.kind)
  for (const q of questions) expect(practiceSets).toHaveProperty(q.kind)
})

it('links every highlighted word to a vocabulary entry', () => {
  for (const reading of readings)
    for (const part of reading.paragraphs.flatMap(splitWordLinks))
      if (typeof part !== 'string') expect(wordById.has(part.wordId), `${reading.id}: ${part.wordId}`).toBe(true)
})

it('files every word under a known topic', () => {
  for (const w of words) expect(vocabularyTopics).toContain(w.topic)
})

it('leaves no stray marks in the text', () => {
  const text = JSON.stringify([grammarLessons, wordChoices, readings, writingTasks, words, notes])
  expect(text.match(/ {2,}|\bTODO\b|lorem|\w'\w/gi) ?? []).toEqual([])
  for (const l of grammarLessons)
    for (const rich of [l.intro, l.note, ...l.rules.map((r) => r.body), ...l.examples.map((e) => e.text), l.realWorld.text])
      expect((rich.match(/\*/g) ?? []).length % 2, `${l.id}: ${rich}`).toBe(0)
})
