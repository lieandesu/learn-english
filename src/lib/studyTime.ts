import { dayKey } from './learning'

// In localStorage because it changes every second, and each save to the database reloads all progress.
const KEY = 'english-study-time'

/** Seconds studied today on this device. */
export function studyTime(): number {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    return saved?.day === dayKey() ? saved.seconds : 0
  } catch {
    return 0
  }
}

/** Counts seconds one by one, so time while the computer sleeps is never added. */
export function addSecond() {
  const seconds = studyTime() + 1
  try {
    localStorage.setItem(KEY, JSON.stringify({ day: dayKey(), seconds }))
  } catch {
    // Storage is blocked, so there is nowhere to keep the time.
  }
  return seconds
}

export function clearStudyTime() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    // Storage is blocked, so nothing was kept.
  }
}

/** 65 → 1:05, 3725 → 1:02:05 */
export function clock(seconds: number) {
  const pad = (n: number) => String(n).padStart(2, '0')
  const minutes = Math.floor(seconds / 60)
  const rest = pad(seconds % 60)
  return minutes < 60 ? `${minutes}:${rest}` : `${Math.floor(minutes / 60)}:${pad(minutes % 60)}:${rest}`
}
