import { Link } from 'react-router'
import type { Activity } from '../content'
import { scoreText } from '../lib/learning'
import { useData } from '../lib/store'
import { CategoryIcon, DoneMark, LevelLabel } from './ui'

/** One activity in a list. A ribbon marks it as started. `note` adds a few words after the level and time. */
export function ActivityRow({ activity: { id, category, title, summary, level, minutes, to }, note }: { activity: Activity; note?: string }) {
  const state = useData().activities[id]
  return (
    <li>
      <Link
        to={to}
        className="relative flex items-center gap-4 px-4 py-4 transition-colors duration-150 hover:bg-paper-deep focus-visible:outline-offset-[-3px] sm:px-5"
      >
        <CategoryIcon category={category} />
        <span className="min-w-0 flex-1">
          <span className="block font-heading text-[1.0625rem] font-semibold">{title}</span>
          <span className="block text-[0.9375rem] text-muted">{summary}</span>
          <span className="mt-1 block">
            <LevelLabel level={level} minutes={minutes} />
            {note && <span className="text-sm text-muted"> · {note}</span>}
          </span>
        </span>
        {state?.status === 'done' && (
          <span className="flex items-center gap-2.5 text-sm text-muted">
            {state.score && <span className="tabular-nums max-sm:sr-only">{scoreText(state.score)}</span>}
            <span className="sr-only">Finished</span>
            <DoneMark />
          </span>
        )}
        {state?.status === 'started' && (
          <>
            <span className="pt-6 text-sm font-medium text-coral">{category === 'practice' ? 'Try again' : 'Continue'}</span>
            <span aria-hidden className="ribbon animate-ribbon absolute top-0 right-6 h-8 w-3.5" />
          </>
        )}
      </Link>
    </li>
  )
}

export function ActivityList({ children }: { children: React.ReactNode }) {
  return <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">{children}</ul>
}
