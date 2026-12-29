import { EmptyState, LinkButton } from '../components/ui'

export function NotFound() {
  return (
    <main id="main" tabIndex={-1} className="mx-auto max-w-xl px-4 py-24">
      <title>Page not found · Learn English</title>
      <h1 className="sr-only">Page not found</h1>
      <EmptyState title="There’s nothing on this page" action={<LinkButton to="/">Go to home</LinkButton>}>
        The link may be old, or the address may have a typing mistake. Your progress is safe.
      </EmptyState>
    </main>
  )
}
