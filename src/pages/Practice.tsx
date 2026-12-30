import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { Quiz } from '../components/Quiz'
import { Button, EmptyState, FocusPage, LinkButton, Meter, PageHeader, Section } from '../components/ui'
import { type Category, type Question, activityById, questions } from '../content'
import type { Data } from '../lib/db'
import { type PracticeSet, REVIEW_SIZE, lowerFirst, marked, mistakes, pickQuestions, practicePool, practiceSets, ratio, scoreBy, scoreText } from '../lib/learning'
import { addLog, useData } from '../lib/store'
import { NotFound } from './NotFound'

const SESSION_SIZE = 8
const kinds = ['choice', 'gap', 'spot', 'correct', 'order', 'match', 'write', 'recall', 'reading'] as const

export function Practice() {
  const { answers } = useData()
  const missed = mistakes(answers).length
  const scores = new Map(scoreBy(marked(answers), (a) => a.kind).map((s) => [s.key, s]))
  return (
    <>
      <PageHeader title="Practice" lead="Short sets with an explanation after every answer" />
      <div className="grid gap-5 md:grid-cols-2">
        <section className="flex flex-col items-start rounded-2xl bg-stone-soft p-6 sm:p-8">
          <h2 className="text-xl">Mixed practice</h2>
          <p className="mt-1 mb-6">Eight questions of every kind, from what you have studied so far.</p>
          <LinkButton to="/practice/mixed" className="mt-auto">
            Start mixed practice
          </LinkButton>
        </section>
        <section className="flex flex-col items-start rounded-2xl border border-line bg-card p-6 sm:p-8">
          <h2 className="text-xl">Review your mistakes</h2>
          <p className="mt-1 mb-6 text-muted">
            {missed
              ? `${missed} ${missed === 1 ? 'question is' : 'questions are'} waiting for another try. Get one right and it leaves the list.`
              : 'Nothing to review. When you miss a question, it is kept here for later.'}
          </p>
          {missed > 0 && (
            <LinkButton to="/practice/mistakes" variant="secondary" className="mt-auto">
              Review mistakes
            </LinkButton>
          )}
        </section>
      </div>
      <Section title="Choose a type of exercise">
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {kinds.map((kind) => {
            const score = scores.get(kind)
            return (
              <li key={kind} className="border-t border-line">
                <Link to={`/practice/${kind}`} className="group flex min-h-20 items-center justify-between gap-6 py-4">
                  <span>
                    <span className="block font-heading text-[1.0625rem] font-semibold group-hover:underline group-hover:underline-offset-4">
                      {practiceSets[kind].title}
                    </span>
                    <span className="block text-[0.9375rem] text-muted">{practiceSets[kind].lead}</span>
                  </span>
                  <span className="w-24 shrink-0 text-right text-sm text-muted">
                    {score ? (
                      <>
                        <span className="mb-1.5 block tabular-nums">
                          {score.correct} of {score.total} right
                        </span>
                        <Meter value={ratio(score)} label={`${practiceSets[kind].title} accuracy`} tone="bg-stone" />
                      </>
                    ) : (
                      kind === 'write' ? 'You are the judge' : 'Not tried yet'
                    )}
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>
      </Section>
    </>
  )
}

export function PracticeSession() {
  const { set = '', topic } = useParams()
  const activity = topic && activityById.get(topic)
  if (activity && (activity.category === 'grammar' || activity.category === 'vocabulary'))
    return (
      <Session
        key={topic}
        id={`topic:${topic}`}
        title={`Practise ${lowerFirst(activity.short)}`}
        lead="A few questions to bring it back"
        category={activity.category}
        pool={() => questions.filter((q) => q.topic === topic)}
        extra={
          <LinkButton to={activity.to} variant="secondary">
            Read the lesson
          </LinkButton>
        }
      />
    )
  if (!Object.hasOwn(practiceSets, set)) return <NotFound />
  const { title, lead } = practiceSets[set as PracticeSet]
  return (
    <Session
      key={set}
      id={`practice:${set}`}
      title={title}
      lead={lead}
      category="practice"
      size={set === 'review' ? REVIEW_SIZE : SESSION_SIZE}
      pool={(data) => practicePool(set as PracticeSet, data, SESSION_SIZE)}
    />
  )
}

function Session({
  id,
  title,
  lead,
  category,
  pool,
  size = SESSION_SIZE,
  extra,
}: {
  id: string
  title: string
  lead: string
  category: Category
  pool: (data: Data) => Question[]
  size?: number
  extra?: React.ReactNode
}) {
  const data = useData()
  const pick = () => pickQuestions(pool(data), data.answers, size)
  const [round, setRound] = useState(0)
  const [picked, setPicked] = useState(pick)
  return (
    <FocusPage title={title} back={{ to: '/practice', label: 'Practice' }}>
      <h1 className="text-[1.75rem]">{title}</h1>
      <p className="mt-1 mb-8 text-muted">{lead}</p>
      {picked.length ? (
        <Quiz
          key={round}
          id={id}
          questions={picked}
          onFinish={(score) => addLog({ category, title, detail: scoreText(score) })}
        >
          <Button
            onClick={() => {
              setPicked(pick())
              setRound(round + 1)
            }}
          >
            Practise again
          </Button>
          {extra}
          <LinkButton to="/practice" variant="secondary">
            Back to practice
          </LinkButton>
        </Quiz>
      ) : (
        <EmptyState
          title={id === 'practice:review' ? 'Nothing to review today' : 'No mistakes to review'}
          action={<LinkButton to="/practice/mixed">Start mixed practice</LinkButton>}
        >
          {id === 'practice:review' ? 'Questions come back when it is time to refresh them.' : 'You have put every one of them right.'}
        </EmptyState>
      )}
    </FocusPage>
  )
}
