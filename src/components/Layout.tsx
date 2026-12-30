import { ChartNoAxesColumn, House, LibraryBig, NotebookText, Route, Settings } from 'lucide-react'
import { NavLink, Outlet, useLocation } from 'react-router'
import type { Category } from '../content'
import { categories } from './ui'

const link = (category: Category, short?: string) => ({
  to: `/${category}`,
  label: categories[category].label,
  short,
  icon: categories[category].icon,
})
const home = { to: '/', label: 'Home', short: undefined, icon: House }
const learning = [link('grammar'), link('vocabulary', 'Vocab'), link('reading'), link('writing'), link('practice')]
const path = { to: '/path', label: 'Learning path', icon: Route }
const notes = { to: '/notes', label: 'Notes', icon: NotebookText }
const progress = { to: '/progress', label: 'Progress', icon: ChartNoAxesColumn }
const resources = { to: '/resources', label: 'Resources', icon: LibraryBig }
const settings = { to: '/settings', label: 'Settings', icon: Settings }

function Logo() {
  return (
    <span className="flex items-center gap-2.5 font-heading text-lg font-semibold">
      <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" className="size-8 rounded-lg" />
      {/* The smallest phones have no room for it beside the icons. */}
      <span className="max-[23rem]:sr-only">Learn English</span>
    </span>
  )
}

function SideLink({ to, label, icon: Icon }: typeof progress) {
  return (
    <NavLink
      to={to}
      end={to === '/'}
      className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-[0.9375rem] font-medium text-muted transition-colors duration-150 hover:text-ink aria-[current=page]:bg-card aria-[current=page]:font-semibold aria-[current=page]:text-ink"
    >
      <Icon size={18} strokeWidth={1.75} aria-hidden />
      {label}
    </NavLink>
  )
}

export function AppLayout() {
  const { pathname } = useLocation()
  return (
    <div className="lg:grid lg:grid-cols-[15.500rem_minmax(0,1fr)]">
      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto border-r border-line bg-paper-deep px-4 py-6 lg:flex">
        <div className="mb-8 px-3">
          <Logo />
        </div>
        <nav aria-label="Main" className="flex flex-1 flex-col gap-1">
          {[home, path, notes, ...learning, progress, resources].map((item) => (
            <SideLink key={item.to} {...item} />
          ))}
          <div className="mt-auto pt-6">
            <SideLink {...settings} />
          </div>
        </nav>
      </aside>

      <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-line bg-paper pr-2 pl-4 lg:hidden">
        <Logo />
        <nav aria-label="Learning path, notes, progress and settings" className="flex">
          {[path, notes, progress, settings].map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              aria-label={label}
              className="grid size-11 place-items-center rounded-xl text-muted aria-[current=page]:text-sage"
            >
              <Icon size={20} strokeWidth={1.75} aria-hidden />
            </NavLink>
          ))}
        </nav>
      </header>

      <main
        id="main"
        key={pathname}
        tabIndex={-1}
        className="animate-enter mx-auto w-full max-w-6xl px-4 pt-6 pb-28 sm:px-8 lg:pt-10 lg:pb-16"
      >
        <Outlet />
      </main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-6 border-t border-line bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden"
      >
        {[home, ...learning].map(({ to, label, short, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            aria-label={short && label}
            className="flex min-h-15 flex-col items-center justify-center gap-1 text-[0.75rem] leading-none text-muted aria-[current=page]:font-semibold aria-[current=page]:text-sage"
          >
            <Icon size={20} strokeWidth={1.75} aria-hidden />
            {short ?? label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
