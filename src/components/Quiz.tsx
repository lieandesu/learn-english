import { Check, Lightbulb } from 'lucide-react'
import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from 'react'
import { type MatchQuestion, type OrderQuestion, type Question, type WriteQuestion, readingSkills } from '../content'
import { type Response, answerText, isCorrect, shuffle } from '../lib/learning'
import { clearQuiz, loadQuiz, saveQuiz } from '../lib/places'
import { recordAnswer } from '../lib/store'
import { Button, DoneMark, Meter, Resumed } from './ui'

const instructions: Record<Question['kind'], string> = {
  choice: 'Choose the best answer',
  reading: 'Read the passage, then answer',
  gap: 'Fill in the missing word or words',
  spot: 'Choose the part that has a mistake',
  correct: 'Edit this sentence so that it is right',
  recall: 'Which word matches this meaning?',
  order: 'Choose the parts in the right order to build a sentence',
  match: 'Choose the partner for each one',
  write: 'Write your own version, then compare it with a sample',
}
const inputClass =
  'min-h-12 rounded-xl border-2 border-control bg-card px-4 text-lg placeholder:text-muted focus:border-sage focus:outline-none read-only:border-line'

function initialResponse(q: Question): Response {
  switch (q.kind) {
    case 'correct':
      return q.sentence
    case 'gap':
    case 'recall':
    case 'write':
      return ''
    case 'order':
      return []
    case 'match':
      return q.pairs.map(() => -1)
    default:
      return null
  }
}

function isUnanswered(q: Question, response: Response) {
  if (q.kind === 'order') return (response as number[]).length < q.parts.length
  if (q.kind === 'match') return (response as number[]).includes(-1)
  return response === null || (typeof response === 'string' && !response.trim())
}

function instruction(q: Question, showPassage: boolean) {
  if (q.kind === 'spot' && q.prompt) return q.prompt
  if (q.kind === 'reading' && !showPassage) return q.skill ? readingSkills[q.skill] : instructions.choice
  return instructions[q.kind]
}

/** A new order every time, with open writing last because it takes the longest. */
const mix = (questions: Question[]) => shuffle(questions).sort((a, b) => Number(a.kind === 'write') - Number(b.kind === 'write'))

/**
 * Shows one question at a time with feedback after each, then a summary. `children` are the next steps in the summary.
 * A quiz closed halfway continues from the same place, found by its `id`.
 */
