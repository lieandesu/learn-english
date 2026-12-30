import { choice, correct, gap, match, order, spot, write } from '../build'
import type { GrammarLesson } from '../types'

export const advanced: GrammarLesson[] = [
  {
    id: 'precision',
    title: 'Saying exactly what you mean',
    short: 'Precision',
    level: 'C1',
    minutes: 11,
    group: 'Style and tone',
    summary: 'The strength of a claim, and the right word for it',
    styleNotes: true,
    intro:
      'At this level, you rarely make mistakes that stop people understanding you. The new challenge is saying neither more nor less than you mean. “Coffee causes insomnia” and “Coffee can disturb sleep” are both good English. They are not the same claim.',
    rules: [
      {
        title: 'Match the strength of the words to the strength of the evidence',
        body: '*Proves* is very strong. *Shows* is strong. *Suggests* is careful. Choose the one you could defend.',
        pattern: 'may · tends to · is likely to · will',
      },
      {
        title: 'Say how many, how often and for whom',
        body: 'Words such as *people*, *always* and *everyone* invite an argument. *Many of the people we asked* does not.',
        pattern: 'some, many, most, nearly all · occasionally, often, usually',
      },
      {
        title: 'Replace the vague word with the thing itself',
        body: 'When you write *thing*, *nice*, *a lot* or *issue*, stop and ask: which one, how, how much?',
        pattern: 'There were some issues. → Two deliveries arrived late.',
      },
    ],
    table: {
      caption: 'Verbs that report evidence, from careful to strong',
      head: ['Verb', 'It tells the reader'],
      rows: [
        ['hints at', 'There is a small sign, no more'],
        ['suggests', 'The evidence points this way'],
        ['shows', 'The evidence is clear'],
        ['proves', 'No reasonable doubt is left'],
      ],
    },
    note: 'Careful does not mean weak. One hedge is honest: “This *may* help.” Three hedges hide the idea: “It could perhaps be suggested that this might help.”',
    examples: [
      { text: 'The results *suggest* that shorter meetings work better *for small teams*.', why: 'A careful verb and a clear limit' },
      { text: 'She is *thrifty*. He is *mean*.', why: 'Both spend little. Only one is praise' },
      { text: 'We *expect* the work to finish in June, but we *cannot promise* it.', why: 'Expectation and promise kept apart' },
      { text: 'The room was *silent*, not *quiet*.', why: 'Silent means no sound at all' },
    ],
    mistakes: [
      { wrong: 'Everyone knows that social media is bad.', right: 'Several studies link heavy social media use with poor sleep.', why: 'The first can be answered with “I don’t”. The second gives the reader something to check.' },
      { wrong: 'The film was very unique and nice.', right: 'I had never seen a film told entirely through phone calls.', why: 'Show what made it different. Some readers also object to *very unique*, because unique can mean the only one.' },
      { wrong: 'It might possibly perhaps rain.', right: 'It might rain.', why: 'One hedge is enough.' },
    ],
    realWorld: {
      title: 'Reading a headline with care',
      text: 'Headline: Chocolate *makes you* smarter!\nThe study: Adults who *reported* eating chocolate weekly *scored slightly higher* on *some* memory tests.',
      notice: 'The study reports a link, not a cause. Perhaps people with better memories simply report their snacks more accurately. Careful language protects you as a reader, too.',
    },
    check: [
      choice('Which is the most cautious claim?', ['This drug cures headaches.', 'This drug always works.', 'This drug may ease some headaches.'], 2, 'May and some both limit the claim, and ease promises less than cure.'),
      choice('Which sentence gives the reader the most information?', ['The hotel had some issues.', 'The hotel was not very good.', 'The hotel had no hot water for two days.'], 2, '“Two days without hot water” is a fact, and the reader can judge it. The others only give a feeling.'),
    ],
    takeaways: ['Choose a verb you could defend: suggest, show or prove', 'State the limits: how many, how often, for whom', 'One honest hedge, then stop'],
    questions: [
      choice('A survey asked 40 students at one school. Which conclusion is fair?', ['Most of the students we asked slept less than eight hours.', 'Teenagers sleep badly.', 'The survey proves that schools start too early.'], 0, 'It stays within the evidence: these students, this measure. The others leap from 40 people to everyone, or from a fact to a cause.'),
      spot('In our survey of 30 students, | 22 said that they felt tired, | which suggests | that every student in the country sleeps badly.', 3, 'that many students at this school may need more sleep', 'The verb suggests is suitably careful, but every student in the country goes far beyond 30 people.', 'One part claims more than the evidence allows. Which one?'),
      match('Match each neutral word to a more critical one', [['thrifty', 'mean'], ['confident', 'arrogant'], ['curious', 'nosy'], ['determined', 'stubborn']], 'Each pair describes similar behaviour, but the second word adds disapproval. Choosing between them is choosing an opinion.'),
      gap('The data are limited, but they ___ that prices will rise.', ['suggest', 'indicate', 'imply', 'hint'], 'The data are limited, so a careful verb fits: suggest or indicate. Prove would claim too much.'),
      choice('“He claims that he was at home.” What does claims tell you about the writer?', ['The writer is certain that he was at home', 'The writer is keeping a distance, or has doubts', 'The writer was there too'], 1, 'Claim signals that the statement has not been proved. “He says” is more neutral.'),
      write('Rewrite this so that it is precise and fair. Invent the details you need.', 'Of the 60 customers who wrote to us in March, about a third said that delivery was slow.', ['You said how many, or who', 'You replaced loves, hates or terrible with something that can be checked', 'You did not claim more than you know'], 'Numbers and a time limit turn a complaint into information that somebody can act on.', 'Everybody hates our delivery service. It’s terrible.'),
    ],
  },
  {
    id: 'emphasis',
    title: 'Moving the spotlight',
    short: 'Emphasis',
    level: 'C1',
    minutes: 11,
    group: 'Building sentences',
    summary: 'What I need is…, Never have I…, It was Ana who…',
    intro:
      'In speech, you stress a word with your voice. In writing, you move it. English has a few structures that turn a spotlight on one part of a sentence. They are powerful, so use them the way a cook uses chilli.',
    rules: [
      {
        title: 'It was… who, It was… that',
        body: 'Pick out one element, often to correct a belief.',
        pattern: 'It was Ana who found the key. (not Tom)',
      },
      {
        title: 'What… is…',
        body: 'Make the listener wait for the important part.',
        pattern: 'What I need is a holiday.',
      },
      {
        title: 'Negative openings turn the verb round',
        body: 'After *never*, *rarely*, *not only*, *only then* and *no sooner* at the start, use question order.',
        pattern: 'Never have I seen… · Not only did she… · Rarely do we…',
      },
    ],
    table: {
      caption: 'One fact, four spotlights',
      head: ['Sentence', 'What it stresses'],
      rows: [
        ['Leo broke the window on Friday.', 'Nothing in particular'],
        ['It was Leo who broke the window on Friday.', 'Leo, not somebody else'],
        ['It was on Friday that Leo broke the window.', 'Friday, not another day'],
        ['What Leo broke was the window.', 'The window, not the door'],
      ],
    },
    note: 'Negative openings are formal or dramatic. In conversation, “I’ve never seen anything like it” is more natural. *What I mean is* and *What I like is*, on the other hand, are common in everyday speech.',
    examples: [
      { text: '*It was the silence that* worried her.', why: 'Not the noise' },
      { text: '*What surprised me was* how kind they were.', why: 'The surprise arrives at the end' },
      { text: '*Not only did he* apologise, but he also paid for the damage.', why: 'Question order after not only' },
      { text: '*Only later did I* understand what she meant.', why: 'Only later opens, so did comes before I' },
    ],
    mistakes: [
      { wrong: 'Never I have been so cold.', right: 'Never have I been so cold.', why: 'A negative opening needs question order.' },
      { wrong: 'What I need it is time.', right: 'What I need is time.', why: '*What I need* is already the subject.' },
      { wrong: 'Not only she sings, but also she writes the songs.', right: 'Not only does she sing, but she also writes the songs.', why: 'Add *does* to make question order, as you would in “Does she sing?”' },
    ],
    realWorld: {
      title: 'Closing a short speech',
      text: 'People often ask what kept us going. *It wasn’t the money*, because there wasn’t any. *What kept us going was* a phone that rang every morning, and a voice that said, “Are you open yet?” *Only then did we* realise that we could not stop.',
      notice: 'Three spotlights in a few lines, each on something different. In an ordinary email this would be too much. At the end of a speech, it works.',
    },
    check: [
      choice('“It was in Lima that they met.” What is the speaker stressing?', ['who met', 'that they met', 'where they met'], 2, 'The structure picks out in Lima, perhaps because somebody thought it was another city.'),
      choice('Rarely ___ such a clear explanation.', ['do I hear', 'I hear', 'I do hear'], 0, 'Rarely is a negative opening, so use question order: do I hear.'),
    ],
    takeaways: ['It was X who or that picks out one part', 'What… is… makes the reader wait for the point', 'After a negative opening, use question order'],
    questions: [
      order('What | I | need | is | a good night’s sleep', 'What I need acts as the subject. The important part comes last.', ['A good night’s sleep is what I need']),
      gap('Not only ___ she speak four languages, but she also teaches two of them.', ['does', 'can', 'could'], 'After not only, use question order. The verb speak needs does, or can.'),
      spot('Never | I have seen | such a quiet | crowd.', 1, 'have I seen', 'Never opens the sentence, so the helping verb comes before the subject: have I seen.'),
      correct('Only then I understood the problem.', ['Only then did I understand the problem.', 'I understood the problem only then.', 'I only understood the problem then.'], 'Only then at the start needs question order, so add did and use the basic form: did I understand.'),
      choice('A friend thinks that you baked the cake, but your sister did. Which reply corrects the mistake most directly?', ['My sister baked a cake.', 'It was my sister who baked it.', 'What my sister did was a cake.'], 1, 'It was… who points straight at the part that was wrong: the person.'),
      write('Rewrite this sentence in a way that stresses the kindness of the staff.', 'What I remember most is how kind the staff were.', ['The kindness is in a strong position, usually at the end', 'You used what… is, it was… that, or another clear structure', 'It still sounds natural when you read it aloud'], 'What I remember most makes the reader wait, so the kindness arrives with more weight.', 'The staff were very kind and I remember it.'),
    ],
  },
  {
    id: 'register',
    title: 'Choosing the right tone',
    short: 'Tone',
    level: 'C1',
    minutes: 11,
    group: 'Style and tone',
    summary: 'The same message for a friend, a manager and a stranger',
    styleNotes: true,
    intro:
      'You already change your clothes for different occasions. Language works the same way. Nobody is “more correct” in a suit. The skill is reading the situation and choosing the level that puts the other person at ease.',
    rules: [
      {
        title: 'Three questions before you write',
        body: 'How well do I know this person? How serious is the subject? What do I want them to do or feel?',
        pattern: 'distance · weight · purpose',
      },
      {
        title: 'What makes English more formal',
        body: 'Fewer contractions, full sentences, single verbs instead of phrasal verbs, and less direct requests.',
        pattern: 'find out → establish · get → receive · Can you…? → I would be grateful if you could…',
      },
      {
        title: 'Keep the level steady',
        body: 'One word from the wrong level stands out like trainers at a wedding. Read your message once only for tone.',
        pattern: 'Dear Dr Khan … Cheers! (a mixed signal)',
      },
    ],
    table: {
      caption: 'One request at three levels',
      head: ['Situation', 'Request'],
      rows: [
        ['A close friend', 'Send me that photo?'],
        ['A colleague', 'Could you send me the photo when you get a minute?'],
        ['Someone you have never met', 'I would be grateful if you could send me a copy of the photograph.'],
      ],
    },
    note: 'Formal does not mean long or old-fashioned. “Please find enclosed herewith the aforementioned document” is not polite, only heavy. “I have attached the report” is formal enough for almost anyone.',
    variety: 'American business writing often moves to first names quickly. British writing may seem less direct: “That’s not bad” can be real praise, and “I’m not sure about that” can be a clear no. These are habits, not rules, and people vary.',
    examples: [
      { text: 'We *regret* to inform you that the event has been *postponed*.', why: 'Formal, distant, serious' },
      { text: 'Sorry, we’ve had to *move* the party to June.', why: 'The same news for friends' },
      { text: 'I *wonder whether* you’ve had a chance to look at this.', why: 'A gentle reminder' },
      { text: 'As I *mentioned*, the deadline is Friday.', why: 'Neutral. “As I already told you” sounds annoyed' },
    ],
    mistakes: [
      { wrong: 'Hey Professor, I need my grade asap.', right: 'Dear Professor Osei, Could you tell me when the grades will be available?', why: '“I need” and “asap” sound like orders. A question respects the reader’s time.' },
      { wrong: 'I request your presence at my birthday.', right: 'I’d love you to come to my birthday.', why: 'Too formal for friends. It can even sound like a joke.' },
      { wrong: 'You didn’t attach the file.', right: 'I couldn’t find the attachment. Could you send it again?', why: 'The first blames the reader. The second solves the problem.' },
    ],
    realWorld: {
      title: 'A complaint that gets an answer',
      text: 'I *am writing about* an order I placed on 3 May. The table arrived with a broken leg. I *would like* a replacement, or a refund if that is not possible. I *have attached* two photographs. *Thank you for your help.*',
      notice: 'There is no anger and no apology. The facts are in order, the request is clear, and the tone is firm but civil. That is usually more effective than strong adjectives.',
    },
    check: [
      choice('Which ending suits an email to a company you have never contacted?', ['Cheers,', 'See ya,', 'Kind regards,'], 2, 'Kind regards is polite and neutral. Cheers is friendly and mostly British or Australian.'),
      choice('Which one is the gentlest reminder?', ['You still haven’t replied.', 'Reply to me today.', 'I wonder whether you’ve had time to look at my email.'], 2, 'I wonder whether leaves the reader room. “You still haven’t replied” sounds like blame, and “Reply to me today” is an order.'),
    ],
    takeaways: ['Think about distance, weight and purpose before you write', 'Clear and polite is formal enough for almost everything', 'Read once for tone: does one word come from another level?'],
    questions: [
      match('Match each everyday phrase to a more formal verb', [['ask for', 'request'], ['put off', 'postpone'], ['get in touch with', 'contact'], ['look into', 'investigate']], 'Phrasal verbs are perfectly good English. Their single-word partners simply sound more formal.'),
      spot('I am writing | to enquire about | the vacancy | because it looks super cool.', 3, 'because it matches my experience', 'Super cool belongs in a chat with friends. The rest of the sentence is formal.', 'This is a job application. Which part has the wrong tone?'),
      gap('I would be ___ if you could reply by Friday.', ['grateful'], 'I would be grateful if you could… is a standard polite request in formal writing.'),
      choice('Your manager writes, “Any thoughts on the draft?” Which reply fits best?', ['Looks good. One question about page two: is the total right?', 'I hereby submit my observations.', 'lol its fine'], 0, 'It matches the manager’s short, friendly tone and still says something useful. Matching the other person is often the best guide.'),
      choice('What makes “As I have already told you, the office closes at five” sound unfriendly?', ['It uses the present perfect', 'It suggests that the reader did not listen', 'It is too short'], 1, 'The information is fine, but the opening points at the reader’s mistake. “The office closes at five” is enough.'),
      write('Rewrite this message to a colleague you do not know well.', 'Hi Marta, Could you send me the sales figures when you have a moment? I’d like to include them in Thursday’s report. Thank you!', ['It asks and does not order', 'It gives a short reason', 'The tone is the same from start to finish'], 'The sample is polite without being heavy. The reason and the day help Marta decide when to do it.', 'Need the sales figures. Send them now.'),
    ],
  },
  {
    id: 'rhetoric',
    title: 'Making words memorable',
    short: 'Rhetoric',
    level: 'C1',
    minutes: 11,
    group: 'Style and tone',
    summary: 'Threes, contrasts and questions, used honestly',
    styleNotes: true,
    intro:
      'Some sentences stay with you for years. That is rarely an accident. Speakers and writers have used the same few patterns for more than two thousand years, because they suit the way we listen. Learn them for two reasons: to use them well, and to notice when somebody is using them on you.',
    rules: [
      {
        title: 'Three is a satisfying number',
        body: 'Two examples feel like a pair and four feel like a list. Three feels complete. Keep the grammar of each part the same.',
        pattern: 'She came early, stayed late and never complained.',
      },
      {
        title: 'Set opposites side by side',
        body: 'Contrast makes both sides clearer, especially when the two halves have the same shape.',
        pattern: 'Easy to say, hard to do.',
      },
      {
        title: 'Repeat on purpose, or ask a question',
        body: 'Repeating an opening builds energy. A question that you do not expect to be answered invites the reader to agree. Use each of them once, not five times.',
        pattern: 'We waited. We hoped. We heard nothing.',
      },
    ],
    table: {
      caption: 'Patterns with names',
      head: ['Name', 'What it does', 'Example'],
      rows: [
        ['Rule of three', 'Feels complete', 'Stop, look and listen.'],
        ['Antithesis', 'Balances opposites', 'Cheap to buy, costly to own.'],
        ['Anaphora', 'Repeats an opening', 'Every road, every bridge, every school.'],
        ['Rhetorical question', 'Invites agreement', 'Who would not want that?'],
        ['Metaphor', 'Makes an idea visible', 'The city is a machine for meeting people.'],
      ],
    },
    note: 'A good pattern can make a weak idea sound true. When a line impresses you, say it again in plain words. If nothing is left, there was no argument there.',
    examples: [
      { text: '“It was the *best* of times, it was the *worst* of times…”', why: 'Charles Dickens, A Tale of Two Cities, 1859: contrast and repetition' },
      { text: '“*Ask not* what *your country can do for you* — *ask* what *you can do for your country*.”', why: 'From John F. Kennedy’s inaugural address, 1961: the same words, turned round' },
      { text: 'You can close a library in a day. *You cannot open one in a year.*', why: 'A contrast that carries a real argument' },
      { text: 'A deadline is a *fence*, not a *wall*.', why: 'A short metaphor that explains an attitude' },
    ],
    mistakes: [
      { wrong: 'He likes reading, to swim and football.', right: 'He likes reading, swimming and playing football.', why: 'The three parts should have the same shape. This is called parallel structure.' },
      { wrong: 'Is it time? Is it right? Is it now? Is it us?', right: 'If not now, when?', why: 'One good question is stronger than four.' },
      { wrong: 'We must climb the mountain of change before the ship sails.', right: 'We must change before it is too late.', why: 'Two pictures at once confuse the reader. Choose one, or none.' },
    ],
    realWorld: {
      title: 'A neighbour speaks at a town meeting',
      text: 'This crossing is used by *children going to school, parents going to work and pensioners going nowhere in a hurry*. We are told that a traffic light is expensive. *It is. So is an ambulance.*',
      notice: 'There is a list of three, a joke, an admission and a contrast. The speaker accepts the other side’s fact, and that makes the last line stronger.',
    },
    check: [
      choice('Which one has parallel structure?', ['to cook, cleaning and the garden', 'cook, cleaning and to garden', 'cooking, cleaning and gardening'], 2, 'All three parts have the same form. The reader can relax into the pattern.'),
      choice('What should you do when a clever line persuades you?', ['Put it in plain words and see what is left', 'Accept it, because it sounds right', 'Reject it, because it is clever'], 0, 'Style is not evidence for or against an idea. The plain version shows whether there is an argument.'),
    ],
    takeaways: ['Give parallel ideas the same grammatical shape', 'One strong pattern is better than three', 'Test every fine phrase, including your own, in plain words'],
    questions: [
      match('Match each line to its pattern', [['Small price, big difference.', 'antithesis'], ['We came, we cooked, we cleaned.', 'rule of three'], ['Who doesn’t like a warm bed?', 'rhetorical question'], ['Her voice was velvet.', 'metaphor']], 'We came, we cooked, we cleaned also repeats its opening, so it has anaphora too. Patterns often work together.'),
      correct('She enjoys painting, to run and cooking.', ['She enjoys painting, running and cooking.', 'She enjoys painting, running, and cooking.'], 'Keep the same form in all three parts: painting, running and cooking.'),
      choice('“Do we want our children to be safe, or do we want to save money?” What is the weakness?', ['It has no verb', 'It pretends that there are only two choices', 'It is not a question'], 1, 'Perhaps there is a safe plan that also costs less. A balanced sentence can hide a false choice.'),
      gap('The plan is easy to describe and hard ___ follow.', ['to'], 'Easy to describe, hard to follow: both halves need the same shape.'),
      choice('Which ending is strongest for a short talk about reading?', ['In conclusion, reading has many benefits in various ways.', 'So that is all. Any questions?', 'Open a book tonight. Close it only when you must.'], 2, 'It gives the audience something to do, and open and close balance each other. “In conclusion, reading has many benefits” could end a talk on any subject.'),
      write('Write one or two sentences that persuade people to walk more. Use one pattern from this lesson.', 'The car gets you there faster. Walking lets you arrive.', ['You used one pattern, not several', 'Parallel parts have the same shape', 'There is a real idea behind the style'], 'The contrast between getting there and arriving carries the argument: walking changes how you feel, not only where you are.'),
    ],
  },
  {
    id: 'academic-english',
    title: 'Academic and formal writing',
    short: 'Academic English',
    level: 'C1',
    minutes: 12,
    group: 'Varieties of English',
    summary: 'Claims, evidence and a fair tone',
    styleNotes: true,
    intro:
      'Academic English has a reputation for being difficult. At its best it is the opposite: careful writing that lets a stranger check your thinking. The aim is not to sound clever. The aim is to be clear, fair and precise.',
    rules: [
      {
        title: 'Make a claim, give evidence, explain the link',
        body: 'Do not leave the reader to work out why your evidence matters.',
        pattern: 'Claim. Evidence (source). This matters because…',
      },
      {
        title: 'Report other people’s ideas fairly',
        body: 'Choose the verb with care: *states* and *finds* are neutral, *argues* shows a position, and *claims* can suggest doubt.',
        pattern: 'According to Lee (2021), … · Lee argues that …',
      },
      {
        title: 'Keep a measured tone',
        body: 'Avoid contractions, slang, exclamation marks and emotional words. Admit limits and answer the other side.',
        pattern: 'It is true that … . However, …',
      },
    ],
    table: {
      caption: 'From everyday to academic',
      head: ['Everyday', 'Academic'],
      rows: [
        ['a lot of', 'many, much, considerable'],
        ['get bigger', 'increase, grow'],
        ['It’s about…', 'It concerns…'],
        ['so', 'therefore, as a result'],
        ['I think', 'This essay argues that…'],
        ['bad', 'harmful, inaccurate, inadequate'],
      ],
    },
    note: '“Never use *I*” is a convention in some subjects, not a rule of English. Many journals accept “I argue” or “we tested”. The passive is useful too, but only when the person does not matter. Follow the guide for your course or publication.',
    examples: [
      { text: 'The survey *found* that most residents supported the change.', why: 'A neutral reporting verb' },
      { text: '*This suggests* that cost was not the main obstacle.', why: 'The link between evidence and claim' },
      { text: '*Critics argue* that the sample was too small. *This is a fair concern; however*, later studies reached similar results.', why: 'The other side, answered with respect' },
      { text: '*A sharp rise in rents* forced many families to move.', why: 'A noun phrase packs a whole event into the subject' },
    ],
    mistakes: [
      { wrong: 'Pollution is a really huge problem and it’s getting worse!', right: 'Air pollution has increased in most of the cities studied.', why: 'The second gives a measurable claim with no contraction, no exclamation mark and no *really*.' },
      { wrong: 'In my humble opinion, I personally believe that schools should…', right: 'Schools should…', why: 'It is your essay, so we know that it is your view. State it and support it.' },
      { wrong: 'The utilisation of bicycles facilitates the enhancement of health.', right: 'Cycling improves health.', why: 'Long words do not make an idea academic. Precision does.' },
    ],
    realWorld: {
      title: 'A paragraph from a student essay',
      text: '*School libraries deserve stable funding.* In a recent survey of our own school, two thirds of pupils said that they borrowed books only from the library. *This suggests that* cutting its budget would remove their main source of reading. *It could be argued that* e-books solve the problem. *However*, a third of the same pupils do not own a device.',
      notice: 'Claim, evidence, meaning, opposing view, reply. The topic is modest, but the structure is the same one that a professor uses.',
    },
    check: [
      choice('Which sentence is the most suitable for an academic essay?', ['Loads of kids can’t read properly.', 'It’s shocking how kids can’t read!', 'Many children leave primary school with weak reading skills.'], 2, 'It is specific and calm. The others are informal or emotional.'),
      choice('What does “This suggests that…” do after a piece of evidence?', ['It explains what the evidence means', 'It repeats the evidence', 'It introduces a new topic'], 0, 'It connects the fact to your claim, so the reader does not have to guess.'),
    ],
    takeaways: ['Claim, evidence, meaning', 'Report others fairly and answer the strongest objection', 'Choose precise words, not long ones'],
    questions: [
      gap('According ___ a 2019 report, bus use has fallen.', ['to'], 'The phrase is according to, followed by the source.'),
      match('What does each reporting verb tell the reader?', [['finds', 'reports a result'], ['argues', 'defends a position'], ['admits', 'accepts something inconvenient'], ['assumes', 'takes for granted, without proof']], 'Changing the verb changes your attitude to the source, so choose it as carefully as the facts.'),
      spot('The results indicate | that the method is reliable, | but the sample was, like, tiny, | so further research is needed.', 2, 'but the sample was small', 'Like and tiny are conversational. Small, or a number, keeps the tone steady.', 'Which part does not suit academic writing?'),
      order('The results | suggest | that | sleep | improves | memory', 'A careful reporting verb, then that, then the claim in normal word order.'),
      correct('This evidences show a clear trend.', ['This evidence shows a clear trend.', 'The evidence shows a clear trend.', 'These pieces of evidence show a clear trend.'], 'Evidence is uncountable, so it has no plural and takes a singular verb.'),
      write('Write two sentences: one clear claim about your town, and one sentence that supports it.', 'The town centre has become safer for cyclists. Since the new lanes opened in 2023, the council has recorded fewer accidents there each year.', ['The claim could be checked or debated', 'The second sentence gives evidence, not another opinion', 'There are no contractions or emotional words'], 'The claim is modest, and the evidence has a date and a source. Together they give the reader a reason to believe it.'),
    ],
  },
]
