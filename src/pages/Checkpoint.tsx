import { useState } from 'react'
import { useParams } from 'react-router'
import { Quiz } from '../components/Quiz'
import { Button, FocusPage, LevelLabel, LinkButton } from '../components/ui'
import { type Level, checkpoints, stages } from '../content'
import { PASS, checkpointQuestions, ratio, scoreText } from '../lib/learning'
import { loadQuiz } from '../lib/places'
import { saveCheckpoint, useData } from '../lib/store'
import { NotFound } from './NotFound'

export function Checkpoint() {
  const level = useParams().level as Level
  return Object.hasOwn(checkpoints, level) ? <Test key={level} level={level} /> : <NotFound />
}

function Test({ level }: { level: Level }) {
  const checkpoint = checkpoints[level]
  const best = useData().activities[checkpoint.id]?.score
  const following = stages[stages.findIndex((s) => s.level === level) + 1]
  const [questions, setQuestions] = useState(() => (loadQuiz(checkpoint.id) ? checkpointQuestions(level) : undefined))
  const [round, setRound] = useState(0)
  const [passed, setPassed] = useState<boolean>()

  function start() {
    setQuestions(checkpointQuestions(level))
    setPassed(undefined)
    setRound(round + 1)
  }

  return (
    <FocusPage title={checkpoint.title} back={{ to: '/path', label: 'Learning path' }}>
      <LevelLabel level={level} minutes={checkpoint.minutes} />
      <h1 className="mt-1 text-[1.75rem] sm:text-[2rem]">{checkpoint.title}</h1>
      {questions ? (
        <div className="mt-8">
          {passed !== undefined && (
            <p role="status" className={`mb-8 rounded-2xl p-5 ${passed ? 'bg-sage-soft' : 'bg-butter-soft'}`}>
              {passed
                ? following
                  ? `You are ready for the ${following.name.toLowerCase()} stage. Earlier topics will still come back from time to time.`
                  : 'You have reached the end of the path. Keep reading and writing: that is where English lives now.'
                : 'Not quite there yet. The topics you missed are now in your suggestions. Practise them, then try again with new questions.'}
            </p>
          )}
          <Quiz
            key={round}
            id={checkpoint.id}
            questions={questions}
            onFinish={(score) => {
              setPassed(ratio(score) >= PASS)
              return saveCheckpoint(checkpoint, score)
            }}
          >
            <LinkButton to="/path">See your learning path</LinkButton>
            <Button variant="secondary" onClick={start}>
              Try new questions
            </Button>
          </Quiz>
        </div>
      ) : (
        <>
          <p className="mt-3 text-lg">
            Twelve questions from different topics in this stage. They tell you what has stayed, which is not always the same as
            what you have finished.
          </p>
          <ul className="mt-5 list-disc space-y-1.5 pl-5">
            <li>Ten right out of twelve means you are ready to move on.</li>
            <li>There is no time limit, and you can try as often as you like. The questions change.</li>
            <li>Nothing is locked. You can open any lesson, whatever your result.</li>
          </ul>
          {best && <p className="mt-5 font-semibold">Your best so far: {scoreText(best)}</p>}
          <Button onClick={start} className="mt-8">
            Start the checkpoint
          </Button>
        </>
      )}
    </FocusPage>
  )
}
