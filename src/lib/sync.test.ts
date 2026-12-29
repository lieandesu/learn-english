import 'fake-indexeddb/auto'
import { beforeEach, expect, test, vi } from 'vitest'
import { activityById, questions } from '../content'
import { db, loadAll } from './db'
import { completeActivity, rateWord, recordAnswer, resetEverything, saveDraft, saveProgress, saveSettings } from './store'
import { clearSync, connect, syncNow } from './sync'

/** Just enough of GitHub: one private repository with files, reachable with one key. */
let files: Map<string, string>
let online = true
let puts = 0
const sha = async (text: string) => {
  const hash = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(`blob ${new Blob([text]).size}\0${text}`))
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')
}
const github = async (url: string, init: RequestInit = {}) => {
  if (!online) throw new TypeError('Failed to fetch')
  const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })
  if (new Headers(init.headers).get('authorization') !== 'Bearer good') return json({}, 401)
  const path = url.replace('https://api.github.com', '')
  if (path === '/user') return json({ login: 'me' })
  if (path === '/repos/me/english-progress') return json({})
  const file = path.replace('/repos/me/english-progress/contents/', '')
  if (init.method === 'PUT') {
    const body = JSON.parse(init.body as string)
    const old = files.get(file)
    if ((old && (await sha(old))) !== body.sha) return json({}, 409)
    files.set(file, new TextDecoder().decode(Uint8Array.from(atob(body.content), (c) => c.charCodeAt(0))))
    puts++
    return json({})
  }
  if (file === 'devices') return files.size ? json(await Promise.all([...files].map(async ([path, t]) => ({ path, sha: await sha(t) })))) : json({}, 404)
  return new Response(files.get(file))
}

const storage = new Map<string, string>()
const KEY = 'english-sync'
/** Moves to another device: its own key, and nothing else stored. */
const switchTo = async (key?: string) => {
  await clearSync()
  await Promise.all(db.tables.map((table) => table.clear()))
  if (key) storage.set(KEY, key)
}
const lesson = activityById.get('articles')!
const finish = (correct: number) => completeActivity({ id: lesson.id, category: 'grammar', score: { correct, total: 8 } }, { title: lesson.title, detail: '' })
const write = (text: string) => saveDraft({ id: 'essay', texts: [text], checked: [] })
const essay = async () => (await loadAll()).drafts.essay.texts[0]
const later = () => new Promise((done) => setTimeout(done, 3))

vi.stubGlobal('fetch', github)
vi.stubGlobal('localStorage', {
  getItem: (k: string) => storage.get(k) ?? null,
  setItem: (k: string, v: string) => storage.set(k, v),
  removeItem: (k: string) => storage.delete(k),
})
beforeEach(async () => {
  files = new Map()
  online = true
  puts = 0
  await switchTo()
})

test('two devices end up with the same progress', async () => {
  await recordAnswer(questions[0], true)
  await finish(6)
  await rateWord('concise', 'good')
  await write('From the laptop: “naïve”')
  expect(await connect('good')).toBe('synced')
  const laptop = storage.get(KEY)!

  await switchTo()
  await later()
  await recordAnswer(questions[1], false)
  await saveProgress(lesson.id, 'grammar', 0.3)
  expect(await connect('good')).toBe('synced')
  const phone = await loadAll()
  expect(phone.answers.map((a) => a.questionId)).toEqual([questions[0].id, questions[1].id]) // oldest first
  expect(phone.activities[lesson.id]).toMatchObject({ status: 'done', score: { correct: 6 } })
  expect(phone.words.concise.box).toBe(1)
  expect(phone.log).toHaveLength(1)
  expect(await essay()).toBe('From the laptop: “naïve”')

  await switchTo(laptop) // even after losing its own copy
  expect(await syncNow()).toBe('synced')
  expect((await loadAll()).answers).toHaveLength(2)
  expect(files.size).toBe(2)
})

test('the newest writing and word rating win', async () => {
  await write('old')
  await rateWord('concise', 'again')
  await connect('good')
  const laptop = storage.get(KEY)!
  await switchTo()
  await connect('good')
  await later()
  await write('new')
  await rateWord('concise', 'good')
  await syncNow()
  await switchTo(laptop)
  await syncNow()
  const data = await loadAll()
  expect(data.drafts.essay).toMatchObject({ texts: ['new'], pulled: data.drafts.essay.at })
  expect(data.words.concise.box).toBe(2)

  // Editing on this device keeps `pulled`, so the open editor does not reload while typing.
  await write('newer still')
  await syncNow()
  expect((await loadAll()).drafts.essay).toMatchObject({ texts: ['newer still'], pulled: data.drafts.essay.pulled })
})

test('nothing is uploaded when nothing changed, and nothing is doubled', async () => {
  await recordAnswer(questions[0], true)
  await finish(6)
  await connect('good')
  await syncNow()
  expect(puts).toBe(1)
  await clearSync()
  await connect('good') // a new device id, with the same records
  const data = await loadAll()
  expect([data.answers.length, data.log.length]).toEqual([1, 1])
})

test('offline work is kept and goes up later', async () => {
  await connect('good')
  online = false
  await recordAnswer(questions[0], true)
  expect(await syncNow()).toBe('offline')
  online = true
  expect(await syncNow()).toBe('synced')
  expect([...files.values()].join()).toContain(questions[0].id)
})

test('a wrong key is refused and not remembered', async () => {
  expect(await connect('bad')).toBe('denied')
  expect(storage.has(KEY)).toBe(false)
})

test('data from a newer version of the app changes nothing', async () => {
  await recordAnswer(questions[0], true)
  files.set('devices/other.json', JSON.stringify({ format: 2, answers: '?' }))
  expect(await connect('good')).toBe('outdated')
  expect((await loadAll()).answers).toHaveLength(1)
})

test('neither the key nor the settings are uploaded', async () => {
  await saveSettings({ name: 'Ada' })
  await recordAnswer(questions[0], true)
  await connect('good')
  expect([...files.values()].join()).not.toMatch(/good"|Ada|token/)
})

test('deleting everything disconnects this device and leaves the other copies alone', async () => {
  await recordAnswer(questions[0], true)
  await connect('good')
  await resetEverything()
  expect(await syncNow()).toBe('off')
  expect((await loadAll()).answers).toHaveLength(0)
  expect(files.size).toBe(1)
})
