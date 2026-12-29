import { Link } from 'react-router'
import { type Level, activities } from '../content'
import { useData } from '../lib/store'

const covers = {
  grammar: 'bg-cover-grammar',
  vocabulary: 'bg-cover-vocabulary',
  reading: 'bg-cover-reading',
  writing: 'bg-cover-writing',
  practice: 'bg-cover-practice',
}

/**
 * One stage of the learning path, with a book for each activity. Finished ones have a coloured cover,
 * started ones carry a ribbon, the rest are outlines waiting to be filled in.
 * Rows are 194px (books, then a 6px board) with a 24px gap, which the background repeats.
 */
export function Shelf({ level }: { level: Level }) {
  const { activities: states } = useData()
  return (
    <ul className="flex flex-wrap gap-y-6 bg-[repeating-linear-gradient(transparent_0_188px,var(--line)_188px_194px,transparent_194px_218px)]">
      {activities
        .filter((a) => a.level === level)
        .map(({ id, short, category, to }, i) => {
          const status = states[id]?.status
          // Uneven heights and widths, but the same ones every time.
          const height = 156 + ((i * 37) % 5) * 8
          const width = 30 + ((i * 23) % 4) * 3
          return (
            <li key={id} className="flex h-[194px] items-end px-px pb-1.5">
              <Link
                to={to}
                aria-label={`${short}, ${category === 'practice' ? level : category}, ${status === 'done' ? 'finished' : status === 'started' ? 'started' : 'not started'}`}
                className={`relative grid place-items-center overflow-hidden rounded-t-[4px] transition-transform duration-200 ease-soft hover:-translate-y-1 focus-visible:z-10 ${
                  status === 'done' ? `${covers[category]} text-cover-ink` : 'border border-b-0 border-control/50 bg-card text-muted'
                }`}
                style={{ height, width }}
              >
                {status === 'done' && <span aria-hidden className="absolute inset-x-0 top-3 h-1 border-y border-cover-ink/25" />}
                {status === 'started' && <span aria-hidden className="ribbon animate-ribbon absolute top-0 right-1.5 h-7 w-2.5" />}
                <span className="max-h-[calc(100%-2.250rem)] rotate-180 truncate text-[0.8125rem] font-medium [writing-mode:vertical-rl]">
                  {short}
                </span>
              </Link>
            </li>
          )
        })}
    </ul>
  )
}
