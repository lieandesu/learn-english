import { ActivityList, ActivityRow } from '../components/ActivityRow'
import { PageHeader, Section } from '../components/ui'
import { activityById, writingKinds, writingTasks } from '../content'

export function Writing() {
  return (
    <>
      <PageHeader title="Writing" lead="A quiet page, a clear task, and a checklist to look over your own work" />
      {writingKinds.map(({ kind, label, lead }, i) => (
        <Section key={kind} title={label} lead={lead} className={i ? 'mt-10' : ''}>
          <ActivityList>
            {writingTasks
              .filter((t) => t.kind === kind)
              .map((t) => (
                <ActivityRow key={t.id} activity={activityById.get(t.id)!} />
              ))}
          </ActivityList>
        </Section>
      ))}
    </>
  )
}
