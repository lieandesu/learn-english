import { useSyncExternalStore } from 'react'
import { type Snapshot, mergeIn, takeSnapshot } from './db'

/**
 * Each device keeps one file in a private GitHub repository and reads everyone else's.
 * No device writes to another's file, so two devices can never overwrite each other.
 * shortcut: a file holds every answer and draft; compress it if syncing gets slow after some years.
 */
export const REPO = 'english-progress'
const API = 'https://api.github.com'
const KEY = 'english-sync' // kept apart from progress, so the key is never part of what is synced

export type SyncState = 'off' | 'syncing' | 'synced' | 'offline' | 'denied' | 'outdated' | 'failed'
interface Auth {
  token: string
  login: string
  device: string
}

class HttpError extends Error {
  readonly status: number
  constructor(status: number) {
    super(`GitHub answered ${status}`)
    this.status = status
  }
}
class Offline extends Error {}
class Outdated extends Error {}

function readAuth(): Auth | null {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? 'null')
  } catch {
    return null // storage is blocked
  }
}

let state: SyncState = readAuth() ? 'syncing' : 'off'
const listeners = new Set<() => void>()
function setState(next: SyncState) {
  state = next
  listeners.forEach((listener) => listener())
  return next
}
const subscribe = (listener: () => void) => {
  listeners.add(listener)
  return () => void listeners.delete(listener)
}
export const useSyncState = () => useSyncExternalStore(subscribe, () => state)

async function github(token: string, path: string, init: RequestInit = {}) {
  const res = await fetch(API + path, {
    ...init,
    cache: 'no-store',
    signal: AbortSignal.timeout(30_000),
    headers: { Accept: 'application/vnd.github+json', ...init.headers, Authorization: `Bearer ${token}` },
  }).catch(() => {
    throw new Offline()
  })
  if (!res.ok) throw new HttpError(res.status)
  return res
}

/** The id Git gives a file with this content, to tell whether GitHub already has it. */
async function gitId(bytes: Uint8Array<ArrayBuffer>) {
  const blob = new Blob([`blob ${bytes.length}\0`, bytes])
  const hash = await crypto.subtle.digest('SHA-1', await blob.arrayBuffer())
  return Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, '0')).join('')
}

let merged = new Map<string, string>() // path to id of every file already combined into this device

async function exchange({ token, login, device }: Auth) {
  const root = `/repos/${login}/${REPO}/contents/`
  const mine = `devices/${device}.json`
  const files: { path: string; sha: string }[] = await github(token, `${root}devices`).then(
    (r) => r.json(),
    (e) => {
      if (e instanceof HttpError && e.status === 404) return [] // no device has saved anything yet
      throw e
    },
  )
  for (const { path, sha } of files) {
    if (merged.get(path) === sha) continue
    const other: Snapshot = await github(token, root + path, { headers: { Accept: 'application/vnd.github.raw+json' } }).then((r) => r.json())
    if (other.format !== 1) throw new Outdated()
    await mergeIn(other)
    merged.set(path, sha)
  }
  const bytes = new TextEncoder().encode(JSON.stringify(await takeSnapshot()))
  const id = await gitId(bytes)
  const sha = files.find((f) => f.path === mine)?.sha
  if (id !== sha) {
    const content = btoa(Array.from(bytes, (b) => String.fromCharCode(b)).join(''))
    await github(token, root + mine, { method: 'PUT', body: JSON.stringify({ message: 'Progress', content, sha }) })
    merged.set(mine, id)
  }
}

async function attempt(): Promise<SyncState> {
  const auth = readAuth()
  if (!auth) return 'off'
  try {
    await exchange(auth)
    return 'synced'
  } catch (e) {
    if (e instanceof Offline) return 'offline'
    console.error('Could not sync', e)
    if (e instanceof Outdated) return 'outdated'
    return e instanceof HttpError && [401, 403, 404].includes(e.status) ? 'denied' : 'failed'
  }
}

let last: Promise<unknown> = Promise.resolve()
/** One at a time, so an answer saved during a sync is picked up by the next one. */
export function syncNow(): Promise<SyncState> {
  const run = last.then(async () => setState(await attempt()))
  last = run
  return run
}

/** Checks the key, remembers it on this device, and syncs for the first time. */
export async function connect(token: string): Promise<SyncState> {
  try {
    const { login } = await github(token, '/user').then((r) => r.json())
    await github(token, `/repos/${login}/${REPO}`)
    // Reconnecting with a new key keeps the device's file.
    const device = readAuth()?.device ?? crypto.randomUUID()
    localStorage.setItem(KEY, JSON.stringify({ token, login, device } satisfies Auth))
  } catch (e) {
    return e instanceof Offline ? 'offline' : 'denied'
  }
  merged = new Map()
  return syncNow()
}

/** Forgets the key, and waits for a sync that is already running. */
export async function clearSync() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Storage is blocked, so there is no key to forget.
  }
  await last
  merged = new Map()
  setState('off')
}
