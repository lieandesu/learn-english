import { useEffect, useRef, useState } from 'react'
import { Button, DoneMark, EmptyState, FocusPage, LinkButton } from '../components/ui'
import { Pronunciation, WordHeading } from '../components/Word'
import type { Word } from '../content'
import { type Rating, dayKey, dueWords, newWords } from '../lib/learning'
import { addLog, rateWord, useData } from '../lib/store'

const NEW_PER_SESSION = 6
const SESSION_SIZE = 12

const ratings: { rating: Rating; label: string; note: string }[] = [
  { rating: 'again', label: 'Not yet', note: 'Show it again soon' },
  { rating: 'hard', label: 'Almost', note: 'Keep it close' },
  { rating: 'good', label: 'I knew it', note: 'Wait a bit longer' },
]

export function Flashcards() {
  const { words: states } = useData()
  // Chosen once, so the pile does not change while it is being reviewed.
  const [cards] = useState(() => {
    const due = dueWords(states, dayKey()).slice(0, SESSION_SIZE)
    return [...due, ...newWords(states).slice(0, Math.min(NEW_PER_SESSION, SESSION_SIZE - due.length))]
  })
  const [queue, setQueue] = useState(cards)
  const [index, setIndex] = useState(0)
  const [known, setKnown] = useState(0)
  const back = { to: '/vocabulary', label: 'Vocabulary' }
  const heading = useRef<HTMLHeadingElement>(null)
  const finished = cards.length > 0 && index === queue.length

  useEffect(() => {
    if (finished) heading.current?.focus()
  }, [finished])

  if (!cards.length)
    return (
      <FocusPage title="Flashcards" back={back}>
        <h1 className="sr-only">Flashcards</h1>
        <EmptyState title="Every word is resting" action={<LinkButton to="/practice/recall">Try vocabulary recall</LinkButton>}>
          There is nothing to review today. Words come back when it is time to refresh them.
        </EmptyState>
      </FocusPage>
    )

  function rate(rating: Rating) {
    const card = queue[index]
    // Only the first rating moves the word. Repeats in the same session are extra practice.
    if (index < cards.length) {
      void rateWord(card.id, rating)
      if (rating === 'good') setKnown(known + 1)
    }
    const repeat = rating === 'again'
    if (repeat) setQueue([...queue, card])
    else if (index + 1 === queue.length)
      void addLog({ category: 'vocabulary', title: 'Flashcards', detail: `${cards.length} ${cards.length === 1 ? 'word' : 'words'} reviewed` })
    setIndex(index + 1)
  }

  return (
    <FocusPage title="Flashcards" back={back} progress={index / queue.length} width="max-w-xl">
      {finished ? (
        <div className="animate-enter">
          <div className="flex items-center gap-4">
            <DoneMark size={44} />
            <h1 ref={heading} tabIndex={-1} className="text-2xl outline-none">
              {cards.length} {cards.length === 1 ? 'word' : 'words'} reviewed
            </h1>
          </div>
          <p className="mt-3 text-muted">
            {known === cards.length
              ? 'You knew all of them. They will come back after a longer rest.'
              : `You knew ${known} straight away. The others will come back sooner, so they have time to settle.`}
          </p>
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {cards.map((w) => (
              <li key={w.id} className="py-3">
                <span className="font-reading text-lg font-medium">{w.word}</span>
                <span className="block text-[0.9375rem] text-muted">{w.definition}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton to="/practice/recall">Practise typing words</LinkButton>
            <LinkButton to="/" variant="secondary">
              Back to home
            </LinkButton>
          </div>
        </div>
      ) : (
        <>
          <h1 className="sr-only">Flashcards</h1>
          <p className="mb-4 text-sm text-muted">
            Card {index + 1} of {queue.length}
            {index >= cards.length ? ' · One more look' : !states[queue[index].id] && ' · New word'}
          </p>
          <Card key={index} word={queue[index]} onRate={rate} autoFocus={index > 0} />
        </>
      )}
    </FocusPage>
  )
}

function Card({ word, onRate, autoFocus }: { word: Word; onRate: (rating: Rating) => void; autoFocus: boolean }) {
  const [flipped, setFlipped] = useState(false)
  const show = useRef<HTMLButtonElement>(null)
  const answer = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (autoFocus) show.current?.focus()
  }, [autoFocus])
  useEffect(() => {
    if (flipped) answer.current?.focus()
  }, [flipped])

  const face = 'flip-face rounded-3xl border border-line bg-card p-6 sm:p-8'
  return (
    <div className="animate-enter">
      <div className="flip-scene">
        <div className="flip-card min-h-80" data-flipped={flipped}>
          <div className={`${face} flex flex-col items-center justify-center text-center`} inert={flipped}>
            <p className="font-reading text-4xl font-medium">{word.word}</p>
            <p className="mt-3 text-muted">
              <Pronunciation word={word} />
            </p>
            <p className="mt-8 text-[0.9375rem] text-muted">Say the meaning to yourself, then turn the card</p>
          </div>
          <div ref={answer} tabIndex={-1} className={`${face} flip-back outline-none`} inert={!flipped}>
            <WordHeading word={word} />
            <p className="mt-4 text-lg">{word.definition}</p>
            <p className="mt-4 border-l-2 border-lavender-mid pl-4 font-reading text-[1.0625rem]">{word.examples[0]}</p>
            <p className="mt-4 text-[0.9375rem] text-muted">{word.collocations.join(', ')}</p>
          </div>
        </div>
      </div>
      <div className="mt-6 min-h-32">
        {flipped ? (
          <fieldset>
            <legend className="mb-3 w-full text-center text-[0.9375rem] text-muted">Did you know it?</legend>
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              {ratings.map(({ rating, label, note }) => (
                <Button
                  key={rating}
                  variant={rating === 'good' ? 'primary' : 'secondary'}
                  onClick={() => onRate(rating)}
                  className="flex-col gap-0.5! px-2!"
                >
                  {label}
                  <span className="text-[0.8125rem] leading-tight font-normal">{note}</span>
                </Button>
              ))}
            </div>
          </fieldset>
        ) : (
          <Button ref={show} onClick={() => setFlipped(true)} className="w-full">
            Show meaning
          </Button>
        )}
      </div>
    </div>
  )
}
