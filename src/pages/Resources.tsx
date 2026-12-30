import { ArrowUpRight } from 'lucide-react'
import { PageHeader, Section } from '../components/ui'

const groups = [
  {
    title: 'Watch and listen',
    sites: [
      { name: 'BBC Learning English', url: 'https://www.bbc.co.uk/learningenglish', tip: 'Choose a short video. Watch it once for the idea, then again and repeat one sentence aloud.' },
      { name: 'TED-Ed', url: 'https://ed.ted.com/lessons', tip: 'Pick an animated lesson on something you already like. Turn on English subtitles the second time.' },
      { name: 'ELLLO', url: 'https://elllo.org/', tip: 'Listen to speakers from different countries. Answer first, and read the script afterwards.' },
    ],
  },
  {
    title: 'Read',
    sites: [
      { name: 'News in Levels', url: 'https://www.newsinlevels.com/', tip: 'Read the same story at level 1, then 2, then 3, and notice how the sentences grow.' },
      { name: 'Simple English Wikipedia', url: 'https://simple.wikipedia.org/wiki/Main_Page', tip: 'Look up a subject you know well. What you know will help you guess the new words.' },
      { name: 'Standard Ebooks', url: 'https://standardebooks.org/ebooks', tip: 'Free classic books for the intermediate and advanced stages. Start with short stories.' },
    ],
  },
  {
    title: 'Study and look up',
    sites: [
      { name: 'Cambridge Dictionary', url: 'https://dictionary.cambridge.org/', tip: 'Check a new word’s example sentences and its partners, not only its meaning.' },
      { name: 'Cambridge grammar', url: 'https://dictionary.cambridge.org/grammar/british-grammar/', tip: 'Use it when a lesson leaves you with a question. Look for the examples first.' },
      { name: 'YouGlish', url: 'https://youglish.com/', tip: 'Type a word and hear many people say it in real videos. Copy the one you like.' },
    ],
  },
]

export function Resources() {
  return (
    <>
      <PageHeader title="Resources" lead="Good places to watch, read and study outside this app. They need the internet and open in a new tab" />
      {groups.map(({ title, sites }, i) => (
        <Section key={title} title={title} className={i ? 'mt-10' : ''}>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-card">
            {sites.map(({ name, url, tip }) => (
              <li key={url}>
                <a
                  href={url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-4 px-4 py-4 transition-colors duration-150 hover:bg-paper-deep focus-visible:outline-offset-[-3px] sm:px-5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-heading text-[1.0625rem] font-semibold">
                      {name}
                      <span className="sr-only"> (opens in a new tab)</span>
                    </span>
                    <span className="block text-[0.9375rem] text-muted">{tip}</span>
                  </span>
                  <ArrowUpRight size={18} strokeWidth={1.75} aria-hidden className="shrink-0 text-muted" />
                </a>
              </li>
            ))}
          </ul>
        </Section>
      ))}
    </>
  )
}
