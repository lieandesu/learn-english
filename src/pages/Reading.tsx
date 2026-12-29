import { useState } from 'react'
import { ActivityList, ActivityRow } from '../components/ActivityRow'
import { Button, EmptyState, LevelLabel, PageHeader, Section } from '../components/ui'
import { activityById, books, levelNames, readings, stages } from '../content'
import { nextReading } from '../lib/learning'
import { useData } from '../lib/store'

const ANY = ''
const noFilters = { level: ANY, genre: ANY, topic: ANY }
const filters = [
  { key: 'level', label: 'Level', any: 'Every level', options: stages.map((s) => ({ value: s.level as string, label: `${s.level} ${levelNames[s.level]}` })) },
  { key: 'genre', label: 'Kind of text', any: 'Every kind', options: [...new Set(readings.map((r) => r.genre))].map((v) => ({ value: v as string, label: v })) },
  { key: 'topic', label: 'Topic', any: 'Every topic', options: [...new Set(readings.map((r) => r.topic))].map((v) => ({ value: v as string, label: v })) },
] as const

export function Reading() {
  const { activities } = useData()
  const [chosen, setChosen] = useState(noFilters)
  const shown = readings.filter((r) => filters.every(({ key }) => !chosen[key] || r[key] === chosen[key]))
  const next = nextReading(activities)
  return (
    <>
      <PageHeader title="Reading" lead="Settle in with a short text. Choose a marked word whenever you want its meaning" />
      {next && (
        <Section title="A good one to read now" lead="Chosen from how your last texts went" className="mb-10">
          <ActivityList>
            <ActivityRow activity={next} />
          </ActivityList>
        </Section>
      )}
      <Section title="The library" className="">
        <div className="grid gap-3 sm:grid-cols-3">
          {filters.map(({ key, label, any, options }) => (
            <label key={key} className="block">
              <span className="mb-1 block text-[0.9375rem] font-semibold">{label}</span>
              <select
                value={chosen[key]}
                onChange={(e) => setChosen({ ...chosen, [key]: e.target.value })}
                className="min-h-12 w-full rounded-xl border border-control bg-card px-3"
              >
                <option value={ANY}>{any}</option>
                {options.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        <p role="status" className="mt-5 mb-3 text-sm text-muted">
          {shown.length} {shown.length === 1 ? 'text' : 'texts'}
        </p>
        {shown.length ? (
          <ActivityList>
            {shown.map((r) => (
              <ActivityRow key={r.id} activity={activityById.get(r.id)!} note={r.genre} />
            ))}
          </ActivityList>
        ) : (
          <EmptyState
            title="Nothing matches yet"
            action={
              <Button variant="secondary" onClick={() => setChosen(noFilters)}>
                Show every text
              </Button>
            }
          >
            Try another level or topic.
          </EmptyState>
        )}
      </Section>
      <Section title="Books for later" lead="For when you want something longer. Most libraries have these">
        <ul className="grid gap-x-10 sm:grid-cols-2">
          {books.map((book) => (
            <li key={book.title} className="border-t border-line py-4">
              <p className="font-reading text-lg leading-snug font-medium">{book.title}</p>
              <p className="text-[0.9375rem]">{book.author}</p>
              <p className="mt-1 text-[0.9375rem] text-muted">{book.why}</p>
              <LevelLabel level={book.level} />
            </li>
          ))}
        </ul>
      </Section>
    </>
  )
}
