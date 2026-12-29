import { useState } from 'react'
import { useParams } from 'react-router'
import { BeforeAfter, Button, Checkbox, DoneMark, FocusPage, LevelLabel, LinkButton, Section } from '../components/ui'
import { type ComposeTask, type RewriteTask, type WritingTask as Task, writingById, writingTasks } from '../content'
import type { WritingDraft } from '../lib/db'
import { completeActivity, saveDraft, saveProgress, useData } from '../lib/store'
import { useAutosave } from '../lib/useAutosave'
import { NotFound } from './NotFound'

const countWords = (text: string) => text.trim().split(/\s+/).filter(Boolean).length
const paperClass =
  'w-full rounded-2xl border border-control bg-card font-reading text-lg leading-[1.8] placeholder:text-muted focus:border-sage focus:outline-none focus:ring-1 focus:ring-sage'

export function WritingTask() {
  const task = writingById.get(useParams().id!)
  const { drafts } = useData()
  return task ? <Editor key={`${task.id} ${drafts[task.id]?.pulled}`} task={task} /> : <NotFound />
}

function Editor({ task }: { task: Task }) {
  const { activities, drafts } = useData()
  const activity = activities[task.id]
  const [draft, setDraft] = useState<WritingDraft>(() => drafts[task.id] ?? { id: task.id, texts: [], checked: [] })
  const written = draft.texts.some((t) => t?.trim())
  const progress =
    'items' in task
      ? task.items.filter((_, i) => draft.texts[i]?.trim()).length / task.items.length
      : Math.min(1, countWords(draft.texts[0] ?? '') / task.words[0])
  const following = writingTasks[(writingTasks.indexOf(task) + 1) % writingTasks.length]

  useAutosave(draft, (value) => {
    void saveDraft(value)
    if (value.texts.some((t) => t?.trim())) void saveProgress(task.id, 'writing', progress * 0.9)
  })

  // Array.from fills any skipped items with an empty string.
  const setText = (i: number, text: string) =>
    setDraft((d) => ({ ...d, texts: Array.from({ length: Math.max(d.texts.length, i + 1) }, (_, j) => (j === i ? text : (d.texts[j] ?? ''))) }))

  const wordTotal = draft.texts.reduce((sum, t) => sum + countWords(t), 0)
  return (
    <FocusPage
      title={task.title}
      back={{ to: '/writing', label: 'Writing' }}
      progress={activity?.status === 'done' ? 1 : progress * 0.9}
      controls={written && <span className="text-sm text-muted">Saved here</span>}
    >
      <LevelLabel level={task.level} minutes={task.minutes} />
      <h1 className="mt-1 text-[1.75rem] sm:text-[2rem]">{task.title}</h1>
      <p className="mt-3 text-lg">{task.brief}</p>
      <details className="group mt-5 rounded-2xl bg-butter-soft px-5 py-1" open={!written || undefined}>
        <summary className="flex min-h-11 items-center font-semibold text-butter">Helpful tips</summary>
        <ul className="mb-4 list-disc space-y-1 pl-5">
          {task.tips.map((tip) => (
            <li key={tip}>{tip}</li>
          ))}
        </ul>
      </details>

      <h2 className="mt-8 mb-3 text-lg">See the difference</h2>
      <BeforeAfter {...task.example} />

      {'items' in task ? (
        <Rewrite task={task} texts={draft.texts} onChange={setText} />
      ) : (
        <Compose task={task} text={draft.texts[0] ?? ''} onChange={(text) => setText(0, text)} />
      )}

      <Section title="Look it over" lead="Read your work once more, then tick what is true">
        {task.checklist.map((item, i) => (
          <Checkbox
            key={item}
            checked={draft.checked.includes(i)}
            onChange={(on) => setDraft((d) => ({ ...d, checked: on ? [...d.checked, i] : d.checked.filter((c) => c !== i) }))}
          >
            {item}
          </Checkbox>
        ))}
      </Section>

      <div aria-live="polite" className="mt-8">
        {activity?.status === 'done' ? (
          <div className="animate-enter rounded-2xl bg-sage-soft p-6">
            <p className="flex items-center gap-3 font-heading text-lg font-semibold">
              <DoneMark size={28} />
              Finished, and on your shelf
            </p>
            <p className="mt-2">Come back in a week and read it again. You will see things you can improve.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <LinkButton to={`/writing/${following.id}`}>Next: {following.title}</LinkButton>
              <LinkButton to="/writing" variant="secondary">
                Back to writing
              </LinkButton>
            </div>
          </div>
        ) : (
          <>
            <Button
              disabled={!written}
              onClick={() => completeActivity({ id: task.id, category: 'writing' }, { title: task.title, detail: `${wordTotal} words written` })}
            >
              Finish this piece
            </Button>
            {!written && <p className="mt-2 text-sm text-muted">Write something first. A rough version is fine.</p>}
          </>
        )}
      </div>
    </FocusPage>
  )
}

function Compose({ task, text, onChange }: { task: ComposeTask; text: string; onChange: (text: string) => void }) {
  const [low, high] = task.words
  const count = countWords(text)
  return (
    <div className="mt-10">
      <label htmlFor="writing" className="mb-3 block font-heading text-lg font-semibold">
        Your writing
      </label>
      <textarea
        id="writing"
        value={text}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Start anywhere. You can fix it later."
        aria-describedby="word-count"
        className={`${paperClass} field-sizing-content p-6 ${task.kind === 'essay' ? 'min-h-[28rem]' : 'min-h-72'}`}
      />
      <p id="word-count" className="mt-2 text-sm text-muted tabular-nums">
        {count} {count === 1 ? 'word' : 'words'} · aim for {low} to {high}
      </p>
    </div>
  )
}

function Rewrite({ task, texts, onChange }: { task: RewriteTask; texts: string[]; onChange: (i: number, text: string) => void }) {
  return (
    <ol className="mt-8 space-y-10">
      {task.items.map((item, i) => (
        <li key={item.source}>
          <p className="text-sm text-muted">
            {i + 1} of {task.items.length}
          </p>
          <p id={`source-${i}`} className="mt-1 border-l-2 border-ribbon pl-4 font-reading text-lg">
            {item.source}
          </p>
          <p className="mt-2 text-[0.9375rem] text-muted">Hint: {item.hint}</p>
          <textarea
            rows={2}
            value={texts[i] ?? ''}
            onChange={(e) => onChange(i, e.target.value)}
            aria-label={`Your version of sentence ${i + 1}`}
            aria-describedby={`source-${i}`}
            placeholder="Your version"
            className={`${paperClass} field-sizing-content mt-3 min-h-24 px-5 py-3`}
          />
          {texts[i]?.trim() && (
            <details className="mt-1">
              <summary className="inline-flex min-h-11 items-center font-semibold text-sage">Compare with a sample</summary>
              <p className="rounded-xl bg-sage-soft px-5 py-3 font-reading text-lg">{item.sample}</p>
              <p className="mt-3 text-[0.9375rem]">{item.why}</p>
              <p className="mt-2 text-sm text-muted">This is one good answer. Yours can be different and just as good.</p>
            </details>
          )}
        </li>
      ))}
    </ol>
  )
}
