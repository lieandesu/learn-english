export type Level = 'A2' | 'B1' | 'B2' | 'C1'
export type Category = 'grammar' | 'vocabulary' | 'reading' | 'writing' | 'practice'

/** The learning path, in order. */
export const stages: { level: Level; name: string; aim: string }[] = [
  { level: 'A2', name: 'Foundation', aim: 'Recognise how English sentences work and build your own' },
  { level: 'B1', name: 'Developing', aim: 'Join ideas together and choose the right form for the moment' },
  { level: 'B2', name: 'Intermediate', aim: 'Tell close meanings apart and shape whole paragraphs' },
  { level: 'C1', name: 'Advanced', aim: 'Refine tone, precision and argument until the words are your own' },
]
export const levelNames = Object.fromEntries(stages.map((s) => [s.level, s.name])) as Record<Level, string>

interface QuestionBase {
  id: string
  /** The lesson or reading it belongs to, or 'vocabulary'. */
  topic: string
  explain: string
}
export interface ChoiceQuestion extends QuestionBase {
  kind: 'choice' | 'reading'
  prompt: string
  options: string[]
  answer: number
  /** The paragraph a reading question is about, shown when the question appears on its own. */
  passage?: string
  skill?: ReadingSkill
}
export interface GapQuestion extends QuestionBase {
  kind: 'gap'
  /** Contains ___ where the answer goes. */
  prompt: string
  accept: string[]
}
export interface SpotQuestion extends QuestionBase {
  kind: 'spot'
  parts: string[]
  answer: number
  fix: string
  /** Replaces “Choose the part that has a mistake”, for questions of style. */
  prompt?: string
}
export interface CorrectQuestion extends QuestionBase {
  kind: 'correct'
  sentence: string
  accept: string[]
}
export interface RecallQuestion extends QuestionBase {
  kind: 'recall'
  prompt: string
  example: string
  accept: string[]
}
/** Put the parts in order to build a sentence. */
export interface OrderQuestion extends QuestionBase {
  kind: 'order'
  parts: string[]
  accept: string[]
}
export interface MatchQuestion extends QuestionBase {
  kind: 'match'
  prompt: string
  pairs: [string, string][]
}
/** Open writing, judged by the learner, so it never counts towards a score. */
export interface WriteQuestion extends QuestionBase {
  kind: 'write'
  prompt: string
  source?: string
  sample: string
  lookFor: string[]
}
export type Question =
  | ChoiceQuestion
  | GapQuestion
  | SpotQuestion
  | CorrectQuestion
  | RecallQuestion
  | OrderQuestion
  | MatchQuestion
  | WriteQuestion
export type QuestionKind = Question['kind']

type Draft<Q> = Q extends Question ? Omit<Q, 'id' | 'topic'> : never
export type QuestionDraft = Draft<Question>

export interface GrammarLesson {
  id: string
  title: string
  /** Fits on a book spine. */
  short: string
  level: Level
  minutes: number
  group: 'Tenses' | 'Nouns and details' | 'Building sentences' | 'Style and tone' | 'Varieties of English'
  summary: string
  intro: string
  /** *asterisks* mark the words to notice in rules, notes and examples. */
  rules: { title: string; body: string; pattern?: string }[]
  table?: { caption: string; head: string[]; rows: string[][] }
  note: string
  /** Where British and American English differ. Neither is a mistake. */
  variety?: string
  examples: { text: string; why: string }[]
  mistakes: { wrong: string; right: string; why: string }[]
  /** The mistakes are matters of style: weaker and stronger, not wrong and right. */
  styleNotes?: true
  /** A real message or text. Each line of `text` is a new line on screen. */
  realWorld: { title: string; text: string; notice: string }
  check: QuestionDraft[]
  questions: QuestionDraft[]
  takeaways: string[]
}

export interface Word {
  id: string
  word: string
  pos: string
  topic: string
  level: Level
  ipa: string
  /** Only when the American pronunciation is written differently. */
  ipaUS?: string
  definition: string
  explanation: string
  /** How formal it is, and where it fits. */
  register: string
  /** Words that learners mix up with this one. */
  confused?: { word: string; note: string }[]
  examples: string[]
  synonyms: string[]
  antonyms: string[]
  collocations: string[]
  /** British and American differences, or a point of grammar. */
  usage?: string
  /** Other spellings to accept when the learner types the word. */
  variants?: string[]
}

/** Close words taught side by side. */
export interface WordChoice {
  id: string
  title: string
  short: string
  level: Level
  intro: string
  words: { word: string; meaning: string; register: string; example: string }[]
  /** The quick test that separates them. */
  decide: string
  note: string
  questions: QuestionDraft[]
}

export const readingSkills = {
  detail: 'Find it in the text',
  vocabulary: 'A word in context',
  inference: 'Read between the lines',
} as const
export type ReadingSkill = keyof typeof readingSkills

export interface Reading {
  id: string
  title: string
  /** For the book spine, when the title is too long for it. */
  short?: string
  genre:
    | 'Short story'
    | 'Literary excerpt'
    | 'Article'
    | 'Biography'
    | 'History'
    | 'Science and psychology'
    | 'Philosophy'
    | 'Essay'
    | 'Opinion'
    | 'Practical guide'
  topic: 'Daily life' | 'People and family' | 'Work and communication' | 'Mind and learning' | 'Past and present'
  level: Level
  summary: string
  /** Sets the scene before the text begins. */
  intro: string
  /** What this text helps the reader practise. Finishes “You will practise…”. */
  objective: string
  /** [[word]] or [[shown text|word-id]] links to a vocabulary entry. */
  paragraphs: string[]
  questions: { skill: ReadingSkill; prompt: string; options: string[]; answer: number; explain: string; para: number }[]
  /** Old or unusual words the reader needs before starting. */
  glossary?: { word: string; meaning: string }[]
  /** Open questions with no single right answer. */
  discuss: string[]
  /** An optional short piece of writing. */
  reflection: string
  /** Where an excerpt, or the facts in an original text, come from. */
  sources?: { label: string; url?: string }[]
}

export interface Book {
  title: string
  author: string
  level: Level
  why: string
}

interface WritingBase {
  id: string
  title: string
  short?: string
  level: Level
  minutes: number
  brief: string
  example: { before: string; after: string; why: string }
  tips: string[]
  checklist: string[]
}
export interface RewriteTask extends WritingBase {
  kind: 'improve' | 'paraphrase'
  items: { source: string; hint: string; sample: string; why: string }[]
}
export interface ComposeTask extends WritingBase {
  kind: 'journal' | 'message' | 'paragraph' | 'creative' | 'essay'
  /** Suggested length in words. */
  words: [number, number]
}
export type WritingTask = RewriteTask | ComposeTask
