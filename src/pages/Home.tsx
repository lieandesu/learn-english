import { ArrowRight, Check } from 'lucide-react'
import { Link } from 'react-router'
import { Shelf } from '../components/Shelf'
import { AddWordButton, WordHeading } from '../components/Word'
import { Button, CategoryIcon, LevelLabel, LinkButton, Meter, Section, cardClass, categories } from '../components/ui'
import { activities, activityById, words } from '../content'
import type { Data } from '../lib/db'
import { REVIEW_SIZE, addDays, currentStage, dailyPlan, dayKey, dueQuestions, learnedCount, marked, ratio, recommend, streak } from '../lib/learning'
import { useData } from '../lib/store'
import { clock, studyTime } from '../lib/studyTime'
import { useSyncState } from '../lib/sync'
import { useUpdated } from '../lib/update'
import { focusGoals } from './Settings'

const encouragement = [
  'Ten quiet minutes are enough to move forward.',
  'You don’t have to be perfect to be understood.',
  'Small steps, taken often, are how languages are learned.',
  'A mistake you notice is something you have just learned.',
  'Read a little, write a little, and let it settle.',
  'The words you meet today will feel familiar next week.',
  'Go at your own pace. Your place is always kept.',
]

const dayNumber = (day: string) => Math.floor(Date.parse(day) / 86_400_000)
export const wordOfTheDay = (today: string) => words[dayNumber(today) % words.length]

function greeting(hour: number) {
  if (hour < 5) return 'Good evening'
  if (hour < 12) return 'Good morning'
  return hour < 18 ? 'Good afternoon' : 'Good evening'
}

