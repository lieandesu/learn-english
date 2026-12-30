import { grammarLessons } from './grammar'
import { readings as unsortedReadings } from './readings'
import { type Category, type ChoiceQuestion, type Level, type Question, type QuestionDraft, type RecallQuestion, stages } from './types'
import { words } from './vocabulary'
import { wordChoices } from './wordChoices'
import { writingTasks as unsortedTasks } from './writing'

export * from './types'
export { grammarLessons } from './grammar'
export { books } from './readings'
export { vocabularyTopics, words } from './vocabulary'
export { wordChoices } from './wordChoices'
export { writingKinds } from './writing'

const levelOrder = stages.map((s) => s.level)
/** Easier first, keeping the written order inside each level. */
export const byLevel = <T extends { level: Level }>(items: T[]) =>
  [...items].sort((a, b) => levelOrder.indexOf(a.level) - levelOrder.indexOf(b.level))

export const readings = byLevel(unsortedReadings)
export const writingTasks = byLevel(unsortedTasks)

/** [[word]] and [[shown text|word-id]] → alternating plain text and word links. */
export function splitWordLinks(paragraph: string): (string | { text: string; wordId: string })[] {
  return paragraph.split(/(\[\[.+?\]\])/).map((part) => {
    if (!part.startsWith('[[')) return part
    const [text, wordId = text] = part.slice(2, -2).split('|')
    return { text, wordId }
  })
}

export const plainText = (paragraph: string) =>
  splitWordLinks(paragraph)
    .map((part) => (typeof part === 'string' ? part : part.text))
    .join('')

/** Based on 130 words a minute, a comfortable pace in a second language. */
export const readingMinutes = (paragraphs: string[]) =>
  Math.max(1, Math.round(paragraphs.join(' ').split(/\s+/).length / 130))

// Saved answers use these ids, so add new questions at the end of a list.
const number = (topic: string, drafts: QuestionDraft[], prefix = ''): Question[] =>
  drafts.map((q, i) => ({ ...q, id: `${topic}:${prefix}${i}`, topic }))

/** The two quick questions inside a lesson, before its practice. */
export const checkQuestions = new Map(grammarLessons.map((l) => [l.id, number(l.id, l.check, 'c')]))

const readingQuestions: ChoiceQuestion[] = readings.flatMap((reading) =>
  reading.questions.map(({ para, ...q }, i) => ({
    ...q,
    kind: 'reading',
    id: `${reading.id}:${i}`,
    topic: reading.id,
    passage: plainText(reading.paragraphs[para]),
  })),
)

/** Hides the word, in any of its forms, in its own example sentence. */
export function blankOut(example: string, word: string) {
  const stem = word.replace(/(e|s|y)$/, '')
  return example.replace(new RegExp(`\\b${stem}\\w*`, 'i'), (match) => match[0] + '____')
}

const recallQuestions: RecallQuestion[] = words.map((w) => ({
  kind: 'recall',
  id: `word:${w.id}`,
  topic: 'vocabulary',
  prompt: w.definition,
  example: blankOut(w.examples[0], w.word),
  accept: [w.word, ...(w.variants ?? [])],
  explain: `${w.word} (${w.pos}): ${w.examples[1]}`,
}))

/** Everything practice can draw on. */
export const questions: Question[] = [
  ...grammarLessons.flatMap((l) => number(l.id, l.questions)),
  ...wordChoices.flatMap((c) => number(c.id, c.questions)),
  ...readingQuestions,
  ...recallQuestions,
]

const byId = <T extends { id: string }>(items: T[]) => new Map(items.map((item) => [item.id, item]))
export const questionById = byId([...questions, ...[...checkQuestions.values()].flat()])
export const wordById = byId(words)
export const lessonById = byId(grammarLessons)
export const wordChoiceById = byId(wordChoices)
export const readingById = byId(readings)
export const writingById = byId(writingTasks)

const noteGroups = ['Building sentences', 'Tenses', 'Nouns and details', 'Style and tone', 'Varieties of English'] as const
/** The topics on the Notes page, each with the ids of its lessons or word choices. */
export const noteTopics: { title: string; ids: string[] }[] = [
  ...noteGroups.map((title) => ({ title, ids: grammarLessons.filter((l) => l.group === title).map((l) => l.id) })),
  { title: 'Choosing the right word', ids: wordChoices.map((c) => c.id) },
]

/** Anything on the learning path that can be started and finished. */
export interface Activity {
  id: string
  category: Category
  title: string
  short: string
  level: Level
  summary: string
  minutes: number
  to: string
}
const checkpointId = (level: Level) => `checkpoint-${level}`

export const activities: Activity[] = stages.flatMap(({ level, name }) => {
  const at = <T extends { level: Level }>(items: T[]) => items.filter((item) => item.level === level)
  return [
    ...at(grammarLessons).map((l): Activity => ({ ...l, category: 'grammar', to: `/grammar/${l.id}` })),
    ...at(wordChoices).map((c): Activity => ({ ...c, category: 'vocabulary', summary: c.words.map((w) => w.word).join(' · '), minutes: 6, to: `/vocabulary/choose/${c.id}` })),
    ...at(readings).map((r): Activity => ({ ...r, short: r.short ?? r.title, category: 'reading', minutes: readingMinutes(r.paragraphs), to: `/reading/${r.id}` })),
    ...at(writingTasks).map((t): Activity => ({ ...t, short: t.short ?? t.title, category: 'writing', summary: t.brief, to: `/writing/${t.id}` })),
    {
      id: checkpointId(level),
      category: 'practice',
      title: `${name} checkpoint`,
      short: 'Checkpoint',
      level,
      summary: 'Twelve questions from across this stage, to see what has stayed with you',
      minutes: 10,
      to: `/checkpoint/${level}`,
    },
  ]
})
export const activityById = byId(activities)
export const checkpoints = Object.fromEntries(stages.map((s) => [s.level, activityById.get(checkpointId(s.level))!])) as Record<Level, Activity>

const wordLevels = new Map(words.map((w) => [`word:${w.id}`, w.level]))
export const levelOf = (q: Question) => wordLevels.get(q.id) ?? activityById.get(q.topic)!.level
