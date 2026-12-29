import { Search } from 'lucide-react'
import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { ActivityList, ActivityRow } from '../components/ActivityRow'
import { AddWordButton, WordDetails, WordHeading, WordStatus } from '../components/Word'
import { Button, EmptyState, FocusPage, LevelLabel, LinkButton, PageHeader, Section, Segmented, cardClass } from '../components/ui'
import { activityById, vocabularyTopics, wordById, wordChoices, words } from '../content'
import { dayKey, dueWords, learnedCount, newWords } from '../lib/learning'
import { useData } from '../lib/store'
import { wordOfTheDay } from './Home'
import { NotFound } from './NotFound'

const ALL = 'All topics'

export function Vocabulary() {
  const { words: states } = useData()
  const [query, setQuery] = useState('')
  const [topic, setTopic] = useState(ALL)
  const today = dayKey()
  const daily = wordOfTheDay(today)
  const due = dueWords(states, today).length
  const fresh = newWords(states).length
  const search = query.trim().toLowerCase()
  const shown = words.filter(
    (w) => (topic === ALL || w.topic === topic) && (w.word.includes(search) || w.definition.toLowerCase().includes(search)),
  )

  return (
    <>
      <PageHeader title="Vocabulary" lead="Meet useful words, then bring them back just before you forget them" />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <section aria-label="Word of the day" className={`${cardClass} p-6 sm:p-8`}>
          <p className="mb-2 text-[0.9375rem] font-semibold text-lavender">Word of the day</p>
          <WordHeading word={daily} />
          <p className="mt-4 text-lg">{daily.definition}</p>
          <p className="mt-3 border-l-2 border-lavender-mid pl-4 font-reading text-[1.0625rem]">{daily.examples[0]}</p>
          <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
            <AddWordButton id={daily.id} />
            <Link to={`/vocabulary/${daily.id}`} className="py-2 font-semibold text-sage">
              Full entry
            </Link>
          </div>
        </section>

        <section aria-labelledby="flashcards" className="flex flex-col rounded-2xl bg-lavender-soft p-6 sm:p-8">
          <h2 id="flashcards" className="text-xl">
            Flashcards
          </h2>
          <p className="mt-2">
            {due
              ? `${due} ${due === 1 ? 'word is' : 'words are'} ready to review today.`
              : fresh
                ? 'Nothing to review right now, so it’s a good time to meet a few new words.'
                : 'Everything is reviewed for now. Your next words will come back soon.'}
          </p>
          <p className="mt-2 text-[0.9375rem] text-lavender">
            {learnedCount(states)} learned, {Object.keys(states).length - learnedCount(states)} in progress, {fresh} new
          </p>
          <div className="mt-auto pt-6">
            {due + fresh > 0 && <LinkButton to="/vocabulary/review">{due ? 'Review now' : 'Learn new words'}</LinkButton>}
          </div>
        </section>
      </div>

      <Section title="Choose the right word" lead="Words that look alike or mean nearly the same, side by side">
        <ActivityList>
          {wordChoices.map((c) => (
            <ActivityRow key={c.id} activity={activityById.get(c.id)!} />
          ))}
        </ActivityList>
      </Section>

      <Section title="All words">
        <label className="relative mb-4 block max-w-md">
          <span className="sr-only">Search words and meanings</span>
          <Search size={18} strokeWidth={1.75} aria-hidden className="absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search words and meanings"
            className="min-h-12 w-full rounded-xl border border-control bg-card pr-4 pl-11 placeholder:text-muted"
          />
        </label>
        <Segmented
          label="Topic"
          options={[ALL, ...vocabularyTopics].map((t) => ({ value: t, label: t }))}
          value={topic}
          onChange={setTopic}
        />
        <p role="status" className="mt-6 mb-3 text-sm text-muted">
          {shown.length} {shown.length === 1 ? 'word' : 'words'}
        </p>
        {shown.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {shown.map((w) => (
              <li key={w.id}>
                <Link
                  to={`/vocabulary/${w.id}`}
                  className={`${cardClass} block h-full p-5 transition-colors duration-150 hover:border-lavender-mid`}
                >
                  <span className="flex items-baseline justify-between gap-3">
                    <span className="font-reading text-xl font-medium">{w.word}</span>
                    <WordStatus id={w.id} />
                  </span>
                  <span className="mt-1 block text-[0.9375rem] text-muted">{w.definition}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            title="No words found"
            action={
              <Button
                variant="secondary"
                onClick={() => {
                  setQuery('')
                  setTopic(ALL)
                }}
              >
                Show all words
              </Button>
            }
          >
            Try a shorter search, or look in every topic.
          </EmptyState>
        )}
      </Section>
    </>
  )
}

export function WordPage() {
  const word = wordById.get(useParams().id!)
  if (!word) return <NotFound />
  const next = words[(words.indexOf(word) + 1) % words.length]
  return (
    <FocusPage title={word.word} back={{ to: '/vocabulary', label: 'Vocabulary' }}>
      <p className="mb-2 flex flex-wrap gap-x-3">
        <span className="text-sm text-muted">{word.topic}</span>
        <LevelLabel level={word.level} />
        <WordStatus id={word.id} />
      </p>
      <WordHeading word={word} as="h1" />
      <div className="mt-6">
        <WordDetails word={word} />
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <AddWordButton id={word.id} />
        <LinkButton to={`/vocabulary/${next.id}`} variant="quiet">
          Next word: {next.word}
        </LinkButton>
      </div>
    </FocusPage>
  )
}
