import { useState } from 'react'
import { REPO, type SyncState, clearSync, connect, syncNow, useSyncState } from '../lib/sync'
import { Button, Section } from './ui'

const newKey = `https://github.com/settings/personal-access-tokens/new?${new URLSearchParams({
  name: 'Learn English',
  description: `Lets one device sync with ${REPO}`,
  contents: 'write',
  expires_in: '366',
})}`

/** Every state in which the device is connected. */
const status: Partial<Record<SyncState, string>> = {
  syncing: 'Saved on this device. Checking your other devices…',
  synced: 'Up to date with your other devices.',
  offline: 'Saved on this device. It will sync when you are back online.',
  failed: 'Saved on this device. The last sync did not work, and it will try again.',
  outdated: 'Saved on this device. Reload the page to update the app, and it will sync again.',
}

export function SyncPanel() {
  const state = useSyncState()
  const [key, setKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const run = async <T,>(job: () => Promise<T>) => {
    setBusy(true)
    const result = await job()
    setBusy(false)
    return result
  }

  if (status[state])
    return (
      <Section title="Your devices" lead={`Connected through your private GitHub repository, ${REPO}`}>
        <p role="status">{busy ? 'Working…' : status[state]}</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <Button disabled={busy} onClick={() => run(syncNow)}>
            Sync now
          </Button>
          <Button variant="secondary" disabled={busy} onClick={() => run(clearSync)}>
            Disconnect this device
          </Button>
        </div>
      </Section>
    )

  return (
    <Section title="Use it on all your devices" lead={`Do this once on each device. Your progress and writing are kept in your own private GitHub repository, ${REPO}`}>
      <ol className="list-decimal space-y-2 pl-5">
        <li>
          <a href={newKey} target="_blank" rel="noreferrer" className="inline-block py-0.5 font-semibold text-sage underline underline-offset-4">
            Create an access key on GitHub
          </a>
          . The form is mostly filled in.
        </li>
        <li>
          Under Repository access, choose <b>Only select repositories</b>, then <b>{REPO}</b>.
        </li>
        <li>
          Press <b>Generate token</b>, copy it, and paste it here.
        </li>
      </ol>
      <form
        className="mt-6"
        onSubmit={async (e) => {
          e.preventDefault()
          if (!key.trim()) return
          setError('')
          const result = await run(() => connect(key.trim()))
          if (result === 'denied')
            setError(`That key cannot open ${REPO}. Check that you chose that repository, and that Contents is set to Read and write.`)
          else if (result === 'offline') setError('GitHub could not be reached. Check your internet and try again.')
          else setKey('')
        }}
      >
        <label htmlFor="sync-key" className="mb-2 block font-semibold">
          Access key
        </label>
        <input
          id="sync-key"
          type="password"
          value={key}
          autoComplete="off"
          aria-describedby="sync-error"
          onChange={(e) => setKey(e.target.value)}
          className="min-h-12 w-full max-w-sm rounded-xl border border-control bg-card px-4"
        />
        <p id="sync-error" role="status" className="mt-2 text-coral">
          {error}
        </p>
        <Button type="submit" className="mt-3" disabled={busy}>
          {busy ? 'Connecting…' : 'Connect this device'}
        </Button>
      </form>
    </Section>
  )
}