export function Quiz({
  id,
  questions,
  onFinish,
  showPassage = true,
  children,
}: {
  id: string
  questions: Question[]
  onFinish: (score: { correct: number; total: number }) => void
  showPassage?: boolean
  children: ReactNode
}) {
  const [saved] = useState(() => loadQuiz(id))
  const [round, setRound] = useState(() => saved?.round ?? mix(questions))
  const [index, setIndex] = useState(saved?.index ?? 0)
  const [response, setResponse] = useState<Response>(() => initialResponse(round[index]))
  const [checked, setChecked] = useState(false)
  const [missed, setMissed] = useState<Question[]>(saved?.missed ?? [])
  const [isRetry, setIsRetry] = useState(saved?.retry ?? false)
  const [resumed, setResumed] = useState(!!saved)
  const nextButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const place = `${isRetry} ${index}`
  const shown = useRef(place)
  const finished = index === round.length

  useEffect(() => {
    if (checked) nextButton.current?.focus()
  }, [checked])
  useEffect(() => {
    // Not on first render: the page itself has just taken focus.
    if (shown.current === place) return
    shown.current = place
    heading.current?.focus()
  }, [place])

  function start(questions: Question[], retry: boolean) {
    const list = mix(questions)
    clearQuiz(id)
    setResumed(false)
    setIsRetry(retry)
    setRound(list)
    setIndex(0)
    setMissed([])
    setChecked(false)
    setResponse(initialResponse(list[0]))
  }

  // Open writing is judged by the learner, so it is left out of the score.
  const marked = (list: Question[]) => list.filter((q) => q.kind !== 'write').length
  const score = (list: Question[]) => ({ correct: marked(round) - marked(list), total: marked(round) })

  if (finished) {
    const { correct, total } = score(missed)
    return (
      <div className="animate-enter">
        <div className="flex items-center gap-4">
          <DoneMark size={44} />
          <h2 ref={heading} tabIndex={-1} className="text-2xl outline-none">
            {total ? `${correct} of ${total} right` : 'Finished'}
          </h2>
        </div>
        <p className="mt-3 text-muted">
          {missed.length === 0
            ? total
              ? 'Every one of them. Come back in a few days and see if it stays.'
              : 'You compared your own work with care. That is how writers improve.'
            : correct >= missed.length
              ? 'Most of it is in place. Here is what to look at again.'
              : 'This one is still settling in, and that’s fine. These notes will help.'}
        </p>
        {missed.length > 0 && (
          <ul className="mt-6 divide-y divide-line border-y border-line">
            {missed.map((q) => (
              <li key={q.id} className="py-4">
                <p className="font-semibold">{answerText(q)}</p>
                <p className="mt-1 text-[0.9375rem] text-muted">{q.explain}</p>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-8 flex flex-wrap gap-3">
          {children}
          {missed.length > 0 && (
            <Button variant="secondary" onClick={() => start(missed, true)}>
              Try the missed ones again
            </Button>
          )}
        </div>
      </div>
    )
  }

  const question = round[index]
  const right = checked && question.kind !== 'write' && isCorrect(question, response)
  const unanswered = isUnanswered(question, response)

  function submit(event: FormEvent) {
    event.preventDefault()
    if (checked || unanswered) return
    if (question.kind !== 'write') record(isCorrect(question, response))
    setChecked(true)
  }

  function record(correct: boolean) {
    void recordAnswer(question, correct)
    const nowMissed = correct ? missed : [...missed, question]
    setMissed(nowMissed)
    setResumed(false)
    // The last question is asked again after closing, because its answer also finishes the activity.
    if (index + 1 < round.length) saveQuiz(id, { round, index: index + 1, missed: nowMissed, retry: isRetry })
    return nowMissed
  }

  function next(nowMissed = missed) {
    const following = index + 1
    if (following === round.length) {
      clearQuiz(id)
      if (!isRetry) onFinish(score(nowMissed))
    } else setResponse(initialResponse(round[following]))
    setIndex(following)
    setChecked(false)
  }

  return (
    <div>
      {resumed && <Resumed onRestart={() => start(questions, false)} />}
      <p className="mb-2 text-sm text-muted">
        Question {index + 1} of {round.length}
      </p>
      <Meter value={(index + (checked ? 1 : 0)) / round.length} label="Questions answered" />

      <form key={`${question.id}-${index}`} onSubmit={submit} className="animate-enter mt-8">
        <h2 ref={heading} tabIndex={-1} className="text-[0.9375rem] font-semibold text-muted outline-none">
          {instruction(question, showPassage)}
        </h2>
        <QuestionBody
          question={question}
          showPassage={showPassage}
          response={response}
          checked={checked}
          onChange={setResponse}
        />
        {!checked && (
          <Button type="submit" disabled={unanswered} className="mt-6 max-sm:w-full">
            {question.kind === 'write' ? 'Compare with a sample' : 'Check answer'}
          </Button>
        )}
      </form>

      <div aria-live="polite">
        {checked && question.kind === 'write' && <Sample question={question} />}
        {checked && question.kind !== 'write' && (
          <div className={`animate-enter mt-6 rounded-2xl p-5 ${right ? 'bg-sage-soft' : 'bg-coral-soft'}`}>
            <p className={`flex items-center gap-2 font-semibold ${right ? 'text-sage' : 'text-coral'}`}>
              {right ? <Check size={18} strokeWidth={2.5} aria-hidden /> : <Lightbulb size={18} strokeWidth={1.75} aria-hidden />}
              {right ? 'Yes, that’s right' : 'Not quite'}
            </p>
            {!right && question.kind !== 'match' && <p className="mt-2 font-semibold">{answerText(question)}</p>}
            <p className="mt-2">{question.explain}</p>
          </div>
        )}
      </div>
      {checked &&
        (question.kind === 'write' ? (
          <div className="mt-6 flex flex-wrap gap-3">
            <Button ref={nextButton} onClick={() => next(record(true))} className="max-sm:w-full">
              I’m happy with mine
            </Button>
            <Button variant="secondary" onClick={() => next(record(false))} className="max-sm:w-full">
              I’d like another try later
            </Button>
          </div>
        ) : (
          <Button ref={nextButton} onClick={() => next()} className="mt-6 max-sm:w-full">
            {index + 1 === round.length ? 'See how it went' : 'Next question'}
          </Button>
        ))}
    </div>
  )
}

function Sample({ question }: { question: WriteQuestion }) {
  return (
    <div className="animate-enter mt-6 rounded-2xl bg-butter-soft p-5">
      <p className="font-semibold text-butter">One good version</p>
      <p className="mt-1 font-reading text-lg">{question.sample}</p>
      <p className="mt-4 font-semibold">Now look at yours</p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {question.lookFor.map((point) => (
          <li key={point}>{point}</li>
        ))}
      </ul>
      <p className="mt-4">{question.explain}</p>
    </div>
  )
}

const tileClass = 'min-h-11 rounded-xl border-2 px-4 py-1.5 font-reading text-lg transition-colors duration-150'

/** Tiles stay where they are and switch on and off, so keyboard focus never jumps. */
function OrderBody({ question, placed, checked, onChange }: { question: OrderQuestion; placed: number[]; checked: boolean; onChange: (r: Response) => void }) {
  const [tiles] = useState(() => {
    const all = question.parts.map((_, i) => i)
    let mixed = shuffle(all)
    while (isCorrect(question, mixed)) mixed = shuffle(all)
    return mixed
  })
  return (
    <>
      <p aria-live="polite" className="mt-4 min-h-16 border-b-2 border-control pb-3 font-reading text-[1.375rem] leading-normal">
        {placed.length ? placed.map((i) => question.parts[i]).join(' ') : <span className="text-muted">Your sentence appears here</span>}
      </p>
      <div role="group" aria-label="Parts of the sentence" className="mt-5 flex flex-wrap gap-2.5">
        {tiles.map((i) => {
          const used = placed.includes(i)
          return (
            <button
              key={i}
              type="button"
              disabled={checked}
              aria-pressed={used}
              onClick={() => onChange(used ? placed.filter((p) => p !== i) : [...placed, i])}
              className={`${tileClass} ${used ? 'border-dashed border-line text-muted' : 'border-line bg-card hover:border-control'}`}
            >
              {question.parts[i]}
            </button>
          )
        })}
      </div>
      {!checked && <p className="mt-3 text-sm text-muted">Choose a part again to take it out.</p>}
    </>
  )
}

function MatchBody({ question, chosen, checked, onChange }: { question: MatchQuestion; chosen: number[]; checked: boolean; onChange: (r: Response) => void }) {
  const [options] = useState(() => shuffle(question.pairs.map((_, i) => i)))
  const id = useId()
  return (
    <>
      <p className="mt-3 font-reading text-[1.375rem] leading-normal">{question.prompt}</p>
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {question.pairs.map(([left, right], i) => {
          const given = question.pairs[chosen[i]]?.[1]
          return (
            <li key={left} className="grid items-center gap-x-5 gap-y-2 py-3 sm:grid-cols-2">
              <label htmlFor={checked ? undefined : `${id}-${i}`} className="font-reading text-lg font-medium">
                {left}
              </label>
              {checked ? (
                <p className="flex min-h-12 flex-wrap items-center gap-x-2">
                  {given === right ? (
                    <Check size={18} strokeWidth={2.5} role="img" aria-label="Right:" className="shrink-0 text-sage" />
                  ) : (
                    <span className="text-coral">
                      <span className="sr-only">You chose </span>
                      <s>{given}</s>
                    </span>
                  )}
                  <span className="font-semibold">{right}</span>
                </p>
              ) : (
                <select
                  id={`${id}-${i}`}
                  value={chosen[i]}
                  onChange={(e) => onChange(chosen.map((c, j) => (j === i ? Number(e.target.value) : c)))}
                  className={`${inputClass} w-full text-base`}
                >
                  <option value={-1} disabled>
                    Choose a partner
                  </option>
                  {options.map((o) => (
                    <option key={o} value={o}>
                      {question.pairs[o][1]}
                    </option>
                  ))}
                </select>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}

function QuestionBody({
  question,
  showPassage,
  response,
  checked,
  onChange,
}: {
  question: Question
  showPassage: boolean
  response: Response
  checked: boolean
  onChange: (response: Response) => void
}) {
  // Answers move around, but the parts of a sentence keep their order.
  const [places] = useState(() => {
    if (question.kind === 'spot') return question.parts.map((_, i) => i)
    return 'options' in question ? shuffle(question.options.map((_, i) => i)) : []
  })
  const text = {
    value: String(response ?? ''),
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
    readOnly: checked,
    autoComplete: 'off',
    autoCapitalize: 'off',
    spellCheck: false,
  }

  switch (question.kind) {
    case 'choice':
    case 'reading':
    case 'spot': {
      const options = question.kind === 'spot' ? question.parts : question.options
      const inline = question.kind === 'spot'
      return (
        <fieldset disabled={checked}>
          {'passage' in question && showPassage && (
            <blockquote className="mt-3 border-l-2 border-ribbon pl-4 font-reading text-[1.0625rem] leading-[1.75]">{question.passage}</blockquote>
          )}
          <legend className="sr-only">{question.kind === 'spot' ? question.parts.join(' ') : question.prompt}</legend>
          {question.kind !== 'spot' && (
            <p aria-hidden className="mt-3 font-reading text-[1.375rem] leading-normal">
              {question.prompt}
            </p>
          )}
          <div className={`mt-5 flex gap-2.5 ${inline ? 'flex-wrap' : 'flex-col'}`}>
            {places.map((i) => {
              const option = options[i]
              const state = !checked
                ? 'border-line bg-card hover:border-control has-checked:border-sage has-checked:bg-sage-soft'
                : i === question.answer
                  ? 'border-sage bg-sage-soft'
                  : i === response
                    ? 'border-coral bg-coral-soft'
                    : 'border-line bg-card text-muted'
              return (
                <label
                  key={option}
                  className={`flex min-h-13 items-center rounded-xl border-2 px-4 py-2.5 transition-colors duration-150 has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-sage ${inline ? 'font-reading text-lg' : ''} ${state}`}
                >
                  <input type="radio" name={question.id} className="sr-only" checked={response === i} onChange={() => onChange(i)} />
                  {option}
                  {checked && i === question.answer && (
                    <>
                      <Check size={18} strokeWidth={2.5} aria-hidden className="ml-auto shrink-0 pl-2 text-sage box-content" />
                      <span className="sr-only">
                        {question.kind === 'spot' ? ' (the part with the mistake)' : ' (correct answer)'}
                      </span>
                    </>
                  )}
                </label>
              )
            })}
          </div>
        </fieldset>
      )
    }
    case 'gap': {
      const [before, after] = question.prompt.split('___')
      return (
        <p className="mt-3 font-reading text-[1.375rem] leading-[2.250]">
          {before}
          <input {...text} aria-label={`Missing word in: ${before} blank ${after}`} className={`${inputClass} mx-1 w-44 font-reading`} />
          {after}
        </p>
      )
    }
    case 'correct':
      return (
        <>
          <p className="mt-3 font-reading text-[1.375rem] leading-normal">{question.sentence}</p>
          <textarea
            {...text}
            rows={2}
            aria-label="Your corrected sentence"
            className={`${inputClass} mt-5 w-full resize-none py-3 font-reading`}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' || e.nativeEvent.isComposing) return
              e.preventDefault()
              e.currentTarget.form?.requestSubmit()
            }}
          />
        </>
      )
    case 'order':
      return <OrderBody question={question} placed={response as number[]} checked={checked} onChange={onChange} />
    case 'match':
      return <MatchBody question={question} chosen={response as number[]} checked={checked} onChange={onChange} />
    case 'write':
      return (
        <>
          <p className="mt-3 font-reading text-[1.375rem] leading-normal">{question.prompt}</p>
          {question.source && <p className="mt-4 border-l-2 border-ribbon pl-4 font-reading text-lg">{question.source}</p>}
          <textarea
            {...text}
            autoCapitalize="sentences"
            rows={3}
            aria-label="Your version"
            placeholder="Your version"
            className={`${inputClass} mt-5 w-full resize-none py-3 font-reading field-sizing-content`}
          />
        </>
      )
    case 'recall':
      return (
        <>
          <p className="mt-3 font-reading text-[1.375rem] leading-normal">{question.prompt}</p>
          <p className="mt-3 text-muted">{question.example}</p>
          <input {...text} aria-label="The word" placeholder="Type the word" className={`${inputClass} mt-5 w-full sm:w-72`} />
        </>
      )
  }
}
