import { type Question, questionById } from '../content'

/**
 * Where the learner stopped, so that closing a lesson or a quiz loses nothing. Kept on this device only,
 * and in localStorage because it must be saved before the tab closes.
 */
const KEY = 'english-places'

export interface QuizPlace {
  round: Question[]
  index: number
  missed: Question[]
  retry: boolean
}
interface Places {
  steps: Record<string, { step: number; at: number }>
  quizzes: Record<string, { round: string[]; index: number; missed: string[]; retry: boolean }>
}

function read(): Places {
  try {
    return { steps: {}, quizzes: {}, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    return { steps: {}, quizzes: {} }
  }
}

function change(edit: (places: Places) => void) {
  const places = read()
  edit(places)
  try {
    localStorage.setItem(KEY, JSON.stringify(places))
  } catch {
    // Storage is blocked, so the quiz still works but starts again next time.
  }
}

export const loadStep = (lesson: string) => read().steps[lesson]
export const saveStep = (lesson: string, step: number) => change((p) => (p.steps[lesson] = { step, at: Date.now() }))

const ids = (list: Question[]) => list.map((q) => q.id)
export const saveQuiz = (id: string, { round, index, missed, retry }: QuizPlace) =>
  change((p) => (p.quizzes[id] = { round: ids(round), index, missed: ids(missed), retry }))
export const clearQuiz = (id: string) => change((p) => delete p.quizzes[id])

/** Undefined when there is none, or when an update has removed one of its questions since. */
export function loadQuiz(id: string): QuizPlace | undefined {
  const saved = read().quizzes[id]
  if (!saved || !(saved.index < saved.round.length)) return
  const find = (list: string[]) => list.flatMap((q) => questionById.get(q) ?? [])
  const round = find(saved.round)
  if (round.length === saved.round.length) return { ...saved, round, missed: find(saved.missed) }
}

export function clearPlaces() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Storage is blocked, so nothing was kept.
  }
}
