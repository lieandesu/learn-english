import { Link, useParams } from 'react-router'
import { FocusPage, LevelLabel, LinkButton, PageHeader, Rich, Section, SpeakButton } from '../components/ui'
import { activityById, lessonById, noteTopics, wordChoiceById } from '../content'
import { notes } from '../content/notes'
import { Examples, Idea, Mistakes, TakeawayList } from './GrammarLesson'
import { NotFound } from './NotFound'
import { Comparison } from './WordChoice'

const order = noteTopics.flatMap((topic) => topic.ids)

export function Notes() {
  return (
    <>
      <PageHeader title="Notes" lead="Every topic explained in full, to read ahead or look something up. There are no quizzes here" />
      <div className="space-y-3">
        {noteTopics.map(({ title, ids }, i) => (
          <details key={title} open={!i} className="rounded-2xl border border-line bg-card">
            <summary className="min-h-14 px-4 py-3.5 sm:px-5">
              <h2 className="inline text-lg">{title}</h2>
              <span className="ml-2 text-sm text-muted">{ids.length} topics</span>
            </summary>
            <ul className="border-t border-line">
              {ids.map((id) => {
                const { title, summary, level } = activityById.get(id)!
                return (
                  <li key={id} className="border-line not-first:border-t">
                    <Link
                      to={`/notes/${id}`}
                      className="block px-4 py-3.5 transition-colors duration-150 hover:bg-paper-deep focus-visible:outline-offset-[-3px] sm:px-5"
                    >
                      <span className="font-heading text-[1.0625rem] font-semibold">{title}</span>
                      <span className="block text-[0.9375rem] text-muted">
                        {summary} · {level}
                      </span>
                    </Link>
                  </li>
                )
              })}
            </ul>
          </details>
        ))}
      </div>
      <p className="mt-8">
        Want more?{' '}
        <Link to="/resources" className="inline-block py-2 font-semibold text-sage underline underline-offset-4">
          Places to watch, read and study outside this app
        </Link>
      </p>
    </>
  )
}

export function NotePage() {
  const { id = '' } = useParams()
  if (!order.includes(id)) return <NotFound />
  const lesson = lessonById.get(id)
  const { title, level, to } = activityById.get(id)!
  const { text, more } = notes[id]
  const at = order.indexOf(id)
  const link = (target: string | undefined, label: string) =>
    target && (
      <Link to={`/notes/${target}`} className="inline-block py-2.5 font-semibold text-sage">
        {label}: {activityById.get(target)!.title}
      </Link>
    )
  return (
    <FocusPage title={title} back={{ to: '/notes', label: 'Notes' }} width="max-w-3xl">
      <LevelLabel level={level} />
      <h1 className="mt-1 text-[1.75rem] sm:text-[2rem]">{title}</h1>
      {lesson ? (
        <Section title="The idea" className="mt-6">
          <Idea lesson={lesson} />
        </Section>
      ) : (
        <Comparison choice={wordChoiceById.get(id)!} />
      )}
      <Section title="A closer look">
        <div className="space-y-4">
          {text.map((paragraph) => (
            <p key={paragraph}>
              <Rich text={paragraph} />
            </p>
          ))}
        </div>
      </Section>
      {lesson && (
        <Section title="In real use">
          <Examples lesson={lesson} />
        </Section>
      )}
      <Section title="More examples">
        <ul className="divide-y divide-line border-y border-line">
          {more.map(([example, why]) => {
            const spoken = example.replaceAll('*', '').replace(' → ', ' ')
            return (
              <li key={example} className="flex items-center gap-4 py-4">
                <div className="min-w-0 flex-1">
                  <p className="font-reading text-xl">
                    <Rich text={example} />
                  </p>
                  <p className="mt-1 text-[0.9375rem] text-muted">{why}</p>
                </div>
                <SpeakButton text={spoken} label={`Hear “${spoken}”`} />
              </li>
            )
          })}
        </ul>
      </Section>
      {lesson && (
        <>
          <Section title={lesson.styleNotes ? 'Weaker and stronger' : 'Common mistakes'}>
            <Mistakes lesson={lesson} />
          </Section>
          <Section title="Key takeaways">
            <TakeawayList lesson={lesson} />
          </Section>
        </>
      )}
      <LinkButton to={to} className="mt-10">
        {lesson ? 'Practise this in the lesson' : 'Try the questions'}
      </LinkButton>
      <nav aria-label="Other notes" className="mt-8 flex flex-wrap justify-between gap-x-8 border-t border-line pt-4">
        {link(order[at - 1], 'Back')}
        {link(order[at + 1], 'Next')}
      </nav>
    </FocusPage>
  )
}
