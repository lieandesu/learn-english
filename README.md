<img src="public/icon.svg" width="64" height="64" alt="">

# Learn English

A personal place to learn grammar, vocabulary, reading and writing, along a path of four stages. It runs in the browser, works offline once loaded, and saves progress on the device. There is no account or AI service. Your devices can share progress through a private GitHub repository of yours.

**Open it:** https://lieandesu.github.io/learn-english/

## Use it on a phone

1. Open the address above in the phone’s browser.
2. On an iPhone, choose Share, then Add to Home Screen, and use it from there. The Home Screen app keeps its own data, so do step 3 inside it.
3. Open Settings, find “Use it on all your devices” and follow the steps. Do the same on the laptop.

## How syncing works

Each device writes its own file to `english-progress`, a private repository in your GitHub account, and reads the files of the others. Answers are never overwritten. When the same piece of writing or word was changed on two devices, the newest wins, and the older writing can still be found in that repository’s history. Settings stay on each device.

The access key stays on the device and can open only that repository. If you lose a device, delete its key on GitHub under Settings, Developer settings, Personal access tokens.

## Run it on the laptop

```sh
npm install
npm run dev      # start the app
npm test         # logic and content checks
npm run build    # production build in dist/
```

Pushing to `main` tests the app and publishes it to GitHub Pages. It is built for the folder `/learn-english/`, set as `base` in `vite.config.ts`. The build copies `index.html` to `404.html`, so that links such as `/grammar/articles` open there.

## Where things are

| Folder | What it holds |
| --- | --- |
| `src/content` | All lessons, words, texts and writing tasks, separate from the code |
| `src/lib` | Storage (`db.ts`, `store.tsx`), syncing (`sync.ts`) and learning rules (`learning.ts`: answer checking, review schedule, streak, suggestions) |
| `src/components` | Shared pieces: buttons, cards, meters, quiz, shelf, layouts |
| `src/pages` | One file per screen |

## The curriculum

| Stage | Level | Grammar | Word choices | Texts | Writing |
| --- | --- | --- | --- | --- | --- |
| Foundation | A2 | 10 | 3 | 3 | 2 |
| Developing | B1 | 9 | 2 | 4 | 9 |
| Intermediate | B2 | 10 | 3 | 5 | 7 |
| Advanced | C1 | 5 | 2 | 3 | 2 |

Each stage ends with a checkpoint: 12 questions spread over its topics, passed at 80%. It steers the suggestions and locks nothing.

- **Notes** (`src/content/notes.ts`) explain every lesson and word choice in full, by topic and without a quiz.
- **A grammar lesson** has the idea, real use, common mistakes, a quick check, practice and takeaways.
- **A text** has an introduction, marked words, questions about detail, vocabulary and inference, open questions and an optional piece of writing. Excerpts and factual texts name their sources.
- **A writing task** starts with a before-and-after example and the reason the second is better.

### Adding to it

Add an entry in `src/content` and run `npm test`. The tests catch broken word links, unanswerable questions, duplicate ids, missing lesson parts and answers that sit in the same place too often. Add new questions at the end of a list, because saved answers refer to their position.

## How it adapts

The rules are in `src/lib/learning.ts` and use only your own saved answers.

- **Topics** are judged on their last ten answers. Below 70% they need practice and return the next day, otherwise after 3 days. Mastered means at least 8 answers over two or more days with 85% right, and those return after 21 days. Finishing a lesson does not count as mastery.
- **Words** return after 1, 3, 7, 14 and 30 days, and sooner when forgotten.
- **Reading** moves up a level after two texts with an average of 75%.
- **Practice** uses what has been studied, and adds new questions only when there is not enough.
- **Review today**, on Home, brings back questions from earlier days, up to 20 at a time. A right answer waits 3 days, then 7, 14 and 30. A missed one returns the next day.
- **Quizzes** change the order of questions and answers every time, so an explanation must never say “the first one”.
- **Your place** in a lesson or a half-finished quiz is kept on the device (`places.ts`).
- **The study timer** runs on lesson, notes, text, writing and quiz pages while the tab is showing. It adds up over the day, starts again the next day and stays on the device. Home shows the total.
- **Open writing** is judged by the learner and never counts in a score.

## Design system

The world is a reading journal in a small home library. Tokens live in `src/index.css`; components use only those.

- **Colour has a job.** Sage is grammar and primary actions, lavender is vocabulary, coral is reading, butter is writing and helpful notes, stone is mixed practice.
- **The shelf.** Every activity is a book, one shelf for each stage. Finishing it fills in the cover.
- **The ribbon.** A coral bookmark marks anything started and not finished. It is used for nothing else.
- **Type.** Nunito Sans for headings, Inter for the interface, Lora for English to be read or written.
- **Two layouts.** `AppLayout` is for choosing what to do. `FocusPage` hides the navigation while you do it.
- **Motion** is one short fade, the card flip and the tick. All of it stops when the device asks for reduced motion.
