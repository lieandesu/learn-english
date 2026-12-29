import { ActivityList, ActivityRow } from '../components/ActivityRow'
import { Meter, PageHeader, categories } from '../components/ui'
import { type Category, activities, stages } from '../content'
import { currentStage } from '../lib/learning'
import { useData } from '../lib/store'

const parts: { category: Category; label: string }[] = [
  { category: 'grammar', label: 'Grammar' },
  { category: 'vocabulary', label: 'Word choices' },
  { category: 'reading', label: 'Reading' },
  { category: 'writing', label: 'Writing' },
  { category: 'practice', label: 'Checkpoint' },
]

export function Path() {
  const { activities: states } = useData()
  const current = currentStage(states)
  return (
    <>
      <PageHeader
        title="Learning path"
        lead="Four stages, each building on the last. Follow the order, or open whatever you need. Nothing is locked"
      />
      <div className="space-y-4">
        {stages.map((stage, i) => {
          const items = activities.filter((a) => a.level === stage.level)
          const done = items.filter((a) => states[a.id]?.status === 'done').length
          return (
            <details key={stage.level} open={stage === current} className="group rounded-2xl border border-line bg-card">
              <summary className="block rounded-2xl p-5 sm:p-6">
                <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <span className="text-sm text-muted">
                    Stage {i + 1} · {stage.level}
                  </span>
                  <span className="text-sm text-muted tabular-nums">
                    {stage === current && <span className="font-semibold text-sage">You are here · </span>}
                    {done} of {items.length} finished
                  </span>
                </span>
                <h2 className="mt-0.5 text-xl">{stage.name}</h2>
                <span className="mt-0.5 mb-4 block text-muted">{stage.aim}</span>
                <Meter value={done / items.length} label={`${stage.name} stage`} />
                <span className="mt-3 block text-[0.9375rem] font-semibold text-sage">
                  <span className="group-open:hidden">Show this stage</span>
                  <span className="hidden group-open:inline">Hide this stage</span>
                </span>
              </summary>
              <div className="space-y-8 px-4 pb-6 sm:px-6">
                {parts.map(({ category, label }) => (
                  <section key={category}>
                    <h3 className={`mb-3 text-base ${categories[category].text}`}>{label}</h3>
                    <ActivityList>
                      {items
                        .filter((a) => a.category === category)
                        .map((a) => (
                          <ActivityRow key={a.id} activity={a} />
                        ))}
                    </ActivityList>
                  </section>
                ))}
              </div>
            </details>
          )
        })}
      </div>
      <section aria-labelledby="references" className="mt-12 max-w-2xl">
        <h2 id="references" className="text-xl">
          Check it yourself
        </h2>
        <p className="mt-2">
          Good learners do not take one source’s word for it. When something surprises you, or a rule seems too neat, look it up.
        </p>
        <ul className="mt-4 divide-y divide-line border-y border-line">
          {references.map(({ name, url, use }) => (
            <li key={name} className="py-3">
              {url ? (
                <a href={url} target="_blank" rel="noreferrer" className="inline-block py-0.5 font-semibold text-sage underline underline-offset-4">
                  {name}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              ) : (
                <span className="font-semibold">{name}</span>
              )}
              <span className="block text-[0.9375rem] text-muted">{use}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  )
}

const references: { name: string; url?: string; use: string }[] = [
  { name: 'Cambridge Dictionary: English grammar today', url: 'https://dictionary.cambridge.org/grammar/british-grammar/', use: 'Clear grammar explanations, including spoken English and differences between British and American use' },
  { name: 'Oxford Learner’s Dictionaries', url: 'https://www.oxfordlearnersdictionaries.com/', use: 'Definitions in simple words, collocations and both pronunciations' },
  { name: 'Merriam-Webster', url: 'https://www.merriam-webster.com/', use: 'American English, with good notes on usage that people argue about' },
  { name: 'Michael Swan, Practical English Usage', use: 'A book for the questions that other books avoid. Most libraries have it' },
]
