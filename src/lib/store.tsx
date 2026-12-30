import { liveQuery } from 'dexie'
import { type ReactNode, createContext, useContext, useEffect, useState } from 'react'
import { type Activity, type Question } from '../content'
import { type ActivityState, type Data, type LogEntry, type Settings, type WritingDraft, db, defaultSettings, loadAll } from './db'
import { PASS, type Rating, type Score, dayKey, ratio, schedule } from './learning'
import { clearPlaces } from './places'
import { clearStudyTime } from './studyTime'
import { clearSync, syncNow } from './sync'

const DataContext = createContext<Data | null>(null)

export function useData() {
  const data = useContext(DataContext)
  if (!data) throw new Error('useData must be used inside DataProvider')
  return data
}

let syncTimer: ReturnType<typeof setTimeout> | undefined
/** Waits for a pause, so that typing does not send every sentence on its own. */
function syncSoon() {
  clearTimeout(syncTimer)
  syncTimer = setTimeout(syncNow, 5000)
}

let reportSaveError: (failed: boolean) => void = () => {}

async function save(write: () => Promise<unknown>) {
  try {
    await write()
    reportSaveError(false)
    syncSoon()
  } catch (error) {
    console.error('Could not save', error)
    reportSaveError(true)
  }
}

export const saveSettings = (patch: Partial<Settings>) =>
  save(() =>
    db.transaction('rw', db.settings, async () => {
      const current = await db.settings.get('me')
      await db.settings.put({ ...defaultSettings, ...current, ...patch, id: 'me' })
    }),
  )

/** Moves progress forward. A finished activity stays finished when it is opened again. */
export const saveProgress = (id: string, category: ActivityState['category'], progress: number) =>
  save(() =>
    db.transaction('rw', db.activities, async () => {
      const current = await db.activities.get(id)
      if (current && (current.status === 'done' || current.progress > progress)) return
      await db.activities.put({ id, category, status: 'started', progress, updatedAt: Date.now() })
    }),
  )

export const completeActivity = (
  activity: Pick<ActivityState, 'id' | 'category' | 'score'>,
  entry: Pick<LogEntry, 'title' | 'detail'>,
) =>
  save(() =>
    db.transaction('rw', db.activities, db.log, async () => {
      const at = Date.now()
      await db.activities.put({ ...activity, status: 'done', progress: 1, updatedAt: at })
      await db.log.add({ ...entry, category: activity.category, at })
    }),
  )

/** Keeps the best result, so another try can never take a pass away. */
export const saveCheckpoint = (checkpoint: Activity, score: Omit<Score, 'key'>) =>
  save(() =>
    db.transaction('rw', db.activities, db.log, async () => {
      const at = Date.now()
      const previous = (await db.activities.get(checkpoint.id))?.score
      const best = previous && ratio(previous) > ratio(score) ? previous : score
      await db.activities.put({
        id: checkpoint.id,
        category: 'practice',
        status: ratio(best) >= PASS ? 'done' : 'started',
        progress: ratio(best),
        score: best,
        updatedAt: at,
      })
      await db.log.add({ category: 'practice', title: checkpoint.title, detail: `${score.correct} of ${score.total} right`, at })
    }),
  )

export const addLog = (entry: Omit<LogEntry, 'n' | 'at'>) => save(() => db.log.add({ ...entry, at: Date.now() }))

export const recordAnswer = (question: Question, correct: boolean) =>
  save(() =>
    db.answers.add({ questionId: question.id, topic: question.topic, kind: question.kind, correct, at: Date.now() }),
  )

export const rateWord = (id: string, rating: Rating) =>
  save(() =>
    db.transaction('rw', db.words, async () => {
      await db.words.put({ id, ...schedule(await db.words.get(id), rating, dayKey()), at: Date.now() })
    }),
  )

/** Puts a word in the flashcards, ready to review today. */
export const addWord = (id: string) => save(() => db.words.add({ id, box: 0, due: dayKey(), at: Date.now() }))

export const saveDraft = (draft: WritingDraft) =>
  save(() =>
    db.transaction('rw', db.drafts, async () => {
      const current = await db.drafts.get(draft.id)
      await db.drafts.put({ ...draft, at: Date.now(), pulled: current?.pulled })
    }),
  )

/** Disconnects first, or the other devices would send everything straight back. */
export const resetEverything = () =>
  save(async () => {
    await clearSync()
    clearStudyTime()
    clearPlaces()
    await db.transaction('rw', db.tables, () => Promise.all(db.tables.map((table) => table.clear())))
  })

export function DataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<Data | null>(null)
  const [loadFailed, setLoadFailed] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)

  useEffect(() => {
    reportSaveError = setSaveFailed
    // Live, so a second open tab stays in step.
    const subscription = liveQuery(loadAll).subscribe({
      next: setData,
      error: (error) => {
        console.error('Could not open saved progress', error)
        setLoadFailed(true)
      },
    })
    // Asks the browser not to clear progress when disk space runs low.
    void navigator.storage?.persist?.()
    return () => subscription.unsubscribe()
  }, [])

  useEffect(() => {
    const sync = () => void syncNow()
    sync()
    document.addEventListener('visibilitychange', sync)
    window.addEventListener('online', sync)
    return () => {
      document.removeEventListener('visibilitychange', sync)
      window.removeEventListener('online', sync)
    }
  }, [])

  const theme = data?.settings.theme
  useEffect(() => {
    if (!theme) return
    const system = matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const resolved = theme === 'system' ? (system.matches ? 'dark' : 'light') : theme
      document.documentElement.dataset.theme = resolved
      document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', getComputedStyle(document.documentElement).getPropertyValue('--paper'))
      try {
        localStorage.setItem('theme', resolved)
      } catch {
        // Only costs a brief flash of the light theme on the next visit.
      }
    }
    apply()
    system.addEventListener('change', apply)
    return () => system.removeEventListener('change', apply)
  }, [theme])

  if (loadFailed)
    return (
      <main className="mx-auto max-w-md px-6 py-24">
        <h1 className="text-2xl">Your progress could not be opened</h1>
        <p className="mt-3 text-muted">
          This app keeps your progress in the browser’s own storage, and the browser is blocking it. Private windows often
          do this. Open the app in a normal window, or allow site data for this page, then reload.
        </p>
        <button className="mt-6 min-h-11 rounded-xl bg-sage px-5 font-semibold text-on-sage" onClick={() => location.reload()}>
          Reload
        </button>
      </main>
    )

  if (!data)
    return (
      <p role="status" className="grid min-h-dvh place-items-center text-muted">
        Opening your notebook…
      </p>
    )

  return (
    <DataContext value={data}>
      {children}
      {saveFailed && (
        <p role="alert" className="fixed inset-x-4 bottom-24 z-50 mx-auto max-w-md rounded-xl border border-coral bg-coral-soft p-4 text-sm lg:bottom-6">
          Your last change was not saved. Check that your device has free space, then try again.
        </p>
      )}
    </DataContext>
  )
}
