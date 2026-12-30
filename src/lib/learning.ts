// Pure learning logic: no React, no storage.
import {
  type Activity,
  type Category,
  type Level,
  type Question,
  activities,
  activityById,
  byLevel,
  checkpoints,
  levelOf,
  questionById,
  questions,
  stages,
  words,
} from '../content'
import type { ActivityState, Answer, Data, LogEntry, WordState } from './db'

/** Local calendar day as YYYY-MM-DD. Never derived from UTC, or evenings would count as tomorrow. */
export function dayKey(at: number | Date = Date.now()) {
  const d = new Date(at)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export function addDays(day: string, n: number) {
  const [y, m, d] = day.split('-').map(Number)
  return dayKey(new Date(y, m - 1, d + n))
}

/** Makes typed answers comparable: case, spacing, quotes, end punctuation and contractions do not matter. */
export function normalise(text: string) {
  return text
    .toLowerCase()
    .replace(/[‘’`]/g, "'")
    .replace(/\bcan't\b/g, 'can not')
    .replace(/\bcannot\b/g, 'can not')
    .replace(/\bwon't\b/g, 'will not')
    .replace(/n't\b/g, ' not')
    .replace(/'ve\b/g, ' have')
    .replace(/'re\b/g, ' are')
    .replace(/'ll\b/g, ' will')
    .replace(/\bi'm\b/g, 'i am')
    .replace(/[.,!?;:"“”]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * Typed text, or the position of the chosen option. For `order`, the positions of the tiles in the order they were
 * placed. For `match`, the position of the partner chosen for each pair, or -1.
 */
export type Response = string | number | number[] | null

/** `write` has no right answer: the learner judges it. */
export function isCorrect(question: Exclude<Question, { kind: 'write' }>, response: Response) {
  switch (question.kind) {
    case 'choice':
    case 'reading':
    case 'spot':
      return response === question.answer
    case 'match':
      // By text, because two pairs may share the same partner.
      return question.pairs.every(([, right], i) => question.pairs[(response as number[])[i]]?.[1] === right)
    default: {
      const text = question.kind === 'order' ? (response as number[]).map((i) => question.parts[i]).join(' ') : String(response)
      return question.accept.some((answer) => normalise(answer) === normalise(text))
    }
  }
}

export function answerText(question: Question) {
  switch (question.kind) {
    case 'choice':
    case 'reading':
      return question.options[question.answer]
    case 'spot':
      return `“${question.parts[question.answer]}” should be “${question.fix}”`
    case 'match':
      return question.pairs.map((pair) => pair.join(' → ')).join('; ')
    case 'write':
      return question.sample
    default:
      return question.accept[0]
  }
}

export type Rating = 'again' | 'hard' | 'good'
const intervals = [0, 1, 3, 7, 14, 30]
/** A word counts as learned once it has been recalled on two separate days. */
export const LEARNED_BOX = 2

export function schedule(previous: Pick<WordState, 'box'> | undefined, rating: Rating, today: string) {
  const box = previous?.box ?? 0
  const next = rating === 'again' ? 1 : rating === 'hard' ? Math.max(1, box) : Math.min(intervals.length - 1, box + 1)
  return { box: next, due: addDays(today, intervals[next]) }
}

export const dueWords = (states: Record<string, WordState>, today: string) =>
  words.filter((w) => states[w.id] && states[w.id].due <= today)

/** Easier words first. */
export const newWords = (states: Record<string, WordState>) => byLevel(words).filter((w) => !states[w.id])

export const learnedCount = (states: Record<string, WordState>) =>
  Object.values(states).filter((s) => s.box >= LEARNED_BOX).length

/** Consecutive days with activity, ending today or yesterday. */
export function streak(log: Pick<LogEntry, 'at'>[], today: string) {
  const days = new Set(log.map((entry) => dayKey(entry.at)))
  let day = days.has(today) ? today : addDays(today, -1)
  let count = 0
  while (days.has(day)) {
    count++
    day = addDays(day, -1)
  }
  return count
}

/** Questions whose most recent answer was wrong. `answers` must be oldest first. */
export function mistakes(answers: Answer[]): Question[] {
  const latest = new Map(answers.map((a) => [a.questionId, a.correct]))
  return [...latest].flatMap(([id, correct]) => {
    const question = questionById.get(id)
    return !correct && question ? [question] : []
  })
}

export const REVIEW_SIZE = 20

/**
 * Questions that are due again. A right answer waits 3 days, then 7, 14 and 30. A wrong one returns the next day.
 * `answers` must be oldest first.
 */
export function dueQuestions(answers: Answer[], today: string): Question[] {
  const states = new Map<string, Pick<WordState, 'box' | 'due'>>()
  for (const { questionId, correct, at } of marked(answers)) {
    const day = dayKey(at)
    const before = states.get(questionId)
    // Being right again before it is due proves little, so the date stays.
    if (correct && before && day < before.due) continue
    states.set(questionId, schedule(before ?? { box: 1 }, correct ? 'good' : 'again', day))
  }
  return [...states].flatMap(([id, { due }]) => (due <= today && questionById.get(id)) || [])
}

export interface Score {
  key: string
  correct: number
  total: number
}
/** “5 of 8 right”, or nothing to count when every answer was open writing. */
export const scoreText = (s: { correct: number; total: number }) => (s.total ? `${s.correct} of ${s.total} right` : 'Finished')
export const ratio = (s: { correct: number; total: number }) => (s.total ? s.correct / s.total : 0)

/** Accuracy per group over its last 10 answers, so old mistakes stop counting against you. */
export function scoreBy(answers: Answer[], group: (a: Answer) => string): Score[] {
  const groups = new Map<string, Answer[]>()
  for (const a of answers) groups.set(group(a), [...(groups.get(group(a)) ?? []), a])
  return [...groups].map(([key, list]) => {
    const recent = list.slice(-10)
    return { key, correct: recent.filter((a) => a.correct).length, total: recent.length }
  })
}

export const isWeak = (s: Score) => s.total >= 3 && ratio(s) < 0.7

const topics = activities.filter((a) => a.category === 'grammar' || a.category === 'vocabulary')
const isTopic = (id: string) => ['grammar', 'vocabulary'].includes(activityById.get(id)?.category ?? '')
/** Self-judged writing says nothing certain, so it stays out of every score. */
export const marked = (answers: Answer[]) => answers.filter((a) => a.kind !== 'write')

export interface TopicState extends Score {
  topic: Activity
  state: 'started' | 'weak' | 'learning' | 'mastered'
  /** The day a review becomes useful. */
  due: string
}
export const stateLabels = { started: 'Just started', weak: 'Needs practice', learning: 'Learning', mastered: 'Mastered' }
const reviewAfter = { started: 1, weak: 1, learning: 3, mastered: 21 }

/**
 * How well each grammar topic and word choice is known, from its answers and not from whether the lesson was finished.
 * Mastered means at least 8 answers over two or more days, with 85% of the last ten right.
 */
export function topicStates(answers: Answer[]): TopicState[] {
  const own = marked(answers).filter((a) => isTopic(a.topic))
  return scoreBy(own, (a) => a.topic).map((score) => {
    const list = own.filter((a) => a.topic === score.key)
    const days = new Set(list.map((a) => dayKey(a.at)))
    const state = isWeak(score)
      ? 'weak'
      : score.total < 3
        ? 'started'
        : score.total >= 8 && ratio(score) >= 0.85 && days.size >= 2
          ? 'mastered'
          : 'learning'
    return { ...score, topic: activityById.get(score.key)!, state, due: addDays(dayKey(list.at(-1)!.at), reviewAfter[state]) }
  })
}

export const shuffle = <T>(items: T[]) => {
  const list = [...items]
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[list[i], list[j]] = [list[j], list[i]]
  }
  return list
}

/** Missed questions first, then unseen ones, then the ones answered longest ago. */
export function pickQuestions(pool: Question[], answers: Answer[], count: number): Question[] {
  const latest = new Map(answers.map((a) => [a.questionId, a]))
  const rank = (q: Question) => {
    const last = latest.get(q.id)
    return !last ? 1 : last.correct ? last.at : 0
  }
  return shuffle(
    shuffle(pool)
      .sort((a, b) => rank(a) - rank(b))
      .slice(0, count),
  )
}

export const PASS = 0.8
const CHECKPOINT_SIZE = 12

/** An even spread over the topics of one stage. Only questions the app can mark with certainty. */
export function checkpointQuestions(level: Level): Question[] {
  const piles = shuffle(topics.filter((t) => t.level === level)).map((t) =>
    shuffle(questions.filter((q) => q.topic === t.id && q.kind !== 'write')),
  )
  const picked: Question[] = []
  for (let round = 0; picked.length < CHECKPOINT_SIZE; round++)
    for (const pile of piles) if (pile[round] && picked.length < CHECKPOINT_SIZE) picked.push(pile[round])
  return picked
}

/** The first stage whose checkpoint has not been passed. Nothing is locked: this only steers suggestions. */
export const currentStage = (states: Record<string, ActivityState>) =>
  stages.find((s) => states[checkpoints[s.level].id]?.status !== 'done') ?? stages[stages.length - 1]

/** Moves up after two or more texts at a level with an average of 75%, or when the level has run out. */
export function nextReading(states: Record<string, ActivityState>): Activity | undefined {
  const texts = activities.filter((a) => a.category === 'reading')
  const open = (a: Activity) => states[a.id]?.status !== 'done'
  for (const { level } of stages) {
    const here = texts.filter((t) => t.level === level)
    const scores = here.flatMap((t) => (states[t.id]?.status === 'done' && states[t.id].score) || [])
    const ready = scores.length >= 2 && scores.reduce((sum, s) => sum + ratio(s), 0) / scores.length >= 0.75
    if (!ready && here.some(open)) return here.find(open)
  }
  return texts.find(open)
}

export const practiceSets = {
  mixed: { title: 'Mixed practice', lead: 'A bit of everything' },
  choice: { title: 'Multiple choice', lead: 'Pick the form that fits' },
  gap: { title: 'Fill in the blank', lead: 'Complete the sentence' },
  spot: { title: 'Find the error', lead: 'One part is wrong. Which one?' },
  correct: { title: 'Correct the sentence', lead: 'Rewrite it so that it works' },
  order: { title: 'Build a sentence', lead: 'Put the parts in an order that works' },
  match: { title: 'Match the pairs', lead: 'Find the partner for each one' },
  write: { title: 'Say it your way', lead: 'Write a line or two, then compare' },
  recall: { title: 'Vocabulary recall', lead: 'Read the meaning, type the word' },
  reading: { title: 'Reading comprehension', lead: 'A short passage and one question' },
  mistakes: { title: 'Review your mistakes', lead: 'Questions you missed last time' },
  review: { title: 'Review today', lead: 'Questions from earlier days, just before you forget them' },
} as const

export type PracticeSet = keyof typeof practiceSets

/**
 * Draws on what has been studied, because an idea is explained before it is tested. When that is not enough for a set,
 * it adds questions from the learner's stage, then from later ones.
 */
export function practicePool(set: PracticeSet, data: Data, size: number): Question[] {
  if (set === 'mistakes') return mistakes(data.answers)
  if (set === 'review') return dueQuestions(data.answers, dayKey())
  const ofKind = questions.filter((q) => set === 'mixed' || q.kind === set)
  const seen = new Set(data.answers.map((a) => a.topic))
  const studied = (q: Question) =>
    q.kind === 'recall' ? !!data.words[q.id.slice('word:'.length)] : data.activities[q.topic]?.status === 'done' || seen.has(q.topic)
  const reach = stages.findIndex((s) => s === currentStage(data.activities))
  let pool = ofKind.filter(studied)
  for (let i = reach; pool.length < size && i < stages.length; i++) {
    const levels = stages.slice(0, i + 1).map((s) => s.level)
    pool = ofKind.filter((q) => studied(q) || levels.includes(levelOf(q)))
  }
  return pool
}

export interface Suggestion {
  category: Category
  title: string
  reason: string
  to: string
}

const isOpen = (states: Record<string, ActivityState>) => (a: Activity) => states[a.id]?.status !== 'done'

/** The next lesson or word choice in the current stage, then its checkpoint. */
function nextStep(data: Data): Suggestion | undefined {
  const { level, name } = currentStage(data.activities)
  const step = topics.filter((t) => t.level === level).find(isOpen(data.activities))
  if (step) return { category: step.category, title: step.title, reason: step.category === 'grammar' ? 'Your next grammar lesson' : 'Close words, side by side', to: step.to }
  const checkpoint = checkpoints[level]
  if (isOpen(data.activities)(checkpoint))
    return { category: 'practice', title: checkpoint.title, reason: `You have met every ${name.toLowerCase()} topic`, to: checkpoint.to }
}

const practise = ({ topic }: TopicState) => `/practice/topic/${topic.id}`

/** What to do next, most useful first: weak spots, mistakes, due words, topics to refresh, then new material. */
export function recommend(data: Data, today: string): Suggestion[] {
  const list: Suggestion[] = []
  const known = topicStates(data.answers)
  const weakest = known.filter((t) => t.state === 'weak').sort((a, b) => ratio(a) - ratio(b))[0]
  if (weakest)
    list.push({
      category: weakest.topic.category,
      title: `Practise ${lowerFirst(weakest.topic.short)} again`,
      reason: `You got ${weakest.correct} of your last ${weakest.total} right`,
      to: practise(weakest),
    })
  const missed = mistakes(data.answers).length
  if (missed >= 3)
    list.push({ category: 'practice', title: 'Review your mistakes', reason: `${missed} questions to try again`, to: '/practice/mistakes' })
  const due = dueWords(data.words, today).length
  if (due) list.push({ category: 'vocabulary', title: 'Review your words', reason: `${due} ready to review`, to: '/vocabulary/review' })
  const refresh = known
    .filter((t) => (t.state === 'learning' || t.state === 'mastered') && t.due <= today)
    .sort((a, b) => (a.due < b.due ? -1 : 1))[0]
  if (refresh)
    list.push({
      category: refresh.topic.category,
      title: `Refresh ${lowerFirst(refresh.topic.short)}`,
      reason: refresh.state === 'mastered' ? 'You know this well. A quick look keeps it that way' : 'A few days have passed, so it’s a good time to look again',
      to: practise(refresh),
    })

  const fresh: Suggestion[] = []
  const step = nextStep(data)
  const reading = nextReading(data.activities)
  if (step) fresh.push(step)
  if (reading) fresh.push({ category: 'reading', title: reading.title, reason: 'The next text on your shelf', to: reading.to })
  if (!due && newWords(data.words).length)
    fresh.push({ category: 'vocabulary', title: 'Learn a few new words', reason: 'Five minutes with flashcards', to: '/vocabulary/review' })
  fresh.push({ category: 'writing', title: 'Write something short', reason: 'Use what you have learned', to: shortWriting(data).to })
  // The learner's own focus leads the new material.
  fresh.sort((a, b) => Number(b.category === data.settings.focus) - Number(a.category === data.settings.focus))
  return [...list, ...fresh]
}

/** “Articles” → “articles”, but “British or American” keeps its capital. */
export const lowerFirst = (title: string) => (/^(British|American|English)\b/.test(title) ? title : title[0].toLowerCase() + title.slice(1))

const isStarted = (data: Data, category: Category) => (a: Activity) =>
  a.category === category && data.activities[a.id]?.status === 'started'

/** The piece already begun, or the next one that fits into a short session. */
function shortWriting(data: Data): Activity {
  const short = activities.filter((a) => a.category === 'writing' && a.minutes <= 12)
  return activities.find(isStarted(data, 'writing')) ?? short.find(isOpen(data.activities)) ?? short[0]
}

export interface PlanItem {
  category: Category
  title: string
  detail: string
  to: string
  done: boolean
}

export function dailyPlan(data: Data, today: string): PlanItem[] {
  const doneToday = new Set(data.log.filter((e) => dayKey(e.at) === today).map((e) => e.category))
  const review = recommend(data, today).find((s) => s.category === 'grammar' && s.to.startsWith('/practice/topic/'))
  const lesson = activities.find(isStarted(data, 'grammar')) ?? activities.filter((a) => a.category === 'grammar').find(isOpen(data.activities))
  const reading = activities.find(isStarted(data, 'reading')) ?? nextReading(data.activities) ?? activities.find((a) => a.category === 'reading')!
  const writing = shortWriting(data)
  const due = dueWords(data.words, today).length
  const plan: Omit<PlanItem, 'done'>[] = [
    review
      ? { category: 'grammar', title: 'Grammar review', detail: review.title, to: review.to }
      : lesson
        ? { category: 'grammar', title: 'Grammar lesson', detail: lesson.title, to: lesson.to }
        : { category: 'grammar', title: 'Grammar review', detail: 'Look back at any lesson', to: '/grammar' },
    {
      category: 'vocabulary',
      title: 'Vocabulary practice',
      detail: due ? `${due} ${due === 1 ? 'word' : 'words'} ready to review` : 'Meet a few new words',
      to: '/vocabulary/review',
    },
    { category: 'reading', title: 'Quick reading', detail: reading.title, to: reading.to },
    { category: 'writing', title: 'Short writing', detail: writing.title, to: writing.to },
    { category: 'practice', title: 'Knowledge check', detail: 'Eight mixed questions', to: '/practice/mixed' },
  ]
  return plan.map((item) => {
    const done = doneToday.has(item.category)
    return { ...item, done, detail: done ? 'Done for today' : item.detail }
  })
}