export function Home() {
  const data = useData()
  const { settings } = data
  const now = new Date()
  const today = dayKey(now)
  const unfinished = Object.values(data.activities)
    .filter((a) => a.status === 'started' && a.category !== 'practice' && activityById.has(a.id))
    .sort((a, b) => b.updatedAt - a.updatedAt)[0]
  const suggestions = recommend(data, today)
  const others = suggestions.filter((s) => (unfinished ? s.to !== activityById.get(unfinished.id)!.to : s !== suggestions[0])).slice(0, 3)
  const stage = currentStage(data.activities)
  const sync = useSyncState()
  const updated = useUpdated()

  return (
    <>
      <title>Home · Learn English</title>
      <header>
        <p className="text-muted">
          {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 className="mt-1 text-[1.75rem] sm:text-[2.250rem]">
          {greeting(now.getHours())}
          {settings.name && `, ${settings.name}`}
        </h1>
        <p className="mt-2 text-lg text-muted">{encouragement[dayNumber(today) % encouragement.length]}</p>
        <p className="mt-3 text-[0.9375rem]">
          <span className="text-muted">Your goal: </span>
          <span className="font-semibold">{focusGoals[settings.focus]}</span>
          <Link to="/settings" className="-my-2 ml-2 inline-block py-2 text-sage underline underline-offset-4">
            Change<span className="sr-only"> your goal</span>
          </Link>
        </p>
        <p className="mt-1 text-[0.9375rem]">
          <span className="text-muted">Studied today: </span>
          <span className="font-semibold tabular-nums">{clock(studyTime())}</span>
        </p>
      </header>

      {updated && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-2xl bg-butter-soft px-5 py-3">
          <p>A new version of this app is ready. Your progress stays.</p>
          <Button onClick={() => location.reload()}>Update now</Button>
        </div>
      )}

      {sync === 'denied' && (
        <p className="mt-6 rounded-2xl bg-butter-soft px-5 py-3">
          Your devices have stopped syncing. Your progress is safe here.{' '}
          <Link to="/settings" className="font-semibold text-sage underline underline-offset-4">
            Reconnect in Settings
          </Link>
        </p>
      )}
      {sync === 'outdated' && (
        <p className="mt-6 rounded-2xl bg-butter-soft px-5 py-3">Another device has a newer version of this app. Reload the page to update this one.</p>
      )}

      <div className="mt-6 grid gap-x-10 xl:grid-cols-[minmax(0,1fr)_19rem] xl:grid-rows-[auto_1fr]">
        <div className="min-w-0">
          {unfinished ? <Continue activity={unfinished} /> : <UpNext suggestion={suggestions[0]} first={!data.log.length} />}
          <Review data={data} today={today} />
          <Today data={data} today={today} />
        </div>

        <aside aria-label="Daily goal and suggestions" className="grid content-start gap-x-10 max-xl:mt-12 max-xl:gap-y-10 md:max-xl:grid-cols-2 xl:row-span-2 xl:gap-y-10">
          <DailyGoal data={data} today={today} />
          <Section title="Word of the day" className="">
            <WordHeading word={wordOfTheDay(today)} as="h3" />
            <p className="mt-3">{wordOfTheDay(today).definition}</p>
            <p className="mt-3 border-l-2 border-lavender-mid pl-3 font-reading">{wordOfTheDay(today).examples[0]}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1">
              <AddWordButton id={wordOfTheDay(today).id} />
              <Link to={`/vocabulary/${wordOfTheDay(today).id}`} className="py-2 text-[0.9375rem] font-semibold text-sage">
                Full entry
              </Link>
            </div>
          </Section>
          <Section title="Suggested next" className="md:max-xl:col-span-2">
            <ul className="-mx-3">
              {others.map((s) => (
                <li key={s.to}>
                  <Link to={s.to} className="flex items-center gap-3 rounded-xl px-3 py-2.5 transition-colors duration-150 hover:bg-paper-deep">
                    <CategoryIcon category={s.category} />
                    <span>
                      <span className="block leading-snug font-semibold">{s.title}</span>
                      <span className="block text-sm text-muted">{s.reason}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Section>
        </aside>

        <Section
          title={`Your ${stage.name.toLowerCase()} shelf`}
          className="mt-12 min-w-0"
          lead="Finish an activity and its cover fills in"
          action={
            <Link to="/path" className="py-2 text-[0.9375rem] font-semibold text-sage">
              See the learning path
            </Link>
          }
        >
          <Shelf level={stage.level} />
          <Stats data={data} today={today} />
        </Section>
      </div>
    </>
  )
}

function Continue({ activity }: { activity: Data['activities'][string] }) {
  const item = activityById.get(activity.id)!
  return (
    <section aria-label="Continue learning" className={`${cardClass} relative p-6 pr-14 sm:p-8 sm:pr-20`}>
      <span aria-hidden className="ribbon animate-ribbon absolute top-0 right-6 h-16 w-6 sm:right-8 sm:h-20 sm:w-7" />
      <p className={`text-[0.9375rem] font-semibold ${categories[activity.category].text}`}>
        {categories[activity.category].label} · Pick up where you left off
      </p>
      <h2 className="mt-1 text-2xl">{item.title}</h2>
      <p className="mt-1 text-muted">{item.summary}</p>
      <div className="mt-5 max-w-xs">
        <Meter value={activity.progress} label={`${item.title} progress`} tone="bg-ribbon" />
      </div>
      <LinkButton to={item.to} className="mt-6">
        Continue
        <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
      </LinkButton>
    </section>
  )
}

function UpNext({ suggestion, first }: { suggestion: ReturnType<typeof recommend>[number]; first: boolean }) {
  const lesson = activities.find((a) => a.to === suggestion.to)
  return (
    <section aria-label="Up next" className={`${cardClass} p-6 sm:p-8`}>
      <p className={`text-[0.9375rem] font-semibold ${categories[suggestion.category].text}`}>
        {first ? 'A good place to start' : suggestion.reason}
      </p>
      <h2 className="mt-1 text-2xl">{suggestion.title}</h2>
      {lesson && <p className="mt-1 text-muted">{lesson.summary}</p>}
      {lesson && <LevelLabel level={lesson.level} minutes={lesson.minutes} />}
      <div>
        <LinkButton to={suggestion.to} className="mt-6">
          Start
          <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
        </LinkButton>
      </div>
    </section>
  )
}

/** Spaced review of questions answered on earlier days. */
function Review({ data, today }: { data: Data; today: string }) {
  const due = dueQuestions(data.answers, today).length
  return (
    <section aria-labelledby="review" className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 rounded-2xl bg-stone-soft p-6 sm:px-8">
      <div className="max-w-md">
        <h2 id="review" className="text-xl">
          {due ? 'Review today' : 'Nothing to review today'}
        </h2>
        <p className="mt-1">
          {due
            ? `${due} ${due === 1 ? 'question' : 'questions'} from earlier days, just before you forget them${due > REVIEW_SIZE ? `. You get ${REVIEW_SIZE} at a time` : ''}.`
            : data.answers.length
              ? 'Questions you get right come back after 3, 7, 14 and 30 days. Missed ones come back the next day.'
              : 'Questions you answer will come back here a few days later, so that you remember them.'}
        </p>
      </div>
      {due > 0 && <LinkButton to="/practice/review">Start review</LinkButton>}
    </section>
  )
}

function Today({ data, today }: { data: Data; today: string }) {
  const plan = dailyPlan(data, today)
  const done = plan.filter((p) => p.done).length
  return (
    <Section
      title="Today"
      lead={done === plan.length ? 'All five done. Anything more is a bonus' : 'Five short activities, in any order. Even one is worth doing'}
    >
      <ul className="grid gap-x-6 sm:grid-cols-2">
        {plan.map((item) => (
          <li key={item.category} className="border-t border-line sm:last:col-span-2">
            <Link to={item.to} className="group flex min-h-18 items-center gap-4 py-3.5">
              <CategoryIcon category={item.category} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold group-hover:underline group-hover:underline-offset-4">{item.title}</span>
                <span className="block text-[0.9375rem] text-muted">{item.detail}</span>
              </span>
              <span
                className={`grid size-6 shrink-0 place-items-center rounded-full border-2 ${item.done ? 'border-sage bg-sage text-on-sage' : 'border-line text-transparent'}`}
              >
                <Check size={14} strokeWidth={3} aria-hidden />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  )
}

export function Stats({ data, today }: { data: Data; today: string }) {
  const finished = activities.filter((a) => data.activities[a.id]?.status === 'done').length
  const days = streak(data.log, today)
  const recent = marked(data.answers).slice(-50)
  const accuracy = ratio({ correct: recent.filter((a) => a.correct).length, total: recent.length })
  const stats: [string, string, string][] = [
    ['Activities finished', String(finished), `of ${activities.length}`],
    ['Current streak', String(days), days === 1 ? 'day' : 'days'],
    ['Words learned', String(learnedCount(data.words)), `of ${words.length}`],
    ['Exercise accuracy', recent.length ? `${Math.round(accuracy * 100)}%` : '–', recent.length ? `last ${recent.length} answers` : 'no answers yet'],
  ]
  return (
    <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
      {stats.map(([label, value, unit]) => (
        <div key={label}>
          <dt className="text-[0.9375rem] text-muted">{label}</dt>
          <dd className="mt-1 flex flex-wrap items-baseline gap-x-1.5">
            <span className="font-heading text-[1.75rem] leading-none font-semibold tabular-nums">{value}</span>
            <span className="text-sm text-muted">{unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  )
}

function DailyGoal({ data, today }: { data: Data; today: string }) {
  const target = data.settings.dailyTarget
  const activeDays = new Set(data.log.map((e) => dayKey(e.at)))
  const count = data.log.filter((e) => dayKey(e.at) === today).length
  const week = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6))
  return (
    <Section title="Daily goal" className="">
      <p>
        {count >= target ? 'Reached for today. Well done' : `${count} of ${target} ${target === 1 ? 'activity' : 'activities'} so far`}
      </p>
      <div className="mt-3">
        <Meter value={Math.min(1, count / target)} label="Daily goal" />
      </div>
      <ol aria-label="The last seven days" className="mt-5 flex justify-between text-center text-sm text-muted">
        {week.map((day) => {
          const date = new Date(`${day}T12:00:00`)
          const active = activeDays.has(day)
          return (
            <li key={day}>
              <span aria-hidden>{date.toLocaleDateString('en-GB', { weekday: 'narrow' })}</span>
              <span
                className={`mt-1 grid size-7 place-items-center rounded-full ${active ? 'bg-sage text-on-sage' : day === today ? 'border-2 border-sage' : 'bg-stone-soft'}`}
              >
                {active && <Check size={14} strokeWidth={3} aria-hidden />}
                <span className="sr-only">
                  {date.toLocaleDateString('en-GB', { weekday: 'long' })}: {active ? 'active' : 'no activity'}
                </span>
              </span>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
