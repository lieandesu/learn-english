import { useParams } from 'react-router'
import { Quiz } from '../components/Quiz'
import { CompareTable, FocusPage, LevelLabel, LinkButton, Rich, Section } from '../components/ui'
import { type WordChoice as Choice, activityById, questions, wordChoiceById, wordChoices } from '../content'
import { scoreText } from '../lib/learning'
import { completeActivity } from '../lib/store'
import { NotFound } from './NotFound'

export function WordChoice() {
  const choice = wordChoiceById.get(useParams().id!)
  return choice ? <Guide key={choice.id} choice={choice} /> : <NotFound />
}

/** The words side by side, without questions. */
export function Comparison({ choice }: { choice: Choice }) {
  return (
    <>
      <p className="mt-3 text-lg">{choice.intro}</p>

      <CompareTable
        caption="Side by side"
        head={['Word', 'What it means', 'How it sounds', 'Example']}
        rows={choice.words.map((w) => [`*${w.word}*`, w.meaning, w.register, w.example])}
      />

      <div className="mt-8 border-l-[3px] border-lavender-mid pl-5">
        <h2 className="text-lg">How to decide</h2>
        <p className="mt-1">{choice.decide}</p>
      </div>
      <div className="mt-8 rounded-2xl bg-butter-soft p-5">
        <h2 className="text-base text-butter">Good to know</h2>
        <p className="mt-1">
          <Rich text={choice.note} />
        </p>
      </div>
    </>
  )
}

function Guide({ choice }: { choice: Choice }) {
  const following = wordChoices[(wordChoices.indexOf(choice) + 1) % wordChoices.length]
  return (
    <FocusPage title={choice.title} back={{ to: '/vocabulary', label: 'Vocabulary' }} width="max-w-3xl">
      <LevelLabel level={choice.level} minutes={activityById.get(choice.id)!.minutes} />
      <h1 className="mt-1 text-[1.75rem] sm:text-[2rem]">{choice.title}</h1>
      <Comparison choice={choice} />

      <Section title="Try it" className="mt-12 border-t border-line pt-10">
        <Quiz
          id={choice.id}
          questions={questions.filter((q) => q.topic === choice.id)}
          onFinish={(score) =>
            completeActivity({ id: choice.id, category: 'vocabulary', score }, { title: choice.title, detail: scoreText(score) })
          }
        >
          <LinkButton to={`/vocabulary/choose/${following.id}`}>Next: {following.short}</LinkButton>
          <LinkButton to="/vocabulary" variant="secondary">
            Back to vocabulary
          </LinkButton>
        </Quiz>
      </Section>
    </FocusPage>
  )
}
