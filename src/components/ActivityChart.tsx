import type { LogEntry } from '../lib/db'
import { addDays, dayKey } from '../lib/learning'

const DAYS = 14
const asDate = (day: string) => new Date(`${day}T12:00:00`)
const long = new Intl.DateTimeFormat('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'narrow' })

/** Activities finished on each of the last 14 days. */
export function ActivityChart({ log, today }: { log: LogEntry[]; today: string }) {
  const counts = new Map<string, number>()
  for (const entry of log) counts.set(dayKey(entry.at), (counts.get(dayKey(entry.at)) ?? 0) + 1)
  const days = Array.from({ length: DAYS }, (_, i) => {
    const day = addDays(today, i - DAYS + 1)
    return { day, label: long.format(asDate(day)), count: counts.get(day) ?? 0 }
  })
  const top = Math.max(4, ...days.map((d) => d.count))
  const total = days.reduce((sum, d) => sum + d.count, 0)
  const amount = (n: number) => `${n} ${n === 1 ? 'activity' : 'activities'}`

  return (
    <figure>
      <figcaption className="mb-6 text-muted">
        {amount(total)} in the last two weeks, on {days.filter((d) => d.count).length} different days
      </figcaption>
      <div aria-hidden className="relative flex h-48 items-end lg:h-60 border-b border-control/50">
        {[top, top / 2].map((line) => (
          <div key={line} className="absolute inset-x-0 border-t border-line" style={{ bottom: `${(line / top) * 100}%` }}>
            <span className="absolute -top-2.5 right-0 bg-card pl-2 text-[0.8125rem] leading-5 text-muted tabular-nums">
              {Number.isInteger(line) && line}
            </span>
          </div>
        ))}
        {days.map(({ day, label, count }) => (
          <div key={day} className="group relative flex h-full flex-1 items-end justify-center last:mr-7">
            <div
              className="w-3/5 max-w-6 rounded-t-[4px] bg-sage transition-opacity duration-150 group-hover:opacity-80"
              style={{ height: `${(count / top) * 100}%` }}
            />
            <div className="pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-lg border border-line bg-card px-3 py-1.5 text-center text-sm whitespace-nowrap group-hover:block group-first:left-0 group-nth-[2]:left-0 group-nth-[13]:right-0 group-last:right-0">
              <strong className="block font-semibold">{amount(count)}</strong>
              <span className="text-muted">{label}</span>
            </div>
          </div>
        ))}
      </div>
      <div aria-hidden className="mt-2 flex pr-7 text-center text-[0.8125rem] text-muted">
        {days.map(({ day }) => (
          <span key={day} className={`flex-1 ${day === today ? 'font-semibold text-ink' : ''}`}>
            {weekday.format(asDate(day))}
          </span>
        ))}
      </div>
      <table className="sr-only">
        <caption>Activities finished each day</caption>
        <tbody>
          {days.map(({ day, label, count }) => (
            <tr key={day}>
              <th scope="row">{label}</th>
              <td>{count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  )
}
