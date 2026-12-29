import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { ActivityChart } from '../components/ActivityChart'
import { Shelf } from '../components/Shelf'
import { CategoryIcon, EmptyState, LinkButton, Meter, PageHeader, Section, cardClass } from '../components/ui'
import { activityById, readings, stages, words } from '../content'
import { type Score, type TopicState, dayKey, dueWords, learnedCount, marked, practiceSets, ratio, scoreBy, scoreText, stateLabels, topicStates } from '../lib/learning'
import { useData } from '../lib/store'
import { Stats } from './Home'

const date = (at: number) => new Date(at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })

export function Progress() {
  const data = useData()
  const today = dayKey()

  if (!data.log.length && !data.answers.length)
    return (
      <>
        <PageHeader title="Progress" lead="What you have done, and what to look at next" />
        <EmptyState title="Your story starts with one lesson" action={<LinkButton to="/">Choose something to do</LinkButton>}>
          Finish an activity and this page will show what is going well and what needs another look.
        </EmptyState>
      </>
    )

  const topics = topicStates(data.answers).sort((a, b) => ratio(a) - ratio(b))
  const kinds = scoreBy(marked(data.answers), (a) => a.kind).sort((a, b) => ratio(b) - ratio(a))
  const read = readings.filter((r) => data.activities[r.id]).sort((a, b) => data.activities[b.id].updatedAt - data.activities[a.id].updatedAt)

  return (
    <>
      <PageHeader title="Progress" lead="What you have done, and what to look at next" />
      <Stats data={data} today={today} />

      <Section title="Learning activity">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <div className={`${cardClass} p-5 sm:p-6`}>
            <ActivityChart log={data.log} today={today} />
          </div>
          <div>
            <h3 className="mb-1 text-base">Most recent</h3>
            {data.log.length ? (
              <ul className="divide-y divide-line">
                {data.log
                  .slice(-5)
                  .reverse()
                  .map((entry) => (
                    <li key={entry.n} className="flex items-center gap-3 py-2.5">
                      <CategoryIcon category={entry.category} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold">{entry.title}</span>
                        <span className="block text-sm text-muted">{entry.detail}</span>
                      </span>
                      <span className="text-sm text-muted">{date(entry.at)}</span>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-muted">Finish an activity to see it here.</p>
            )}
          </div>
        </div>
      </Section>

      <div className="grid gap-x-12 lg:grid-cols-2">
        <Section title="What you know" lead="Finishing a lesson is only the start. This comes from your last ten answers in each topic, weakest first">
          {topics.length ? (
            <ScoreList
              scores={topics}
              label={(key) => (
                <Link to={`/practice/topic/${key}`} className="inline-block py-1 underline decoration-line underline-offset-4 hover:decoration-current">
                  {activityById.get(key)!.short}
                </Link>
              )}
              name={(key) => activityById.get(key)!.short}
            />
          ) : (
            <p className="text-muted">Answer a few questions in any lesson to see your strengths.</p>
          )}
        </Section>
        <Section title="Accuracy by exercise">
          {kinds.length ? (
            <ScoreList
              scores={kinds}
              label={(key) => practiceSets[key as keyof typeof practiceSets].title}
              name={(key) => practiceSets[key as keyof typeof practiceSets].title}
            />
          ) : (
            <p className="text-muted">Try any exercise to see how you are doing.</p>
          )}
        </Section>
        <VocabularyStatus due={dueWords(data.words, today).length} learned={learnedCount(data.words)} met={Object.keys(data.words).length} />
        <Section title="Reading history">
          {read.length ? (
            <ul className="divide-y divide-line border-y border-line">
              {read.map((r) => {
                const { status, score, updatedAt, progress } = data.activities[r.id]
                return (
                  <li key={r.id} className="flex items-baseline justify-between gap-4 py-3">
                    <span>
                      <Link to={`/reading/${r.id}`} className="inline-block py-0.5 font-reading text-lg hover:underline hover:underline-offset-4">
                        {r.title}
                      </Link>
                      <span className="block text-sm text-muted">
                        {status === 'started' ? `${Math.round(progress * 100)}% read` : score ? scoreText(score) : 'Finished'}
                      </span>
                    </span>
                    <span className="shrink-0 text-sm text-muted">{date(updatedAt)}</span>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-muted">
              Nothing read yet.{' '}
              <Link to="/reading" className="font-semibold text-sage underline underline-offset-4">
                Choose a text
              </Link>
            </p>
          )}
        </Section>
      </div>

      <Section title="Your whole shelf" lead="Grammar in green, words in lavender, reading in coral, writing in yellow">
        <div className="space-y-8">
          {stages.map(({ level, name }) => (
            <div key={level}>
              <h3 className="mb-3 text-base">{name}</h3>
              <Shelf level={level} />
            </div>
          ))}
        </div>
      </Section>
    </>
  )
}

function ScoreList({
  scores,
  label,
  name,
}: {
  scores: (Score & Partial<TopicState>)[]
  label: (key: string) => ReactNode
  name: (key: string) => string
}) {
  return (
    <ul className="space-y-4">
      {scores.map((s) => (
        <li key={s.key}>
          <div className="mb-1.5 flex items-baseline justify-between gap-4">
            <span className="font-semibold">{label(s.key)}</span>
            <span className="text-sm text-muted tabular-nums">
              {s.state && `${stateLabels[s.state]} · `}
              {s.correct} of {s.total}
            </span>
          </div>
          <Meter value={ratio(s)} label={`${name(s.key)} accuracy`} tone={s.state === 'weak' ? 'bg-ribbon' : 'bg-sage'} />
        </li>
      ))}
    </ul>
  )
}

function VocabularyStatus({ due, learned, met }: { due: number; learned: number; met: number }) {
  const parts = [
    { label: 'Learned', count: learned, color: 'bg-lavender' },
    { label: 'Learning', count: met - learned, color: 'bg-lavender-mid' },
    { label: 'Not met yet', count: words.length - met, color: 'bg-stone-soft' },
  ]
  return (
    <Section title="Vocabulary review" lead={due ? `${due} ready to review today` : 'Nothing to review today'}>
      <div aria-hidden className="flex h-4 gap-0.5 overflow-hidden rounded-md">
        {parts.filter((p) => p.count).map((p) => (
          <div key={p.label} className={p.color} style={{ flexGrow: p.count }} />
        ))}
      </div>
      <dl className="mt-4 flex flex-wrap gap-x-8 gap-y-3">
        {parts.map((p) => (
          <div key={p.label}>
            <dt className="flex items-center gap-2 text-[0.9375rem] text-muted">
              <span aria-hidden className={`size-3 rounded-sm border border-control/40 ${p.color}`} />
              {p.label}
            </dt>
            <dd className="font-heading text-xl font-semibold tabular-nums">{p.count}</dd>
          </div>
        ))}
      </dl>
      <LinkButton to="/vocabulary/review" variant="secondary" className="mt-5">
        Open flashcards
      </LinkButton>
    </Section>
  )
}
