import { Plus } from 'lucide-react'
import type { Word } from '../content'
import { LEARNED_BOX } from '../lib/learning'
import { addWord, useData } from '../lib/store'
import { Button, SpeakButton } from './ui'

export function WordStatus({ id }: { id: string }) {
  const state = useData().words[id]
  if (!state) return null
  return (
    <span className="text-sm font-medium text-lavender">
      {state.box >= LEARNED_BOX ? 'Learned' : 'Learning'}
    </span>
  )
}

/** Both accents, but only when they are written differently. */
export function Pronunciation({ word }: { word: Word }) {
  return (
    <>
      {word.ipaUS ? (
        <>
          <abbr title="British" className="no-underline">
            UK
          </abbr>{' '}
          {word.ipa} ·{' '}
          <abbr title="American" className="no-underline">
            US
          </abbr>{' '}
          {word.ipaUS}
        </>
      ) : (
        word.ipa
      )}{' '}
      · {word.pos}
    </>
  )
}

export function WordHeading({ word, as: Heading = 'h2' }: { word: Word; as?: 'h1' | 'h2' | 'h3' }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <Heading className="font-reading text-[1.75rem] font-medium">{word.word}</Heading>
        <p className="mt-1 text-[0.9375rem] text-muted">
          <Pronunciation word={word} />
        </p>
      </div>
      <SpeakButton text={word.word} label={`Hear “${word.word}”`} />
    </div>
  )
}

export function AddWordButton({ id }: { id: string }) {
  const added = useData().words[id]
  return added ? (
    <p className="flex min-h-11 items-center text-[0.9375rem] text-muted">In your flashcards</p>
  ) : (
    <Button variant="secondary" onClick={() => addWord(id)}>
      <Plus size={18} strokeWidth={1.75} aria-hidden />
      Add to flashcards
    </Button>
  )
}

/** The full dictionary entry. */
export function WordDetails({ word }: { word: Word }) {
  const rows: [string, string[]][] = [
    ['Often used in', word.collocations],
    ['Similar words', word.synonyms],
    ['Opposites', word.antonyms],
  ]
  return (
    <>
      <p className="text-lg">{word.definition}</p>
      <p className="mt-3">{word.explanation}</p>
      <ul className="mt-5 space-y-2 border-l-2 border-lavender-mid pl-4 font-reading text-[1.0625rem]">
        {word.examples.map((example) => (
          <li key={example}>{example}</li>
        ))}
      </ul>
      <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-[8rem_1fr]">
        {rows
          .filter(([, items]) => items.length)
          .map(([label, items]) => (
            <div key={label} className="contents">
              <dt className="text-[0.9375rem] text-muted">{label}</dt>
              <dd className="max-sm:-mt-2">{items.join(', ')}</dd>
            </div>
          ))}
        <dt className="text-[0.9375rem] text-muted">Where it fits</dt>
        <dd className="max-sm:-mt-2">{word.register}</dd>
      </dl>
      {word.confused && (
        <div className="mt-6 border-l-[3px] border-lavender-mid pl-5">
          <h2 className="text-base">Not the same as</h2>
          <dl className="mt-1 space-y-1">
            {word.confused.map(({ word: other, note }) => (
              <div key={other}>
                <dt className="inline font-semibold">{other}: </dt>
                <dd className="inline">{note}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {word.usage && (
        <div className="mt-6 rounded-xl bg-butter-soft px-4 py-3">
          <p className="text-[0.9375rem] font-semibold text-butter">Usage note</p>
          <p className="mt-0.5">{word.usage}</p>
        </div>
      )}
    </>
  )
}
