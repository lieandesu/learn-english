import type { QuestionDraft } from './types'

// Short forms for writing questions. Every one takes the explanation last.
export const choice = (prompt: string, options: string[], answer: number, explain: string): QuestionDraft => ({ kind: 'choice', prompt, options, answer, explain })
export const gap = (prompt: string, accept: string[], explain: string): QuestionDraft => ({ kind: 'gap', prompt, accept, explain })
/** `sentence` is split at each | into the parts the learner chooses from. */
export const spot = (sentence: string, answer: number, fix: string, explain: string, prompt?: string): QuestionDraft => ({
  kind: 'spot', parts: sentence.split('|').map((part) => part.trim()), answer, fix, explain, prompt,
})
export const correct = (sentence: string, accept: string[], explain: string): QuestionDraft => ({ kind: 'correct', sentence, accept, explain })
/** `sentence` is split at each | into tiles to put in order. `others` lists any other order that is also right. */
export const order = (sentence: string, explain: string, others: string[] = []): QuestionDraft => {
  const parts = sentence.split('|').map((part) => part.trim())
  return { kind: 'order', parts, accept: [parts.join(' '), ...others], explain }
}
export const match = (prompt: string, pairs: [string, string][], explain: string): QuestionDraft => ({ kind: 'match', prompt, pairs, explain })
/** Open writing. The learner compares with the sample and judges their own answer. */
export const write = (prompt: string, sample: string, lookFor: string[], explain: string, source?: string): QuestionDraft => ({
  kind: 'write', prompt, sample, lookFor, explain, source,
})
