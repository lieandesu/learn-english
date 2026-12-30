import { BookOpen, Check, ChevronLeft, Dumbbell, Layers, type LucideIcon, PenLine, SpellCheck, Timer, Volume2 } from 'lucide-react'
import { type ButtonHTMLAttributes, Fragment, type ReactNode, useEffect, useId, useState } from 'react'
import { Link, type LinkProps } from 'react-router'
import { type Category, type Level, levelNames } from '../content'
import { canSpeak, speak } from '../lib/speech'
import { useData } from '../lib/store'
import { addSecond, clock, studyTime } from '../lib/studyTime'

/** One colour and one icon per kind of learning, everywhere in the app. */
export const categories: Record<Category, { label: string; icon: LucideIcon; tint: string; text: string }> = {
  grammar: { label: 'Grammar', icon: SpellCheck, tint: 'bg-sage-soft text-sage', text: 'text-sage' },
  vocabulary: { label: 'Vocabulary', icon: Layers, tint: 'bg-lavender-soft text-lavender', text: 'text-lavender' },
  reading: { label: 'Reading', icon: BookOpen, tint: 'bg-coral-soft text-coral', text: 'text-coral' },
  writing: { label: 'Writing', icon: PenLine, tint: 'bg-butter-soft text-butter', text: 'text-butter' },
  practice: { label: 'Practice', icon: Dumbbell, tint: 'bg-stone-soft text-stone', text: 'text-stone' },
}

