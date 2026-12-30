import { X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { Quiz } from '../components/Quiz'
import { AddWordButton, Pronunciation } from '../components/Word'
import { Button, FocusPage, LevelLabel, LinkButton, Section, SpeakButton } from '../components/ui'
import { type Reading, questions, readingById, readingMinutes, readings, splitWordLinks, wordById } from '../content'
import { nextReading, scoreText } from '../lib/learning'
import { completeActivity, saveDraft, saveProgress, saveSettings, useData } from '../lib/store'
import { useAutosave } from '../lib/useAutosave'
import { NotFound } from './NotFound'

const textSizes = [17, 19, 21, 24]

export function ReadingView() {
  const reading = readingById.get(useParams().id!)
  return reading ? <Reader key={reading.id} reading={reading} /> : <NotFound />
}

function Reader({ reading }: { reading: Reading }) {
  const { activities, drafts, settings } = useData()
  const activity = activities[reading.id]
  const article = useRef<HTMLElement>(null)
  const opened = useRef<HTMLButtonElement | null>(null)
  const [resumeAt] = useState(activity?.status === 'started' ? activity.progress : 0)
  const [progress, setProgress] = useState(resumeAt)
  const [wordId, setWordId] = useState<string | null>(null)
  const suggested = nextReading(activities)
  const following = suggested && suggested.id !== reading.id ? suggested : readings[(readings.indexOf(reading) + 1) % readings.length]

  useEffect(() => {
    let timer = 0
    let furthest = resumeAt
    // How far to scroll until the end of the text is on screen.
    const distance = () => scrollY + article.current!.getBoundingClientRect().bottom - innerHeight
    const measure = () => {
      const end = distance()
      return end <= 0 ? 1 : Math.min(1, Math.max(0, scrollY / end))
    }
    const onScroll = () => {
      const now = measure()
      setProgress(now)
      if (now <= furthest) return
      furthest = now
      clearTimeout(timer)
      timer = window.setTimeout(() => saveProgress(reading.id, 'reading', furthest), 400)
    }
    if (resumeAt > 0) window.scrollTo(0, distance() * resumeAt)
    setProgress(measure())
    addEventListener('scroll', onScroll, { passive: true })
    return () => {
      removeEventListener('scroll', onScroll)
      clearTimeout(timer)
      if (furthest > resumeAt) void saveProgress(reading.id, 'reading', furthest)
    }
  }, [reading.id, resumeAt])

  const finish = (detail: string, score?: { correct: number; total: number }) =>
    completeActivity({ id: reading.id, category: 'reading', score }, { title: reading.title, detail })

  function closeNote() {
    setWordId(null)
    opened.current?.focus()
  }

  const size = textSizes.indexOf(settings.textSize)
  return (
    <FocusPage
      title={reading.title}
      back={{ to: '/reading', label: 'Reading' }}
      progress={progress}
      width="max-w-5xl"
      controls={
        <div role="group" aria-label="Text size" className="flex">
          <SizeButton label="Smaller text" className="text-sm" disabled={size <= 0} onClick={() => saveSettings({ textSize: textSizes[size - 1] })} />
          <SizeButton
            label="Larger text"
            className="text-xl"
            disabled={size === textSizes.length - 1}
            onClick={() => saveSettings({ textSize: textSizes[size + 1] })}
          />
        </div>
      }
    >
      <div className="grid gap-x-12 lg:grid-cols-[minmax(0,40rem)_16rem] lg:justify-center">
        <div className="min-w-0">
          <article ref={article} className="font-reading" style={{ fontSize: settings.textSize }}>
            <p className="font-sans">
              <LevelLabel level={reading.level} minutes={readingMinutes(reading.paragraphs)} />
              <span className="text-sm text-muted"> · {reading.genre}</span>
            </p>
            <h1 className="mt-2 font-reading text-[1.750em] leading-tight font-medium">{reading.title}</h1>
            <p className="mt-3 text-muted">{reading.summary}</p>
            <div className="mt-6 rounded-2xl bg-coral-soft p-5 font-sans text-base">
              <h2 className="text-base text-coral">Before you read</h2>
              <p className="mt-1">{reading.intro}</p>
              <p className="mt-3 text-[0.9375rem]">
                <span className="font-semibold">You will practise </span>
                {reading.objective}.
              </p>
              {reading.glossary && (
                <dl className="mt-3 space-y-1 text-[0.9375rem]">
                  {reading.glossary.map(({ word, meaning }) => (
                    <div key={word}>
                      <dt className="inline font-semibold">{word}: </dt>
                      <dd className="inline">{meaning}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>
            <div className="mt-8 space-y-[1.2em] leading-[1.8]">
              {reading.paragraphs.map((paragraph) => (
                <p key={paragraph}>
                  {splitWordLinks(paragraph).map((part, i) =>
                    typeof part === 'string' ? (
                      part
                    ) : (
                      <button
                        key={i}
                        type="button"
                        aria-expanded={wordId === part.wordId}
                        onClick={(e) => {
                          opened.current = e.currentTarget
                          setWordId(part.wordId)
                        }}
                        className="rounded-[3px] bg-butter-soft box-decoration-clone px-0.5 underline decoration-butter/60 decoration-dotted underline-offset-4 transition-colors duration-150 aria-expanded:bg-lavender-soft"
                      >
                        {part.text}
                      </button>
                    ),
                  )}
                </p>
              ))}
            </div>
          </article>
          {reading.sources && (
            <div className="mt-8 text-sm text-muted">
              <h2 className="text-sm">{reading.genre === 'Literary excerpt' ? 'Source' : 'Where the facts come from'}</h2>
              <ul className="mt-1 space-y-1">
                {reading.sources.map(({ label, url }) => (
                  <li key={label}>
                    {url ? (
                      <a href={url} target="_blank" rel="noreferrer" className="inline-block py-0.5 underline underline-offset-4">
                        {label}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      label
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <Section title="Check your understanding" lead="Look back at the text whenever you like" className="mt-14 border-t border-line pt-10">
            <Quiz
              id={reading.id}
              questions={questions.filter((q) => q.topic === reading.id)}
              showPassage={false}
              onFinish={(score) => finish(scoreText(score), score)}
            >
              <LinkButton to={`/reading/${following.id}`}>Read next: {following.title}</LinkButton>
              <LinkButton to="/reading" variant="secondary">
                Back to reading
              </LinkButton>
            </Quiz>
          </Section>
          <Section title="Think further" lead="There is no answer to check here. Say your thoughts aloud, or talk them over with somebody" className="mt-12">
            <ul className="space-y-4">
              {reading.discuss.map((question) => (
                <li key={question} className="border-l-2 border-ribbon pl-4 text-lg">
                  {question}
                </li>
              ))}
            </ul>
          </Section>
          <Reflection key={drafts[`reflect-${reading.id}`]?.pulled} reading={reading} />
          {activity?.status !== 'done' && (
            <Button variant="quiet" className="mt-8 -ml-5" onClick={() => finish('Read to the end')}>
              Mark as finished without questions
            </Button>
          )}
        </div>

        <div className="max-lg:contents">
          {wordId ? (
            <WordNote key={wordId} id={wordId} onClose={closeNote} />
          ) : (
            <p className="sticky top-24 text-[0.9375rem] text-muted max-lg:hidden">Choose a marked word and its meaning appears here.</p>
          )}
        </div>
      </div>
    </FocusPage>
  )
}

/** Optional writing about the text, kept with the other drafts. */
function Reflection({ reading }: { reading: Reading }) {
  const id = `reflect-${reading.id}`
  const [text, setText] = useState(useData().drafts[id]?.texts[0] ?? '')
  useAutosave(text, (value) => saveDraft({ id, texts: [value], checked: [] }))
  return (
    <Section title="Write a little" lead="Optional. It is saved here as you type">
      <p id={id} className="mb-4">
        {reading.reflection}
      </p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        aria-label="Your reflection"
        aria-describedby={id}
        placeholder="Start anywhere"
        className="field-sizing-content min-h-36 w-full rounded-2xl border border-control bg-card p-5 font-reading text-lg leading-[1.8] placeholder:text-muted focus:border-sage focus:ring-1 focus:ring-sage focus:outline-none"
      />
    </Section>
  )
}

function SizeButton({ label, className, ...props }: { label: string; className: string; disabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`grid size-11 place-items-center rounded-lg font-reading transition-colors duration-150 hover:bg-paper-deep disabled:opacity-40 ${className}`}
      {...props}
    >
      A
    </button>
  )
}

/** A note in the margin on wide screens, a sheet at the bottom on small ones. */
function WordNote({ id, onClose }: { id: string; onClose: () => void }) {
  const word = wordById.get(id)!
  const note = useRef<HTMLElement>(null)
  useEffect(() => note.current?.focus({ preventScroll: true }), [])
  return (
    <aside
      ref={note}
      tabIndex={-1}
      aria-label={`Meaning of ${word.word}`}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="animate-enter z-30 border-line bg-card outline-none max-lg:fixed max-lg:inset-x-0 max-lg:bottom-0 max-lg:rounded-t-2xl max-lg:border-t max-lg:p-5 max-lg:pb-[calc(1.250rem+env(safe-area-inset-bottom))] lg:sticky lg:top-24 lg:rounded-2xl lg:border lg:p-5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="font-reading text-xl font-medium">{word.word}</p>
          <p className="text-sm text-muted">
            <Pronunciation word={word} />
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="-mt-2 -mr-2 grid size-11 place-items-center rounded-lg text-muted hover:text-ink">
          <X size={18} strokeWidth={1.75} aria-hidden />
        </button>
      </div>
      <p className="mt-2">{word.definition}</p>
      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1">
        <SpeakButton text={word.word} label={`Hear “${word.word}”`} />
        <AddWordButton id={id} />
        <Link to={`/vocabulary/${id}`} className="py-2 text-[0.9375rem] font-semibold text-sage">
          Full entry
        </Link>
      </div>
    </aside>
  )
}
