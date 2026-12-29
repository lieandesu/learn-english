import { useRef, useState } from 'react'
import { SyncPanel } from '../components/SyncPanel'
import { Button, PageHeader, Section, Segmented } from '../components/ui'
import type { Category } from '../content'
import type { Settings as Saved } from '../lib/db'
import { resetEverything, saveSettings, useData } from '../lib/store'

export const focusGoals: Record<Category, string> = {
  grammar: 'Speak and write with fewer mistakes',
  vocabulary: 'Build a wider vocabulary',
  reading: 'Read with confidence',
  writing: 'Write clearly',
  practice: 'Keep everything fresh',
}

type Theme = Saved['theme']
type Accent = Saved['accent']
const options = <T extends string | number>(labels: [T, string][]) => labels.map(([value, label]) => ({ value, label }))

export function Settings() {
  const { settings } = useData()
  const [name, setName] = useState(settings.name)
  const dialog = useRef<HTMLDialogElement>(null)
  const [cleared, setCleared] = useState(false)

  return (
    <div className="max-w-2xl">
      <PageHeader title="Settings" lead="Changes are saved straight away. Each device keeps its own settings" />

      <Section title="You and your goal" className="">
        <div className="space-y-8">
          <div>
            <label htmlFor="name" className="mb-2 block font-semibold">
              Your name
            </label>
            <input
              id="name"
              value={name}
              maxLength={40}
              autoComplete="given-name"
              onChange={(e) => {
                setName(e.target.value)
                void saveSettings({ name: e.target.value.trim() })
              }}
              className="min-h-12 w-full max-w-sm rounded-xl border border-control bg-card px-4"
            />
          </div>
          <Segmented
            label="What would you like most?"
            options={options(Object.entries(focusGoals) as [Category, string][])}
            value={settings.focus}
            onChange={(focus) => saveSettings({ focus })}
          />
          <Segmented
            label="Activities a day"
            options={options([[1, 'One'], [2, 'Two'], [3, 'Three'], [4, 'Four'], [5, 'Five']])}
            value={settings.dailyTarget}
            onChange={(dailyTarget) => saveSettings({ dailyTarget })}
          />
        </div>
      </Section>

      <Section title="Look and sound">
        <div className="space-y-8">
          <Segmented
            label="Theme"
            options={options<Theme>([['light', 'Light'], ['dark', 'Dark'], ['system', 'Same as my device']])}
            value={settings.theme}
            onChange={(theme) => saveSettings({ theme })}
          />
          <Segmented
            label="Pronunciation"
            options={options<Accent>([['en-GB', 'British'], ['en-US', 'American']])}
            value={settings.accent}
            onChange={(accent) => saveSettings({ accent })}
          />
          <Segmented
            label="Reading text size"
            options={options([[17, 'Small'], [19, 'Medium'], [21, 'Large'], [24, 'Extra large']])}
            value={settings.textSize}
            onChange={(textSize) => saveSettings({ textSize })}
          />
          <p className="font-reading leading-[1.8]" style={{ fontSize: settings.textSize }}>
            This is how your reading will look.
          </p>
        </div>
      </Section>

      <SyncPanel />

      <Section title="Your data" lead="Your progress lives in this browser. Clearing its site data removes it, unless your devices are connected">
        <Button variant="secondary" onClick={() => dialog.current?.showModal()}>
          Delete all progress
        </Button>
        <p role="status" className="mt-3 text-muted">
          {cleared && 'Everything has been deleted. You are starting fresh.'}
        </p>
        <dialog
          ref={dialog}
          aria-labelledby="reset-title"
          className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-2xl border border-line bg-card p-6 text-ink backdrop:bg-[rgb(0_0_0/0.4)]"
        >
          <h2 id="reset-title" className="text-xl">
            Delete all progress?
          </h2>
          <p className="mt-2 text-muted">
            This removes your lessons, words, answers, writing and settings from this device. It cannot be undone. If your devices are connected, this one is disconnected and the
            others keep their copy.
          </p>
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <Button variant="secondary" onClick={() => dialog.current?.close()}>
              Keep it
            </Button>
            <Button
              onClick={async () => {
                await resetEverything()
                setName('')
                setCleared(true)
                dialog.current?.close()
              }}
            >
              Delete everything
            </Button>
          </div>
        </dialog>
      </Section>
    </div>
  )
}
