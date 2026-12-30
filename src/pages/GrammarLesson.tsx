import { Check, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { useParams } from 'react-router'
import { Quiz } from '../components/Quiz'
import { BeforeAfter, Button, CompareTable, FocusPage, LevelLabel, LinkButton, Resumed, Rich } from '../components/ui'
import { type GrammarLesson as Lesson, checkQuestions, grammarLessons, lessonById, questions } from '../content'
import type { ActivityState } from '../lib/db'
import { scoreText } from '../lib/learning'
import { loadStep, saveStep } from '../lib/places'
import { completeActivity, saveProgress, useData } from '../lib/store'
import { NotFound } from './NotFound'

export function GrammarLesson() {
  const lesson = lessonById.get(useParams().id!)
  return lesson ? <LessonSession key={lesson.id} lesson={lesson} /> : <NotFound />
}

/** The last step opened here, unless there has been progress since then, such as finishing it on another device. */
function openingStep(id: string, activity: ActivityState | undefined, count: number) {
  const place = loadStep(id)
  if (place && place.at > (activity?.updatedAt ?? 0)) return Math.min(count - 1, place.step)
  return activity?.status === 'started' ? Math.min(count - 1, Math.round(activity.progress * count)) : 0
}

function LessonSession({ lesson }: { lesson: Lesson }) {
  const steps = ['The idea', 'In real use', lesson.styleNotes ? 'Weaker and stronger' : 'Common mistakes', 'Quick check', 'Practice', 'Key takeaways']
  const activity = useData().activities[lesson.id]
  const [step, setStep] = useState(() => openingStep(lesson.id, activity, steps.length))
  const [resumed, setResumed] = useState(step > 0)
  const heading = useRef<HTMLHeadingElement>(null)

  function goTo(next: number) {
    setResumed(false)
    flushSync(() => setStep(next))
    window.scrollTo(0, 0)
    heading.current?.focus()
    saveStep(lesson.id, next)
    if (next > step) void saveProgress(lesson.id, 'grammar', next / steps.length)
  }

  return (
    <FocusPage
      title={lesson.title}
      back={{ to: '/grammar', label: 'Grammar' }}
      progress={activity?.status === 'done' ? 1 : step / steps.length}
    >
      <LevelLabel level={lesson.level} minutes={lesson.minutes} />
      <h1 className="mt-1 text-[1.75rem] sm:text-[2rem]">{lesson.title}</h1>

      <ol aria-label="Lesson steps" className="mt-6 grid grid-cols-6 gap-2">
        {steps.map((name, i) => (
          <li key={name}>
            <button
              type="button"
              onClick={() => goTo(i)}
              aria-current={i === step ? 'step' : undefined}
              className={`min-h-11 w-full border-t-[3px] pt-2 text-left text-sm leading-tight ${
                i === step ? 'border-sage font-semibold' : i < step ? 'border-sage text-muted' : 'border-line text-muted'
              }`}
            >
              <span className="max-sm:sr-only">{name}</span>
            </button>
          </li>
        ))}
      </ol>

      <div key={step} className="animate-enter mt-8">
        {resumed && step < 3 && <Resumed onRestart={() => goTo(0)} />}
        <h2 ref={heading} tabIndex={-1} className="text-xl outline-none">
          {steps[step]}
          <span className="ml-2 font-sans text-sm font-normal text-muted sm:hidden">
            Step {step + 1} of {steps.length}
          </span>
        </h2>
        {step === 0 && <Idea lesson={lesson} />}
        {step === 1 && <Examples lesson={lesson} />}
        {step === 2 && <Mistakes lesson={lesson} />}
        {step === 3 && (
          <div key="check" className="mt-4">
            <Quiz id={`${lesson.id}:check`} questions={checkQuestions.get(lesson.id)!} onFinish={() => {}}>
              <Button onClick={() => goTo(4)}>Go to practice</Button>
              <Button variant="secondary" onClick={() => goTo(0)}>
                Read the idea again
              </Button>
            </Quiz>
          </div>
        )}
        {step === 4 && (
          <div key="practice" className="mt-4">
            <Quiz
              id={lesson.id}
              questions={questions.filter((q) => q.topic === lesson.id)}
              onFinish={(score) =>
                completeActivity(
                  { id: lesson.id, category: 'grammar', score },
                  { title: lesson.title, detail: scoreText(score) },
                )
              }
            >
              <Button onClick={() => goTo(5)}>See the key takeaways</Button>
            </Quiz>
          </div>
        )}
        {step === 5 && <Takeaways lesson={lesson} />}
      </div>

      {/* A quiz has no Back or Next, so the answers are not one tap away. */}
      {step < 3 && (
        <div className="mt-10 flex justify-between gap-3">
          {step > 0 ? (
            <Button variant="secondary" onClick={() => goTo(step - 1)}>
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button onClick={() => goTo(step + 1)}>Next: {steps[step + 1].toLowerCase()}</Button>
        </div>
      )}
    </FocusPage>
  )
}

export function Idea({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <p className="mt-3 text-lg">
        <Rich text={lesson.intro} />
      </p>
      <div className="mt-8 space-y-7">
        {lesson.rules.map((rule) => (
          <div key={rule.title} className="border-l-[3px] border-sage pl-5">
            <h3 className="text-lg">{rule.title}</h3>
            <p className="mt-1">
              <Rich text={rule.body} />
            </p>
            {rule.pattern && (
              <p className="mt-3 flex flex-wrap gap-x-7 rounded-xl bg-sage-soft px-4 py-2.5 font-reading text-[1.0625rem]">
                {rule.pattern.split(' · ').map((example) => (
                  <span key={example}>{example}</span>
                ))}
              </p>
            )}
          </div>
        ))}
      </div>
      {lesson.table && <CompareTable {...lesson.table} />}
      <div className="mt-8 rounded-2xl bg-butter-soft p-5">
        <h3 className="text-base text-butter">Good to know</h3>
        <p className="mt-1">
          <Rich text={lesson.note} />
        </p>
      </div>
      {lesson.variety && (
        <div className="mt-4 rounded-2xl bg-stone-soft p-5">
          <h3 className="text-base text-stone">British and American English</h3>
          <p className="mt-1">
            <Rich text={lesson.variety} />
          </p>
        </div>
      )}
    </>
  )
}

export function Examples({ lesson }: { lesson: Lesson }) {
  return (
    <>
      <p className="mt-2 text-muted">Read each one aloud. Notice the words in bold.</p>
      <ul className="mt-6 divide-y divide-line border-y border-line">
        {lesson.examples.map((example) => (
          <li key={example.text} className="py-4">
            <p className="font-reading text-xl">
              <Rich text={example.text} />
            </p>
            <p className="mt-1 text-[0.9375rem] text-muted">
              <Rich text={example.why} />
            </p>
          </li>
        ))}
      </ul>
      <figure className="mt-10">
        <figcaption>
          <h3 className="text-lg">{lesson.realWorld.title}</h3>
        </figcaption>
        <p className="mt-3 rounded-2xl border border-line bg-card p-5 font-reading text-lg whitespace-pre-line">
          <Rich text={lesson.realWorld.text} />
        </p>
      </figure>
      <p className="mt-3">
        <Rich text={lesson.realWorld.notice} />
      </p>
    </>
  )
}

export function TakeawayList({ lesson }: { lesson: Lesson }) {
  return (
    <ol className="mt-6 divide-y divide-line border-y border-line">
      {lesson.takeaways.map((takeaway) => (
        <li key={takeaway} className="flex gap-3 py-4 text-lg">
          <Check size={18} strokeWidth={2.5} aria-hidden className="mt-1.5 shrink-0 text-sage" />
          <span>
            <Rich text={takeaway} />
          </span>
        </li>
      ))}
    </ol>
  )
}

function Takeaways({ lesson }: { lesson: Lesson }) {
  const following = grammarLessons[grammarLessons.indexOf(lesson) + 1]
  return (
    <>
      <p className="mt-2 text-muted">Close your eyes and say these in your own words. If you can, they are yours.</p>
      <TakeawayList lesson={lesson} />
      <div className="mt-8 flex flex-wrap gap-3">
        {following ? (
          <LinkButton to={`/grammar/${following.id}`}>Next: {following.short}</LinkButton>
        ) : (
          <LinkButton to="/path">See your learning path</LinkButton>
        )}
        <LinkButton to="/" variant="secondary">
          Back to home
        </LinkButton>
      </div>
    </>
  )
}

export function Mistakes({ lesson }: { lesson: Lesson }) {
  if (lesson.styleNotes)
    return (
      <>
        <p className="mt-2 text-muted">The first versions are not wrong. The second ones do more for the reader.</p>
        <div className="mt-6 space-y-4">
          {lesson.mistakes.map((m) => (
            <BeforeAfter key={m.wrong} before={m.wrong} after={m.right} why={m.why} />
          ))}
        </div>
      </>
    )
  return (
    <>
      <p className="mt-2 text-muted">Many learners write these. See if you can tell why before you read on.</p>
      <ul className="mt-6 space-y-4">
        {lesson.mistakes.map((m) => (
          <li key={m.wrong} className="overflow-hidden rounded-2xl border border-line bg-card">
            <p className="flex gap-3 bg-coral-soft px-5 py-3 font-reading text-lg">
              <X size={18} strokeWidth={2.5} className="mt-1.5 shrink-0 text-coral" role="img" aria-label="Incorrect:" />
              {m.wrong}
            </p>
            <p className="flex gap-3 bg-sage-soft px-5 py-3 font-reading text-lg">
              <Check size={18} strokeWidth={2.5} className="mt-1.5 shrink-0 text-sage" role="img" aria-label="Correct:" />
              {m.right}
            </p>
            <p className="px-5 py-3 text-[0.9375rem]">
              <Rich text={m.why} />
            </p>
          </li>
        ))}
      </ul>
    </>
  )
}
