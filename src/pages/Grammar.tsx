import { ActivityList, ActivityRow } from '../components/ActivityRow'
import { LinkButton, PageHeader, Section } from '../components/ui'
import { activityById, checkpoints, grammarLessons, stages } from '../content'
import { stateLabels, topicStates } from '../lib/learning'
import { useData } from '../lib/store'

export function Grammar() {
  const { activities, answers } = useData()
  const done = grammarLessons.filter((l) => activities[l.id]?.status === 'done').length
  const known = new Map(topicStates(answers).map((t) => [t.key, stateLabels[t.state]]))
  return (
    <>
      <PageHeader
        title="Grammar"
        lead={
          done
            ? `${done} of ${grammarLessons.length} lessons finished. Choose the next one, or go back to one you know`
            : 'Short guided lessons: the idea, real examples, then a little practice'
        }
        action={
          <LinkButton to="/notes" variant="secondary">
            Read the notes
          </LinkButton>
        }
      />
      {stages.map(({ level, name, aim }, i) => (
        <Section key={level} title={name} lead={aim} className={i ? 'mt-10' : ''}>
          <ActivityList>
            {grammarLessons
              .filter((l) => l.level === level)
              .map((l) => (
                <ActivityRow key={l.id} activity={activityById.get(l.id)!} note={known.get(l.id) ?? l.group} />
              ))}
            <ActivityRow activity={checkpoints[level]} />
          </ActivityList>
        </Section>
      ))}
    </>
  )
}