export function CategoryIcon({ category }: { category: Category }) {
  const { icon: Icon, tint } = categories[category]
  return (
    <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${tint}`}>
      <Icon size={18} strokeWidth={1.75} aria-hidden />
    </span>
  )
}

const buttonStyles = {
  primary: 'bg-sage text-on-sage hover:bg-sage-strong',
  secondary: 'border border-line bg-card text-ink hover:bg-paper-deep',
  quiet: 'text-sage hover:bg-sage-soft',
}
type Variant = keyof typeof buttonStyles
const buttonClass = (variant: Variant, extra = '') =>
  `inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2 text-center font-semibold transition-[background-color,transform,opacity] duration-150 ease-soft active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 ${buttonStyles[variant]} ${extra}`

export function Button({
  variant = 'primary',
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; ref?: React.Ref<HTMLButtonElement> }) {
  return <button type="button" className={buttonClass(variant, className)} {...props} />
}

export function LinkButton({ variant = 'primary', className, ...props }: LinkProps & { variant?: Variant; className?: string }) {
  return <Link className={buttonClass(variant, className)} {...props} />
}

export function PageHeader({ title, lead, action }: { title: string; lead: string; action?: ReactNode }) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
      <title>{`${title} · Learn English`}</title>
      <div>
        <h1 className="text-[1.75rem] sm:text-[2rem]">{title}</h1>
        <p className="mt-1 max-w-xl text-muted">{lead}</p>
      </div>
      {action}
    </header>
  )
}

export function Section({
  title,
  lead,
  action,
  children,
  className = 'mt-12',
}: {
  title: string
  lead?: string
  action?: ReactNode
  children: ReactNode
  className?: string
}) {
  const id = useId()
  return (
    <section aria-labelledby={id} className={className}>
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <div>
          <h2 id={id} className="text-xl">
            {title}
          </h2>
          {lead && <p className="mt-0.5 text-[0.9375rem] text-muted">{lead}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export const cardClass = 'rounded-2xl border border-line bg-card'

export function LevelLabel({ level, minutes }: { level: Level; minutes?: number }) {
  return (
    <span className="text-sm text-muted">
      {level} {levelNames[level]}
      {minutes && ` · ${minutes} min`}
    </span>
  )
}

/** value is 0 to 1. */
export function Meter({ value, label, tone = 'bg-sage' }: { value: number; label: string; tone?: string }) {
  const percent = Math.round(value * 100)
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={percent}
      aria-valuemin={0}
      aria-valuemax={100}
      className="h-1.5 w-full overflow-hidden rounded-full bg-line"
    >
      <div
        className={`h-full origin-left rounded-full transition-transform duration-500 ease-soft ${tone}`}
        style={{ transform: `scaleX(${value})` }}
      />
    </div>
  )
}

export function EmptyState({ title, children, action }: { title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      <p className="font-heading text-lg font-semibold">{title}</p>
      <p className="mx-auto mt-1 max-w-sm text-muted">{children}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Shown when a lesson or a quiz opens at the place where it was left. */
export function Resumed({ onRestart }: { onRestart: () => void }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-x-4 rounded-2xl bg-butter-soft px-5 py-2">
      <p>You’re back where you stopped.</p>
      <button type="button" onClick={onRestart} className="min-h-11 font-semibold text-sage underline underline-offset-4">
        Start over
      </button>
    </div>
  )
}

/** The small tick that draws itself when something is finished. */
export function DoneMark({ size = 24 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-sage text-on-sage" style={{ width: size, height: size }}>
      <svg viewBox="0 0 24 24" width={size * 0.62} height={size * 0.62} fill="none" aria-hidden>
        <path
          d="M5 12.500l4.500 4.500L19 7.500"
          pathLength={1}
          strokeDasharray={1}
          className="animate-draw"
          stroke="currentColor"
          strokeWidth={2.75}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  )
}

export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}) {
  const name = useId()
  return (
    <fieldset>
      <legend className="mb-2 font-semibold">{label}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="inline-flex min-h-11 items-center rounded-xl border border-line bg-card px-4 text-[0.9375rem] transition-colors duration-150 hover:bg-paper-deep has-checked:border-sage has-checked:bg-sage-soft has-checked:font-semibold has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sage"
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={option.value === value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

/** Turns *asterisks* into emphasis. */
export function Rich({ text }: { text: string }) {
  return text.split(/\*(.+?)\*/).map((part, i) =>
    i % 2 ? (
      <strong key={i} className="font-semibold text-ink">
        {part}
      </strong>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

export function SpeakButton({ text, label }: { text: string; label: string }) {
  const { accent } = useData().settings
  if (!canSpeak) return null
  return (
    <button
      type="button"
      onClick={() => speak(text, accent)}
      aria-label={label}
      className="grid size-11 shrink-0 place-items-center rounded-full bg-lavender-soft text-lavender transition-transform duration-150 active:scale-95"
    >
      <Volume2 size={18} strokeWidth={1.75} aria-hidden />
    </button>
  )
}

export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (checked: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 items-center gap-3 rounded-lg py-1.5 has-focus-visible:outline-3 has-focus-visible:outline-sage">
      <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      <span className="grid size-6 shrink-0 place-items-center rounded-md border-2 border-control text-transparent transition-colors duration-150 peer-checked:border-sage peer-checked:bg-sage peer-checked:text-on-sage">
        <Check size={16} strokeWidth={3} aria-hidden />
      </span>
      <span>{children}</span>
    </label>
  )
}

/** Today’s study time. Runs while a study page is open and its browser tab is showing. */
function StudyTimer() {
  const [seconds, setSeconds] = useState(studyTime)
  useEffect(() => {
    const timer = setInterval(() => {
      if (!document.hidden) setSeconds(addSecond())
    }, 1000)
    return () => clearInterval(timer)
  }, [])
  return (
    <span role="timer" aria-label="Study time today" title="Study time today" className="flex items-center gap-1.5 text-sm text-muted tabular-nums">
      <Timer size={16} strokeWidth={1.75} aria-hidden />
      {clock(seconds)}
    </span>
  )
}

/** The quiet layout for doing one thing: a lesson, a text, a set of questions. */
export function FocusPage({
  title,
  back,
  progress,
  controls,
  children,
  width = 'max-w-2xl',
}: {
  title: string
  back: { to: string; label: string }
  progress?: number
  controls?: ReactNode
  children: ReactNode
  width?: string
}) {
  return (
    <>
      <title>{`${title} · Learn English`}</title>
      <header className="sticky top-0 z-20 border-b border-line bg-paper">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 px-4 sm:px-6">
          <Link
            to={back.to}
            className="-ml-2 inline-flex min-h-11 shrink-0 items-center gap-1 rounded-lg px-2 text-[0.9375rem] font-semibold text-muted transition-colors duration-150 hover:text-ink"
          >
            <ChevronLeft size={18} strokeWidth={1.75} aria-hidden />
            {back.label}
          </Link>
          <span className="min-w-0 flex-1 truncate text-center text-[0.9375rem] text-muted max-sm:invisible">{title}</span>
          <div className="flex shrink-0 items-center justify-end gap-3 sm:min-w-24">
            <StudyTimer />
            {controls}
          </div>
        </div>
        {progress !== undefined && (
          <div className="absolute inset-x-0 -bottom-px">
            <Meter value={progress} label={`${title} progress`} />
          </div>
        )}
      </header>
      <main id="main" tabIndex={-1} className={`animate-enter mx-auto px-4 pt-8 pb-24 sm:px-6 sm:pt-12 ${width}`}>
        {children}
      </main>
    </>
  )
}

/** `rows` may use *asterisks*. The first column names the row. On small screens it scrolls inside its own frame. */
export function CompareTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div role="region" aria-label={caption} tabIndex={0} className="mt-8 overflow-x-auto rounded-2xl border border-line bg-card">
      <table className={`w-full text-left text-[0.9375rem] ${head.length > 3 ? 'min-w-[34rem]' : ''}`}>
        <caption className="px-3.5 sm:px-5 pt-4 pb-2 text-left font-heading text-base font-semibold">{caption}</caption>
        <thead>
          <tr className="border-b border-line text-muted">
            {head.map((cell) => (
              <th key={cell} scope="col" className="px-3.5 sm:px-5 py-2 align-bottom font-medium">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((row) => (
            <tr key={row.join()}>
              {row.map((cell, i) =>
                i ? (
                  <td key={i} className="px-3.5 sm:px-5 py-3 align-top">
                    <Rich text={cell} />
                  </td>
                ) : (
                  <th key={i} scope="row" className="px-3.5 sm:px-5 py-3 align-top font-semibold">
                    <Rich text={cell} />
                  </th>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** Before and after, with the reason the second one is better. */
export function BeforeAfter({ before, after, why }: { before: string; after: string; why: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-card">
      <div className="px-5 py-3">
        <p className="text-sm text-muted">Before</p>
        <p className="font-reading text-lg">{before}</p>
      </div>
      <div className="bg-sage-soft px-5 py-3">
        <p className="text-sm text-sage">After</p>
        <p className="font-reading text-lg">{after}</p>
      </div>
      <p className="px-5 py-3 text-[0.9375rem]">
        <span className="font-semibold">Why it is better: </span>
        <Rich text={why} />
      </p>
    </div>
  )
}
