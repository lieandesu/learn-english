import { useEffect, useRef, useState } from 'react'

/** Saves shortly after the last change, and at once when the page is hidden or left. */
export function useAutosave<T>(value: T, save: (value: T) => void) {
  const saved = useRef(value)
  const latest = useRef({ value, save })
  useEffect(() => {
    latest.current = { value, save }
  })
  const [flush] = useState(() => () => {
    const { value, save } = latest.current
    if (value === saved.current) return
    saved.current = value
    save(value)
  })
  useEffect(() => {
    const timer = setTimeout(flush, 500)
    return () => clearTimeout(timer)
  }, [value, flush])
  useEffect(() => {
    document.addEventListener('visibilitychange', flush)
    return () => {
      document.removeEventListener('visibilitychange', flush)
      flush()
    }
  }, [flush])
}
