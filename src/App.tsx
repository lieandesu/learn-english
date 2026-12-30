import { useEffect, useRef } from 'react'
import { Route, Routes, useLocation } from 'react-router'
import { AppLayout } from './components/Layout'
import { Checkpoint } from './pages/Checkpoint'
import { Flashcards } from './pages/Flashcards'
import { Grammar } from './pages/Grammar'
import { GrammarLesson } from './pages/GrammarLesson'
import { Home } from './pages/Home'
import { NotFound } from './pages/NotFound'
import { NotePage, Notes } from './pages/Notes'
import { Path } from './pages/Path'
import { Practice, PracticeSession } from './pages/Practice'
import { Progress } from './pages/Progress'
import { Reading } from './pages/Reading'
import { ReadingView } from './pages/ReadingView'
import { Resources } from './pages/Resources'
import { Settings } from './pages/Settings'
import { Vocabulary, WordPage } from './pages/Vocabulary'
import { WordChoice } from './pages/WordChoice'
import { Writing } from './pages/Writing'
import { WritingTask } from './pages/WritingTask'

const focusMain = () => document.getElementById('main')?.focus({ preventScroll: true })

/** Starts each page at the top and moves focus to it. Rendered before the routes so that a page can still restore its own position. */
function PageChange() {
  const { pathname } = useLocation()
  const previous = useRef(pathname)
  useEffect(() => {
    if (previous.current === pathname) return
    previous.current = pathname
    window.scrollTo(0, 0)
    focusMain()
  }, [pathname])
  return null
}

export function App() {
  return (
    <>
      <button
        type="button"
        onClick={focusMain}
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-lg bg-sage px-4 py-3 font-semibold text-on-sage focus:translate-y-0"
      >
        Skip to content
      </button>
      <PageChange />
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="path" element={<Path />} />
          <Route path="notes" element={<Notes />} />
          <Route path="grammar" element={<Grammar />} />
          <Route path="vocabulary" element={<Vocabulary />} />
          <Route path="reading" element={<Reading />} />
          <Route path="writing" element={<Writing />} />
          <Route path="practice" element={<Practice />} />
          <Route path="progress" element={<Progress />} />
          <Route path="resources" element={<Resources />} />
          <Route path="settings" element={<Settings />} />
        </Route>
        <Route path="notes/:id" element={<NotePage />} />
        <Route path="grammar/:id" element={<GrammarLesson />} />
        <Route path="vocabulary/review" element={<Flashcards />} />
        <Route path="vocabulary/choose/:id" element={<WordChoice />} />
        <Route path="vocabulary/:id" element={<WordPage />} />
        <Route path="reading/:id" element={<ReadingView />} />
        <Route path="writing/:id" element={<WritingTask />} />
        <Route path="practice/topic/:topic" element={<PracticeSession />} />
        <Route path="practice/:set" element={<PracticeSession />} />
        <Route path="checkpoint/:level" element={<Checkpoint />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}
