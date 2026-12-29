import Dexie, { type EntityTable } from 'dexie'
import type { Category, QuestionKind } from '../content'

export interface Settings {
  id: 'me'
  name: string
  focus: Category
  dailyTarget: number
  accent: 'en-GB' | 'en-US'
  theme: 'light' | 'dark' | 'system'
  textSize: number
}
/** Progress through one activity. A checkpoint is `done` only once it has been passed. */
export interface ActivityState {
  id: string
  category: Category
  status: 'started' | 'done'
  /** 0 to 1 */
  progress: number
  updatedAt: number
  score?: { correct: number; total: number }
}
export interface Answer {
  n?: number
  questionId: string
  topic: string
  kind: QuestionKind
  correct: boolean
  at: number
}
export interface WordState {
  id: string
  box: number
  due: string
  /** When it was last rated, so devices can agree on the newest. */
  at?: number
}
export interface WritingDraft {
  id: string
  texts: string[]
  checked: number[]
  /** When it was last edited. */
  at?: number
  /** The `at` of the last version that came from another device. An open editor reloads when it changes. */
  pulled?: number
}
export interface LogEntry {
  n?: number
  category: Category
  title: string
  detail: string
  at: number
}

export interface Data {
  settings: Settings
  activities: Record<string, ActivityState>
  /** Oldest first. */
  answers: Answer[]
  words: Record<string, WordState>
  drafts: Record<string, WritingDraft>
  /** Oldest first. */
  log: LogEntry[]
}

export const defaultSettings: Settings = {
  id: 'me',
  name: '',
  focus: 'grammar',
  dailyTarget: 2,
  accent: 'en-GB',
  theme: 'light',
  textSize: 19,
}

export const db = new Dexie('learn-english') as Dexie & {
  settings: EntityTable<Settings, 'id'>
  activities: EntityTable<ActivityState, 'id'>
  answers: EntityTable<Answer, 'n'>
  words: EntityTable<WordState, 'id'>
  drafts: EntityTable<WritingDraft, 'id'>
  log: EntityTable<LogEntry, 'n'>
}
db.version(1).stores({
  settings: 'id',
  activities: 'id',
  answers: '++n',
  words: 'id',
  drafts: 'id',
  log: '++n',
})

/** Rows from other devices are added at the end, so the order they were saved in is not enough. */
const oldestFirst = (a: { at: number }, b: { at: number }) => a.at - b.at
const byId = <T extends { id: string }>(rows: T[]) => Object.fromEntries(rows.map((row) => [row.id, row]))

// shortcut: loads everything after each change, fine for one learner; query per page if answers reach tens of thousands
export async function loadAll(): Promise<Data> {
  const [settings, activities, answers, words, drafts, log] = await Promise.all([
    db.settings.get('me'),
    db.activities.toArray(),
    db.answers.toArray(),
    db.words.toArray(),
    db.drafts.toArray(),
    db.log.toArray(),
  ])
  return {
    settings: { ...defaultSettings, ...settings },
    activities: byId(activities),
    answers: answers.sort(oldestFirst),
    words: byId(words),
    drafts: byId(drafts),
    log: log.sort(oldestFirst),
  }
}

/** What one device shares with the others. Settings stay on each device. */
export interface Snapshot {
  format: 1
  activities: ActivityState[]
  answers: Answer[]
  words: WordState[]
  drafts: WritingDraft[]
  log: LogEntry[]
}
const shared = [db.activities, db.answers, db.words, db.drafts, db.log]
/** `n` only means something on the device that gave it. */
const withoutN = <T extends { n?: number }>({ n: _, ...row }: T) => row

export const takeSnapshot = (): Promise<Snapshot> =>
  db.transaction('r', shared, async () => ({
    format: 1,
    activities: await db.activities.toArray(),
    answers: (await db.answers.toArray()).map(withoutN),
    words: await db.words.toArray(),
    drafts: await db.drafts.toArray(),
    log: (await db.log.toArray()).map(withoutN),
  }))

/** Finished beats started, then the furthest or best result, then the latest. */
const isAhead = (a: ActivityState, b: ActivityState) =>
  a.status !== b.status ? a.status === 'done' : a.progress !== b.progress ? a.progress > b.progress : a.updatedAt > b.updatedAt

/** Combines another device's records with this one's. Safe to repeat, and never removes an answer. */
export const mergeIn = (other: Snapshot) =>
  db.transaction('rw', shared, async () => {
    for (const theirs of other.activities) {
      const mine = await db.activities.get(theirs.id)
      if (!mine || isAhead(theirs, mine)) await db.activities.put(theirs)
    }
    for (const theirs of other.words) {
      const mine = await db.words.get(theirs.id)
      if (!mine || (theirs.at ?? 0) > (mine.at ?? 0)) await db.words.put(theirs)
    }
    for (const theirs of other.drafts) {
      const mine = await db.drafts.get(theirs.id)
      if (!mine || (theirs.at ?? 0) > (mine.at ?? 0)) await db.drafts.put({ ...theirs, pulled: theirs.at })
    }
    const answerKey = (a: Answer) => `${a.at} ${a.questionId}`
    const answers = new Set((await db.answers.toArray()).map(answerKey))
    await db.answers.bulkAdd(other.answers.filter((a) => !answers.has(answerKey(a))).map(withoutN))
    const logKey = (e: LogEntry) => `${e.at} ${e.title}`
    const log = new Set((await db.log.toArray()).map(logKey))
    await db.log.bulkAdd(other.log.filter((e) => !log.has(logKey(e))).map(withoutN))
  })
