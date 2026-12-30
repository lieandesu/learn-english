/** What the Notes pages add to a lesson: a fuller explanation and more examples. *asterisks* mark the words to notice. */
export interface Note {
  text: string[]
  more: [example: string, why: string][]
}

/** By the id of the grammar lesson or word choice. */
export const notes: Record<string, Note> = {
  'parts-of-speech': {
    text: [
      'To find a word’s job, look at its neighbours. A word after *the*, *a* or *my* is usually a noun, or an adjective on its way to one: the *garden*, the *old garden*. A word after *I*, *she* or *they* is usually a verb. A word between a subject and its verb, such as *often* or *never*, is usually an adverb.',
      'Endings give you a second clue. Words in *-tion*, *-ness*, *-ment* and *-ity* are nearly always nouns. Words in *-ful*, *-less*, *-ous* and *-able* are nearly always adjectives. This helps with new words too: you may not know *restless*, but you can already tell that it describes something.',
    ],
    more: [
      ['Her *kindness* surprised me.', 'The ending -ness turns the adjective kind into a noun'],
      ['She was *kind* to me.', 'After be, an adjective describes the subject'],
      ['He arrived *late* and left *early*.', 'Two adverbs without -ly: they tell us when'],
      ['We need a *careful* plan, so let’s plan *carefully*.', 'The adjective goes with the noun plan, the adverb with the verb plan'],
      ['The coffee tastes *bitter*.', 'Bitter describes the coffee, so it is an adjective'],
      ['I called, *but* nobody answered.', 'But is a conjunction. It joins two complete ideas'],
    ],
  },
  'sentence-basics': {
    text: [
      'An English listener works out who did something from its place in the sentence, not from an ending on the word. That is why the order is so strict. When a sentence feels tangled, find the verb first, then ask “who or what does this?” and put that answer in front of it.',
      'Time words are the most flexible part. They can go at the end, or right at the beginning when you want to set the scene: “*Yesterday* I met Omar.” They rarely go in the middle. If you use both a place and a time, say the place first: “We ate *in the garden* *last night*.”',
      'Questions have a small trick. The helping verb jumps over the subject, and the rest stays where it was: “She is working” becomes “*Is she* working?” If there is no helping verb, *do* arrives to take the job. When the question word is itself the subject, nothing moves: “*Who called* you?”',
    ],
    more: [
      ['*It* takes twenty minutes to walk there.', 'It is the empty subject we use for time and distance'],
      ['*There was* nobody at reception.', 'There introduces something that exists, or does not'],
      ['I met *an old friend* *at the station* *this morning*.', 'Object, then place, then time'],
      ['*Did* your brother *find* his passport?', 'Did carries the past, so find stays basic'],
      ['*Who broke* the window?', 'Who is the subject, so there is no did'],
      ['She speaks Italian *very well*.', 'Nothing comes between the verb and its object, so very well waits until the end'],
    ],
  },
  'present-simple-continuous': {
    text: [
      'The two forms answer different questions. The simple form answers “What is normally true?” The continuous form answers “What is happening around now?” Compare “I *live* in Porto”, which sounds settled, with “I’*m living* in Porto”, which suggests that you may not stay.',
      'Words of time point to the right form. *Usually*, *often*, *every day* and *never* go with the simple form. *Now*, *at the moment*, *today* and *this week* often go with the continuous.',
      'Some verbs can be used both ways with a change of meaning. “I *think* it’s a good idea” gives an opinion. “I’*m thinking* about it” describes something your mind is doing now. In the same way, “I *have* a car” is about owning, and “I’*m having* lunch” is about an activity.',
    ],
    more: [
      ['She *works* from home on Fridays.', 'A routine'],
      ['She’*s working* from home this week because of the strike.', 'Temporary, so continuous'],
      ['*Do* you *drink* coffee?', 'A question about habits, not about this moment'],
      ['Why *are* you *laughing*?', 'It is happening in front of the speaker'],
      ['I *don’t understand* this form.', 'Understand is a verb of the mind, so it stays simple even now'],
      ['The days *are getting* shorter.', 'A change in progress takes the continuous'],
    ],
  },
  'past-simple': {
    text: [
      'Use the past simple for anything that is finished, whether it took a second or a century: “I *dropped* my phone”, “The Romans *ruled* here for four hundred years”. How long it lasted does not matter. What matters is that it is over.',
      'The irregular verbs are the oldest and most used verbs in the language, which is why they never became regular. Learn them in families. *Ring, sing, drink* and *swim* change to *a*: rang, sang, drank, swam. *Bring, buy, think* and *catch* share an ending: brought, bought, thought, caught. *Cut, put, let* and *cost* do not change at all.',
      'In spelling, a short verb that ends in one vowel and one consonant doubles the last letter: *stop, stopped*. After a consonant, *-y* becomes *-ied*: *carry, carried*.',
    ],
    more: [
      ['We *drank* tea and *talked* until midnight.', 'One irregular verb and one regular'],
      ['I *put* the keys on the table.', 'Put looks the same in the present and the past'],
      ['She *didn’t say* a word.', 'Didn’t already shows the past, so not “didn’t said”'],
      ['*Were* you at home last night?', 'Be makes its own questions, without did'],
      ['The bus *stopped* and three people *got* off.', 'Stop doubles its p before -ed'],
      ['He *tried* to call you.', 'Try changes -y to -ied'],
    ],
  },
  agreement: {
    text: [
      'Agreement goes wrong most often when the subject and the verb are far apart. In “The box of old letters *is* under the bed”, your ear hears *letters* just before the verb, but the box is the thing under the bed. Cover everything between the subject and the verb with your hand and read what is left.',
      'Two subjects joined with *and* are plural: “My brother and his wife *live* abroad.” With *or* and *nor*, the verb usually agrees with the nearer one: “Either the manager or her assistants *have* the key.”',
      'Words for groups, such as *team*, *family* and *government*, are singular in American English. British English uses either form: singular for the group as one body, plural for its members.',
    ],
    more: [
      ['One of my friends *is* a pilot.', 'The subject is one, not friends'],
      ['The news *was* a shock.', 'News ends in -s but is singular'],
      ['Ten minutes *is* enough.', 'An amount seen as one thing takes a singular verb'],
      ['Nobody *knows* the answer.', 'Nobody is singular'],
      ['There *are* two keys on the hook.', 'The verb matches keys, which come after it'],
      ['My jeans *are* wet.', 'Jeans, scissors and glasses are always plural'],
    ],
  },
  articles: {
    text: [
      'An article tells your listener whether they should already know which one you mean. *A* says “you don’t know this one yet”. *The* says “you know which one”. So before you choose, think about the listener, not about yourself.',
      'There are several ways a listener can know. You have mentioned it before. There is only one: *the sun*, *the president*. The situation makes it clear: “Pass me *the salt*.” Or the words that follow explain it: “*the book* you lent me”.',
      'Most names of people, countries, cities and languages have no article: Ana, Brazil, Lagos, English. The exceptions are names that contain a common noun or a plural: *the United Kingdom*, *the Netherlands*. Rivers, seas and mountain ranges take *the*, but single mountains and lakes usually do not.',
    ],
    more: [
      ['There’s *a* dog in the garden. *The* dog is wearing *a* hat.', 'New, then known, then new again'],
      ['My mother is *a* doctor.', 'English uses a or an for jobs'],
      ['He plays *the* piano.', 'Instruments usually take the'],
      ['We had *lunch* in *the* kitchen.', 'Meals have no article, but we both know the kitchen'],
      ['*Life* is short, but *the life* of a mayfly is shorter.', 'Life in general, then one particular kind of life'],
      ['She’s in *hospital*. I’m going to *the* hospital to visit her.', 'In British English, no article means that you are there as a patient'],
    ],
  },
  pronouns: {
    text: [
      'A pronoun is only as clear as the noun it points to. In “Tom told Sam that *he* was late”, nobody knows who was late. If two people could be *he*, use the name again. Repeating a name is not a mistake. Confusing the reader is.',
      'Many people hesitate with two people joined by *and*. Take the other person away and listen. “Me went home” is wrong, so write “Anna and *I* went home”. “She invited I” is wrong, so write “She invited Anna and *me*”.',
      'Words with *-self* have two uses. They show that the subject and object are the same: “She cut *herself*.” They also add the meaning “without help”: “I painted it *myself*.” Do not use *myself* just to sound polite: “Send it to Ben and *me*” is right.',
    ],
    more: [
      ['Is this bag *yours*? – No, *mine* is blue.', 'Yours and mine stand alone, without a noun'],
      ['Between you and *me*, the food was terrible.', 'Between is a preposition, so it takes me'],
      ['Somebody left *their* umbrella here.', 'They works for one unknown person'],
      ['The company changed *its* name.', 'No apostrophe: the name belongs to the company'],
      ['He taught *himself* to cook.', 'He is both the teacher and the student'],
      ['*Those* are my shoes, and *these* are yours.', 'These is for things near you, those for things further away'],
    ],
  },
  'countable-uncountable': {
    text: [
      'Think of uncountable things as a mass: water, sand, music, time. You cannot say “one water, two waters” because it has no natural units. To count it, bring your own unit: a *glass* of water, a *bag* of sand, a *piece* of music.',
      'The surprises are nouns that feel as if they should be countable. *Advice*, *equipment*, *traffic*, *research* and *progress* are all treated as one mass. When you learn a new noun, check in a dictionary whether it is marked C or U.',
      'Some nouns are both, with a change of meaning. *Coffee* is a drink, and *a coffee* is one cup. *Paper* is the material, and *a paper* is a newspaper or an essay. *Time* is what the clock measures, and *three times* tells you how often.',
    ],
    more: [
      ['Can I give you *some advice*?', 'Never “an advice” or “advices”'],
      ['There’s *too much traffic* and *too many cars*.', 'The same idea with an uncountable and a countable noun'],
      ['We bought two *loaves of bread*.', 'Bread is uncountable, and loaves can be counted'],
      ['I have *a little money*, so I can pay.', 'A little is positive: some, and it is enough'],
      ['I have *little money*, so I can’t come.', 'Without a, it is negative: not enough'],
      ['There’s *hair* in my soup. In fact, there are two *hairs*.', 'A mass, then single ones that you can count'],
    ],
  },
  'prepositions-time': {
    text: [
      'Imagine zooming in on a map. *In* is the widest view: centuries, years, months. *On* is closer: a single day. *At* is a point: an exact time. The smaller the time, the further you move from *in* to *at*.',
      'Parts of the day follow two patterns. We say *in the morning*, *in the afternoon* and *in the evening*, but *at night*. As soon as you name the day, *on* takes over: *on Monday morning*, *on Christmas Day*. Without the word *day*, the whole holiday takes *at*: *at Christmas*.',
      'Three more words are worth knowing. *By* Friday means on Friday or before it. *Until* Friday means that something continues up to Friday. *During* is followed by a noun: *during the film*.',
    ],
    more: [
      ['The museum was built *in* 1890.', 'A year'],
      ['She was born *on* a Tuesday.', 'A day, even without a date'],
      ['I can’t sleep *at* night.', 'A set phrase'],
      ['Please send it *by* Friday.', 'Friday is the latest possible day'],
      ['The shop is open *until* nine.', 'It stays open up to that time'],
      ['I’ll be ready *in* ten minutes.', 'In can also mean “after this much time”'],
    ],
  },
  comparatives: {
    text: [
      'The number of syllables decides the form. One syllable takes *-er*: colder, older. Three or more take *more*: more expensive. Two is the middle ground: words in *-y* change to *-ier*, most others take *more*, and a few such as *clever* and *quiet* can do either.',
      'Never use both together. “More cheaper” says the same thing twice. To make a comparison stronger, add *much*, *a lot* or *far* before it: “much cheaper”. To make it smaller, add *a bit* or *slightly*.',
      'The superlative needs *the*, because there is only one top. After it, use *in* for places and groups, and *of* for a period or a number: “the oldest building *in* the city”, “the best day *of* my life”.',
    ],
    more: [
      ['Today is *much warmer than* yesterday.', 'Much makes the difference bigger'],
      ['This chair is *slightly more comfortable*.', 'Slightly makes the difference smaller'],
      ['He’s *the tallest* person *in* the team.', 'The superlative takes the, then in for a group'],
      ['It’s *not as easy as* it looks.', 'A gentle way to say that it is harder'],
      ['My phone is *the same as* yours.', 'Same goes with as, not with than'],
      ['*The sooner* we leave, *the better*.', 'The two changes go together'],
    ],
  },
  'past-simple-present-perfect': {
    text: [
      'Ask yourself whether the time is a closed box. *Yesterday*, *last year* and *in May* are closed, so use the past simple. *Today*, *this week* and *in my life* are still open, so the present perfect fits. “I *drank* three coffees yesterday” and “I’*ve drunk* three coffees today” describe the same habit in two boxes.',
      'In conversation the two often work as a team. The present perfect opens the subject, and the past simple gives the details: “*Have* you ever *been* to Japan?” “Yes, I *went* there in 2018.” Once a time has been named, stay in the past simple.',
      'American English often uses the past simple with *just*, *already* and *yet*, where British English prefers the present perfect. Both are correct.',
    ],
    more: [
      ['*Have* you ever *eaten* snails?', 'At any time in your life: the box is open'],
      ['I *ate* snails once, in Lyon.', 'Now we are thinking of one finished occasion'],
      ['He’*s broken* his arm, so he can’t drive.', 'The result matters now'],
      ['He *broke* his arm when he was six.', 'A finished time in the past'],
      ['I’*ve known* her *for* ten years.', 'Not “I know her for ten years”: it started then and is still true'],
      ['She’*s been* to Rome, and Paul *has gone* to Rome.', 'She visited and came back. Paul is still there'],
    ],
  },
  'past-aspects': {
    text: [
      'Think of a film. The past continuous is the scene when the camera opens: people *were talking*, rain *was falling*. The past simple is the action: the door *opened*. The past perfect is the flashback: he *had forgotten* his key.',
      'The choice can change the facts. “When we arrived, they *ate*” means that we came and then they started. “When we arrived, they *were eating*” means that we interrupted them. “When we arrived, they *had eaten*” means that we were too late for dinner.',
      'One past perfect is often enough. Once the reader knows that you have moved further back, you can continue in the past simple.',
    ],
    more: [
      ['The lights went out while I *was reading*.', 'The reading was the longer background'],
      ['By the time the police came, the thief *had disappeared*.', 'By the time is a strong signal for the past perfect'],
      ['I *was going to* call you, but I fell asleep.', 'A plan in the past that did not happen'],
      ['It *was getting* dark and nobody *was speaking*.', 'Two background actions set the mood'],
      ['I recognised him because we *had met* before.', 'The meeting came first'],
      ['She *had been working* all day, so she was tired.', 'An activity that continued up to that point'],
    ],
  },
  'future-forms': {
    text: [
      'English has no single future tense. It has several forms, and each one says something about *how you know*. *Will* says “I’ve just decided” or “I believe so”. *Going to* says “I already intend to” or “I can see the signs”. The present continuous says “It is arranged with somebody”.',
      'Often two forms are possible with a small difference. “I’*m going to* see the dentist” tells us your intention. “I’*m seeing* the dentist at nine” tells us that the appointment exists.',
      'Timetables use the present simple, even for the future: “The train *leaves* at 6.40.” For something in progress at a future moment, use *will be* and *-ing*: “This time tomorrow I’*ll be flying* over the Alps.”',
    ],
    more: [
      ['The phone’s ringing. I’*ll get* it.', 'Decided at this moment'],
      ['I promise I *won’t tell* anyone.', 'Promises take will'],
      ['We’*re having* dinner with Mia tonight.', 'Arranged with another person'],
      ['The film *starts* at eight.', 'A timetable takes the present simple'],
      ['She’*s going to have* a baby in May.', 'There is already evidence'],
      ['I’ll text you *as soon as* I *land*.', 'Not “will land”: a time word is followed by the present'],
    ],
  },
  modals: {
    text: [
      'Modal verbs are easy to build. They never change their form, they have no *-s*, and the next verb is basic: “She *can swim*”, not “cans” or “to swim”. *Have to* is the exception. It behaves like a normal verb: “She *has to* go”, “*Do* you *have to* go?”',
      'Modals also show how sure you are. Imagine that the phone rings. “That *must* be Leo” means you are almost certain. “That *could* be Leo” is a guess. “That *can’t* be Leo” means it is impossible, because he is on a plane.',
      '*Must* has no past form for rules. Use *had to*: “We *had to* wait an hour.” For regret or criticism about the past, use *should have*: “I *should have* asked.”',
    ],
    more: [
      ['You *must be* tired after that journey.', 'Not a rule: I am almost certain'],
      ['He *can’t be* at home. His car isn’t here.', 'The opposite of must be is can’t be'],
      ['We *had to* cancel the picnic.', 'The past of must and have to'],
      ['You *should have* told me.', 'It is too late now, and I wish that you had'],
      ['*Could* I open the window?', 'A polite way to ask permission'],
      ['You *don’t need to* bring anything.', 'The same meaning as don’t have to'],
    ],
  },
  'dependent-prepositions': {
    text: [
      'There is seldom a reason why it is *good at* but *interested in*. These pairs grew over centuries, so logic will not help you much, and translating from your own language may mislead you. Treat the pair as one word with a space in it.',
      'There is one useful pattern: words of the same family often keep the same preposition. You *depend on* somebody and you are *dependent on* them. You *react to* something and have a *reaction to* it. Not every family is so tidy: you are *proud of* something, but you *take pride in* it.',
      'Sometimes the preposition changes the meaning. You *shout to* somebody who is far away, but *shout at* somebody when you are angry. You *hear of* a person when you know their name, and *hear from* them when they write to you.',
    ],
    more: [
      ['I’m *interested in* learning to sail.', 'After in, the verb takes -ing'],
      ['She’s *afraid of* spiders.', 'Afraid, tired, proud and full all take of'],
      ['He *apologised for* being late.', 'You apologise for something, and to somebody'],
      ['We *discussed* the plan.', 'No about after discuss, but we had a discussion about it'],
      ['Who does this coat *belong to*?', 'In a question the preposition can stay at the end'],
      ['I *agree with* you, but I can’t *agree to* that price.', 'With a person or an opinion, to a proposal'],
    ],
  },
  conjunctions: {
    text: [
      'A joining word is a promise about what comes next. *And* promises more of the same. *But* and *although* promise a surprise. *So* promises a result, and *because* a reason. If the second half does not keep the promise, the sentence feels wrong even when the grammar is right.',
      '*Because* and *so* tell the same story from opposite ends: “I was tired, *so* I left” and “I left *because* I was tired.” Put the part you want to stress second.',
      '*However* and *therefore* look like conjunctions but do a different job. They cannot join two sentences with a comma. Start a new sentence, or use a semicolon: “It was late. *However*, we kept talking.”',
    ],
    more: [
      ['Take a coat *in case* it rains.', 'You prepare for something that may happen'],
      ['*Even though* he’d practised, he forgot the words.', 'A stronger form of although'],
      ['*Despite* the rain, we walked.', 'Despite is followed by a noun, not by a sentence'],
      ['I’ll come, *as long as* I can bring the dog.', 'A condition'],
      ['She neither called *nor* wrote.', 'Neither and nor join two negative ideas'],
      ['He left early *so that* he could catch the last train.', 'So that shows a purpose, not a result'],
    ],
  },
  'relative-clauses': {
    text: [
      'A relative clause lets you say two things about one noun without starting again. “I have a friend. She builds boats” becomes “I have a friend *who builds boats*”. Put the clause directly after the noun it describes, or it will attach itself to the wrong one.',
      'The commas carry real meaning. “My brother *who lives in Rome* is a chef” suggests that I have more than one brother. “My brother, *who lives in Rome*, is a chef” means that I have one, and that Rome is extra information.',
      '*Which* can also refer to a whole idea: “He forgot my name, *which was embarrassing*.” In conversation this is one of the most useful patterns in English.',
    ],
    more: [
      ['The woman *whose* car was stolen called the police.', 'Whose shows possession'],
      ['Is this the book *you were looking for*?', 'The preposition stays at the end'],
      ['She got the job, *which* surprised nobody.', 'Which refers to the whole first part'],
      ['The year *when* I turned eighteen was a strange one.', 'When follows a noun of time'],
      ['Everyone *who came* enjoyed it.', 'Who is the subject, so it cannot be left out'],
      ['My laptop, *which* is ten years old, still works.', 'Extra detail, so it has commas and not that'],
    ],
  },
  punctuation: {
    text: [
      'Punctuation shows the reader how the parts of a sentence fit together. The full stop is your strongest and safest mark. If you are not sure whether to use a comma or a semicolon, two short sentences are nearly always a good answer.',
      'In a list of three or more, separate the items with commas. The comma before the last *and* is optional: “bread, milk, and eggs” is usual in American English, and British English often leaves it out. Use it whenever the list could be misread.',
      'With direct speech, the comma and the full stop go inside the quotation marks when they belong to the words spoken: “I’m ready,” she said. A question mark replaces the comma: “Are you ready?” she asked.',
    ],
    more: [
      ['The *students’* room is upstairs.', 'Several students, so the apostrophe follows the s'],
      ['The *student’s* room is upstairs.', 'One student'],
      ['I love cooking*,* my family*,* and my dog.', 'Without the commas, this becomes a rather worrying sentence'],
      ['However*,* the plan failed.', 'A comma follows an opening word like however'],
      ['Only one thing was missing*:* the ticket.', 'The colon says “here it is”'],
      ['In the *1990s*, few people had mobile phones.', 'No apostrophe in a plural, even after a number'],
    ],
  },
  'natural-english': {
    text: [
      'Textbook English is often correct but too complete. Real conversation leaves things out. “Would you like some coffee?” becomes “Coffee?” between friends, and “I don’t know” may be just “No idea”. You do not have to speak this way, but it helps to expect it.',
      'Much of what sounds natural is really about the listener. Small words such as *well*, *actually*, *you know* and *I mean* give both people time to think, and show how the next part connects. *Well* before an answer often warns that it is not a simple yes.',
      'Short replies matter as well. English speakers show interest by answering with a helping verb: “I’ve just got back from Peru.” “*Have you?*” It is not a real question. It means “tell me more”.',
    ],
    more: [
      ['*Do you fancy* a walk?', 'Informal British English for “Would you like?”'],
      ['*I’m afraid* we’re closed.', 'It has nothing to do with fear. It softens bad news'],
      ['*Actually*, I ordered the soup.', 'A polite way to correct somebody'],
      ['*That makes sense.*', 'It shows that you have understood'],
      ['*No worries.* – *Never mind.*', 'The first answers thanks or sorry, the second says that something does not matter'],
      ['I*’d rather* stay in tonight, *if that’s OK*.', 'A preference, with a softener at the end'],
    ],
  },
  conditionals: {
    text: [
      'The difference between the first and the second conditional is not about time. Both can talk about tomorrow. It is about how real the situation feels to you. “If I *win*” is said by somebody with a ticket. “If I *won*” is said by somebody who is dreaming.',
      'There is also a zero conditional, for things that are always true. Both halves are in the present: “If you *heat* ice, it *melts*.” Here *if* means almost the same as *when*.',
      'Keep *will* and *would* out of the *if* half. The *if* half paints the situation, and the other half gives the result. *Unless* means “except if”, so it already contains a negative: “I’ll go *unless* it rains.”',
    ],
    more: [
      ['If you *mix* blue and yellow, you *get* green.', 'Always true, so both parts are present'],
      ['If you *see* Kim, *tell* her I called.', 'The result can be an instruction'],
      ['What *would* you *do* if you *lost* your passport?', 'Imagining a problem'],
      ['If I *knew* the answer, I’*d tell* you.', 'I do not know it. The past form shows distance from reality'],
      ['I *might go* if I *finish* early.', 'Might makes the result less certain'],
      ['We’ll start *unless* anyone has a question.', 'If nobody has a question, we’ll start'],
    ],
  },
  'third-conditional': {
    text: [
      'This form is for looking back at a road you did not take. Both halves are imaginary: “If I *had studied* law, I *would have hated* it” tells us that I did not study law, and so I never found out. The more *had* and *have* you hear, the further we are from what really happened.',
      'In speech the words shrink. *Would have* sounds like “would’ve”, and *had* becomes *’d*. Because “would’ve” sounds like “would of”, you may see that spelling online. It is always a mistake in writing.',
      'Mixed forms are common in real life, because the past leaves marks on the present: “If I *had slept* better, I *wouldn’t be* so tired now.” You can also go the other way, from a lasting fact to a past result: “If I *weren’t* afraid of flying, I *would have come*.”',
    ],
    more: [
      ['If you’*d told* me, I *would’ve helped*.', 'You didn’t tell me, so I didn’t help'],
      ['I *wouldn’t have met* her if I *hadn’t missed* that bus.', 'Two negatives describe two things that did happen'],
      ['*Had I known*, I would have said something.', 'A formal version, without if'],
      ['If only we *had taken* a map!', 'Regret, with the result left to the imagination'],
      ['If they *had saved* more, they *could buy* the house now.', 'A past cause with a present result'],
      ['It *might have worked* if we *had started* earlier.', 'Less certain than would have'],
    ],
  },
  passive: {
    text: [
      'Every sentence has a starting point, and the starting point is what the sentence is about. “A storm damaged the school” is about a storm. “The school *was damaged* by a storm” is about the school. The passive lets you keep your subject at the front, which is often the real reason for choosing it.',
      'It also lets you leave somebody out. Sometimes that is natural, because we do not know or it is obvious: “The road *is being repaired*.” Sometimes it hides responsibility: “Mistakes *were made*.” When you read a passive, ask who did it, and why the writer does not say.',
      'In informal English, *get* often replaces *be*, especially when something unwelcome happens: “My phone *got stolen*.”',
    ],
    more: [
      ['Coffee *is grown* in more than fifty countries.', 'The growers are not the point'],
      ['The match *has been cancelled*.', 'Present perfect passive, for recent news'],
      ['Your room *is being cleaned*.', 'Present continuous passive: it is happening now'],
      ['The letter *must be signed* by a parent.', 'After a modal, use be and the participle'],
      ['We *were given* two hours to finish.', 'With give, the person can become the subject'],
      ['I *had* my hair *cut*.', 'Somebody did it for me: have, the object, then the participle'],
    ],
  },
  'reported-speech': {
    text: [
      'When you report words, everything is seen from where you stand now. That is why more than the verb can change. *I* becomes *he* or *she*, *here* becomes *there*, *today* becomes *that day*. You are not following a rule for its own sake. You are keeping the meaning true from a new place and time.',
      'If you report something straight away, or if it is still true, there is often no need to change: “She says she’*s* tired” or “He told me the shop *closes* at six.” Use judgement and not only the table.',
      'Good reporting is also about the verb you choose. *Say* and *tell* are neutral. *Promise, admit, warn, suggest* and *refuse* carry the meaning by themselves, so “He *admitted* breaking it” replaces a whole conversation.',
    ],
    more: [
      ['“I’m leaving.” → She said she *was leaving*.', 'The present continuous moves back'],
      ['“Where do you live?” → He asked me *where I lived*.', 'Statement order, with no do'],
      ['“Don’t touch it.” → She told us *not to touch* it.', 'A negative order takes not to'],
      ['“Let’s eat out.” → He *suggested eating* out.', 'Suggest is followed by -ing, not by to'],
      ['“I’ll pay you back.” → He *promised to pay* me back.', 'Promise is followed by to'],
      ['“Have you eaten?” → She asked *whether* I *had eaten*.', 'Whether works like if, and sounds a little more formal'],
    ],
  },
  modifiers: {
    text: [
      'A reader connects a description to the nearest noun, without thinking. If you put it somewhere else, you create a small comedy: “I saw a dog on the way to work *wearing a red coat*.” To repair it, move the description next to its owner, or give it its own subject: “*While I was walking* to work…”',
      'Participles in *-ing* and *-ed* are easy to confuse. The *-ing* form describes the cause, and the *-ed* form describes the person who feels it. A film is *frightening*, and you are *frightened*. If you say “I am boring”, you are telling people that you are bad company.',
      'With several adjectives, opinion comes before fact, and facts run from general to particular. Most speakers cannot explain the order, but they hear at once that “a red lovely car” is wrong.',
    ],
    more: [
      ['*Having lost* my ticket, I had to buy another.', 'I lost it and I bought it, so the subject matches'],
      ['She *nearly* won £100.', 'She won nothing'],
      ['She won *nearly* £100.', 'She won perhaps £95'],
      ['It was a *confusing* map, and we were *confused*.', 'The map causes the feeling, and we have it'],
      ['a *small round wooden* table', 'Size, shape, then material'],
      ['The man *with the telescope* was watching the birds.', 'The phrase sits next to the man, so there is no doubt who has it'],
    ],
  },
  collocations: {
    text: [
      'Both “strong rain” and “heavy rain” can be understood, but only one is what people say. These partnerships are called collocations. They are not rules of grammar. They are habits shared by millions of speakers, and following them makes your English easier to listen to.',
      'The best way to learn them is to collect partners, not single words. When you meet *decision*, write *make a decision*, *a difficult decision* and *reach a decision*. Three partners give you three sentences that are ready to use.',
      'Watch the strong adjectives too. *Very* goes with ordinary ones: very tired, very cold. *Absolutely* and *completely* go with the extreme ones: absolutely exhausted, completely freezing. “Very exhausted” sounds odd because exhausted already contains the very.',
    ],
    more: [
      ['She *has a strong accent*.', 'Accents and coffee are strong, but rain and traffic are heavy'],
      ['Could you *do me a favour*?', 'We do favours and make promises'],
      ['He *broke a promise* and *told a lie*.', 'Promises are kept or broken, and lies are told'],
      ['It’s *highly unlikely*.', 'Highly goes with likely, unlikely, recommended and successful'],
      ['We *caught the last bus*.', 'You catch or miss a bus, a train or a plane'],
      ['I need to *save time*, not *spend* it.', 'Time shares its verbs with money: save, spend, waste'],
    ],
  },
  'sentence-variety': {
    text: [
      'Read a paragraph of yours aloud. If you begin to sound like a drum, the sentences are probably all the same length and start in the same way. The cure is not to make them all longer. It is to let one be long, because the ideas belong together, and the next one short.',
      'There are three easy tools. *Join* two short sentences with a conjunction or a relative clause. *Split* a long one where the idea changes. *Open* with something other than the subject: a time, a place, a reason.',
      'Put the word you want to be remembered next to the full stop. “She sold the house in the end” finishes weakly. “In the end, she sold the house” finishes on the fact that matters.',
    ],
    more: [
      ['He looked at the clock. *Too late.*', 'A short fragment lands hard, so use it rarely'],
      ['*Because the road was closed*, we walked the last mile.', 'Opening with the reason'],
      ['*Hidden behind the books* was a small key.', 'Opening with a place, and keeping the key for the end'],
      ['She sings, she paints and, *when nobody is looking*, she dances.', 'An interruption delays the ending'],
      ['The house was old, cold and *impossible to leave*.', 'The surprise comes last'],
      ['We waited. We waited all morning. *Nobody came.*', 'Repetition on purpose, then a break'],
    ],
  },
  paragraphs: {
    text: [
      'A paragraph is one idea with its evidence. If you can say what it is about in a single short sentence, it holds together. If you need an *and* in that sentence, you probably have two paragraphs.',
      'A useful plan is point, reason, example, link. State your point. Say why it is true. Show it with something the reader can picture. Then connect it to your main argument or to the next paragraph. You will not need all four every time, but if a paragraph feels thin, one of them is usually missing.',
      'To test how it flows, read only the first few words of each sentence. They should take up something already mentioned: *This*, *Such mistakes*, *The second reason*. If every sentence begins somewhere new, the reader has to build the bridges alone.',
    ],
    more: [
      ['Walking to school makes children *more alert*. *This* matters most in the first lesson.', 'This picks up the idea of being alert'],
      ['There are two reasons for the delay. *The first* is money.', 'A promise to the reader, kept straight away'],
      ['Many people work from home. *As a result*, small cafés are busier on weekdays.', 'The linking word shows a real result'],
      ['The idea sounds simple. *In practice*, it is not.', 'In practice prepares us for a contrast'],
      ['Cities need trees. *They* cool the streets, and *they* cost very little.', 'Repeating they keeps the topic in view'],
      ['*In short*, the cheapest repair is the one you do early.', 'A closing line that gathers the point'],
    ],
  },
  'british-american-words': {
    text: [
      'The two varieties share almost all their words, so you will nearly always be understood. The differences cluster in daily life because those words settled after the two countries went separate ways: cars, clothes, food and houses.',
      'A few words exist on both sides with different meanings, and those are the ones to learn first. *Pants* are trousers in America and underwear in Britain. *Chips* are thin and cold in America, and thick and hot in Britain. The *first floor* is at street level in America, and one level up in Britain.',
      'You do not need to choose a side for ever. Choose one for each piece of writing, set your spelling checker to it, and stay consistent. Readers forgive either variety, but a mixture looks careless.',
    ],
    more: [
      ['British: Put the *rubbish* in the *bin*. American: Put the *trash* in the *trash can*.', 'The same request in two varieties'],
      ['British: Take the *lift*. American: Take the *elevator*.', 'In Britain, you can also give somebody a lift in your car'],
      ['British: *colour, centre, travelled*. American: *color, center, traveled*.', 'Three patterns that cover hundreds of words'],
      ['British: a driving *licence*. American: a driver’s *license*.', 'British English uses -ce for the noun and -se for the verb'],
      ['British: We’re going on *holiday*. American: We’re going on *vacation*.', 'In America, a holiday is one special day'],
      ['British: 5/3 is *5 March*. American: 5/3 is *May 3*.', 'Write the month as a word and nobody will miss the meeting'],
    ],
  },
  'british-american-grammar': {
    text: [
      'The grammar differences are small, and most are matters of frequency. Films, music and the internet have also brought the two closer, so you will hear American patterns in London and British ones in New York.',
      'Group nouns are one place where the habits differ. A British writer may say “The team *are* playing well”, thinking of the players. An American writer will normally say “The team *is* playing well”.',
      'After verbs such as *suggest* and *insist*, American English often uses the basic verb: “They insisted that he *leave*.” British English often adds *should*: “They insisted that he *should leave*.” Both are understood everywhere.',
    ],
    more: [
      ['British: I’*ve* already *eaten*. American: I already *ate*.', 'Already is where you will notice this most'],
      ['British: *at* the weekend. American: *on* the weekend.', 'Both varieties say on Saturday'],
      ['British: It’s ten *past* six. American: It’s ten *after* six.', 'American English accepts past as well'],
      ['British: Monday *to* Friday. American: Monday *through* Friday.', 'Through makes it clear that Friday is included'],
      ['British: I’ll write *to* you. American: I’ll write you.', 'American English can drop the to'],
      ['British: She *learnt* it. American: She *learned* it.', 'Learned is common in Britain too'],
    ],
  },
  precision: {
    text: [
      'Vague words are often a sign that the thinking is not finished. “The meeting had some issues” may hide a clear thought: three people arrived late and nobody took notes. Ask yourself what a camera would have recorded, and write that.',
      'Precision also means choosing between near neighbours. A *problem* needs a solution, a *risk* has not happened yet, and a *mistake* belongs to somebody. If you call a risk a problem, your reader will prepare for the wrong thing.',
      'Exact numbers are not always better. “About a third” is more honest than “32.6 per cent” when you asked nineteen people. Match the detail to what you really know.',
    ],
    more: [
      ['Vague: Sales went up a lot. Precise: Sales *rose by a fifth in two months*.', 'How much, and how fast'],
      ['The two events are *linked*, but we *cannot say* that one *caused* the other.', 'It separates a connection from a cause'],
      ['*In most of the schools we visited*, lunch lasts less than thirty minutes.', 'It says exactly who the claim covers'],
      ['He *glanced* at the letter. She *studied* it.', 'One verb does the work of look and an adverb'],
      ['The change is *likely* to help, *at least in the short term*.', 'One hedge about certainty, one about time'],
      ['We *may* be late. We *will* call if we are.', 'An open possibility, then a firm promise'],
    ],
  },
  emphasis: {
    text: [
      'In speech you can stress any word with your voice: “*I* didn’t break it.” Writing has no voice, so it uses structure. These patterns tell the reader where the stress would fall.',
      'The *it was… that* pattern works like a pointing finger, and it usually answers a belief that is already in the air. “*It was Maria who* called” makes sense only if somebody thought it was another person. If nobody did, the plain sentence is better.',
      'There are quieter tools too. *Do* adds weight to an ordinary verb: “I *do* understand.” *Own* and *very* sharpen a noun: “my *own* idea”, “the *very* next day”. The strongest tool is often silence: a short sentence with nothing around it.',
    ],
    more: [
      ['I *did* lock the door!', 'Did insists, usually against a doubt'],
      ['*All I want* is an answer.', 'All means the only thing here'],
      ['*It wasn’t until* midnight *that* they called.', 'It stresses how late it was'],
      ['*Rarely have I seen* such patience.', 'A negative opening, then question order'],
      ['*No sooner had we sat down than* the phone rang.', 'No sooner goes with than'],
      ['*What matters is* how you treat the person who made the mistake.', 'The important part waits at the end'],
    ],
  },
  register: {
    text: [
      'Register is distance. When you know somebody well, you stand close: short words, contractions, jokes. When you do not, or when the subject is serious, you step back. Neither is better. A formal text to your sister can feel as wrong as a joke in a letter of complaint.',
      'English often offers two words for one idea, a short one of Germanic origin and a longer one from French or Latin: *ask* and *enquire*, *buy* and *purchase*, *help* and *assist*. The longer one usually sounds more formal. It is not more correct, and in most writing the short one is kinder to the reader.',
      'Politeness in English often comes from adding distance in time or certainty. “I *want* to ask”, “I *wanted* to ask” and “I *was wondering* if I could ask” are about the same present moment, and each one steps back a little further.',
    ],
    more: [
      ['Informal: Can you *sort this out*? Formal: Could you *resolve this matter*?', 'A phrasal verb, then a single verb'],
      ['Neutral: *Thanks for getting back to me.* Formal: *Thank you for your reply.*', 'Both are friendly, and they suit different readers'],
      ['*I was wondering if* you could send me the figures.', 'A past form that softens a present request'],
      ['*I’m writing to* complain about a delivery.', 'Direct and polite: say why you are writing'],
      ['Hi Sam, *just a quick one*: are we still on for three?', 'Right for a colleague you know'],
      ['*I would be grateful if* you could reply by Friday.', 'Formal, and quite firm'],
    ],
  },
  rhetoric: {
    text: [
      'These patterns are older than English. They were made for listening, when an audience could not go back and read a line again. Balance, contrast and repetition help the ear to catch an idea and keep it.',
      'The shape should serve the thought. Write the plain version first: “Opening a library is harder than closing one.” Then ask whether a contrast would make it clearer. If the shape came first and the meaning second, the reader will feel it.',
      'You already meet these patterns every day, in adverts, headlines and songs. Collect the ones that stay with you, and look at how they are built: how many parts there are, what is repeated, and where the most important word falls.',
    ],
    more: [
      ['*Read* the question, *plan* the answer, *check* the ending.', 'Three parts with the same grammar'],
      ['It is not a question of *whether*, but of *when*.', 'Two opposites side by side'],
      ['*We can* repair it. *We can* share it. *We can* stop throwing it away.', 'The repeated opening builds energy'],
      ['*If not now, when?*', 'A question that contains its own answer'],
      ['Small *shop*, big *welcome*.', 'A contrast in four words'],
      ['The *longer* you wait, the *louder* it gets.', 'Two halves that move together'],
    ],
  },
  'academic-english': {
    text: [
      'Academic writing is a conversation with careful strangers. They will ask how you know, whether it is always true and who disagrees. Most of its habits are simply answers to those three questions: evidence, limits and other views.',
      'Keep your own voice and your sources apart. The reader should always know who is speaking. “*Okoro finds that*…” belongs to the source. “*This suggests*…” belongs to you. If you use somebody’s words or ideas without saying so, it is called plagiarism, even when it was an accident.',
      'Clear is better than grand. “We tested sixty people” is stronger than “An investigation involving sixty participants was undertaken”. Long nouns made from verbs, such as *investigation* and *implementation*, slow the reader down, so use them only when you need to name the thing.',
    ],
    more: [
      ['*According to* the report, demand doubled in a decade.', 'It names the source before the claim'],
      ['The evidence *points to* a seasonal effect, *although the sample was small*.', 'A claim with its limit attached'],
      ['*While* some studies support this view, *others* find no difference.', 'Both sides in one sentence'],
      ['*By contrast*, rural schools reported fewer absences.', 'A formal way to show a difference'],
      ['*It could be argued that* cost matters less than distance.', 'It introduces a view without fully accepting it'],
      ['*Taken together*, these results call for a longer trial.', 'It gathers the evidence into a conclusion'],
    ],
  },
  'choose-look-see-watch': {
    text: [
      '*See* also means “understand” and “meet”: “I *see* what you mean”, “I’m *seeing* Ana tonight”. *Look* builds many phrases with a small word after it: *look for* means try to find, *look after* means take care of, and *look up* means find in a dictionary. With *watch*, time is passing. You watch a match, a clock or somebody cooking, because it changes.',
    ],
    more: [
      ['I *looked* everywhere, but I couldn’t *see* my glasses.', 'You try, and then you succeed or fail'],
      ['*Watch* the milk, or it’ll boil over.', 'Something is going to change'],
      ['*Look out!* There’s a car.', 'A fixed warning'],
      ['Can you *see* the bird? *Look*, it’s on the roof.', 'First the ability, then the direction'],
      ['She sat by the window and *watched* the rain.', 'For some time, with attention'],
    ],
  },
  'choose-say-tell-speak-talk': {
    text: [
      'After *say*, a person needs *to*: “He said goodbye *to me*.” After *tell*, the person comes straight away: “He told *me*.” For orders, use *tell* with *to*: “She told us *to wait*.” *Speak* and *talk* are often interchangeable, but we *speak* a language and *give a talk*. If somebody says “We need to talk”, expect a serious conversation.',
    ],
    more: [
      ['What did she *say*?', 'We want the words'],
      ['*Tell* me about your day.', 'Tell, then the person, then about'],
      ['Could you *speak* a little more slowly?', 'The act of speaking'],
      ['They were *talking* about the weather.', 'A conversation'],
      ['The sign *says* “No entry”.', 'Signs, letters and clocks say things too'],
    ],
  },
  'choose-borrow-lend': {
    text: [
      'Many languages use one verb for both directions, so the mistake is easy to make. Picture an arrow. If it points at you, you *borrow*. If it points away, you *lend*. You cannot borrow something that does not move, so for a room or a phone on the wall, say *use*: “Can I *use* your bathroom?” The past of *lend* is *lent*.',
    ],
    more: [
      ['I *borrowed* ten pounds *from* my sister.', 'From shows the owner'],
      ['She *lent* me ten pounds.', 'The same event, seen from her side'],
      ['Could I *borrow* your charger for a minute?', 'Asking to take'],
      ['Could you *lend* me your charger for a minute?', 'Asking somebody to give'],
      ['The library *lends* tools as well as books.', 'The library gives them for a while'],
    ],
  },
  'choose-happy': {
    text: [
      'Shades of feeling differ in strength and also in place. *Content* is private and slow, and you may not notice it in a photo. *Delighted* is social: it suits invitations, thanks and good news. *Ecstatic* is loud and short. Between *happy* and *delighted* you will also find *pleased*, which is polite and calm, and *glad*, which often follows some worry: “I’m *glad* you’re safe.”',
    ],
    more: [
      ['I’d be *delighted* to come.', 'A warm way to accept an invitation'],
      ['She was *pleased with* her results.', 'Quieter than delighted, and common at work'],
      ['After dinner the cat looked perfectly *content*.', 'A calm feeling that needs nothing more'],
      ['The fans were *ecstatic* when the goal went in.', 'Strong and sudden'],
      ['I’m so *glad* you called.', 'Often with some relief in it'],
    ],
  },
  'choose-make-do': {
    text: [
      '*Do* is the verb for work without saying exactly what: *do* the housework, *do* something, “What do you *do*?” *Make* brings something into the world, and that includes sounds, plans and feelings: *make* a noise, *make* a suggestion, *make* somebody laugh. A few phrasal verbs are worth knowing: *make up* a story means invent it, and *do without* sugar means manage with none.',
    ],
    more: [
      ['We need to *make a decision* today.', 'A decision is a result'],
      ['Have you *done the dishes*?', 'A job to get through'],
      ['That film *made me cry*.', 'Make, a person, then the basic verb'],
      ['She’s *doing well* at school.', 'It describes how somebody is progressing'],
      ['He *made friends* on his first day.', 'You make friends, money and mistakes'],
    ],
  },
  'choose-especially-specially': {
    text: [
      'In quick speech the first sound of *especially* almost disappears, so your ear will not help you much. Look at what follows. *Specially* nearly always sits before a participle such as *designed*, *trained* or *made*. *Especially* sits before a noun, an adjective or a phrase with *when* or *if*, and it often follows a comma. Do not begin a sentence with it: “*Especially*, I like the garden” should be “I *especially* like the garden.”',
    ],
    more: [
      ['She was *especially* kind to the new students.', 'More than usual, or more than to others'],
      ['The boots are *specially* designed for ice.', 'For one purpose'],
      ['I hate waiting, *especially* when it’s cold.', 'It picks out one situation'],
      ['Nothing *especially* interesting happened.', 'Particularly works here, so use especially'],
    ],
  },
  'choose-efficient-effective': {
    text: [
      'A meeting can be *efficient*, because it lasts ten minutes, and still not *effective*, because nothing was decided. Businesses talk about both, so it is worth asking which one a speaker means. The nouns are *efficiency* and *effectiveness*. The opposite of efficient is *inefficient*, and the opposite of effective is *ineffective*.',
    ],
    more: [
      ['Posters were *effective*: twice as many people came.', 'They got the result'],
      ['It’s more *efficient* to cook for two days at once.', 'Less time and energy for the same meal'],
      ['Handwashing is an *effective* way to stop germs.', 'It works'],
      ['She’s an *efficient* worker who rarely stays late.', 'She wastes no time'],
    ],
  },
  'choose-affect-effect': {
    text: [
      'In ordinary writing, one is a verb and the other a noun. A simple memory trick: *affect* is the *a*ction, *effect* is the *e*nd result. *Effect* also lives in set phrases: *side effects*, *in effect*, *take effect* and *cause and effect*. *Affect* often appears in the passive: “The area was badly *affected* by the floods.”',
    ],
    more: [
      ['How will the change *affect* us?', 'After will, we need a verb'],
      ['The *effects* lasted for weeks.', 'After the, we need a noun'],
      ['The medicine takes *effect* in an hour.', 'A set phrase: it starts to work'],
      ['Thousands of people were *affected* by the strike.', 'The verb in the passive'],
      ['Sunlight has a strong *effect on* sleep.', 'The noun is followed by on, but the verb is not'],
    ],
  },
  'choose-imply-infer': {
    text: [
      'Most of what we mean is not said. If a friend looks at an open window and says “It’s cold in here”, they *imply* that you should close it. If you get up and close it, you have *inferred* that correctly. The nouns are *implication* and *inference*. Reading questions often ask what you can infer, which means what the text shows without saying it.',
    ],
    more: [
      ['Are you *implying* that I’m wrong?', 'The speaker may be sending a hidden message'],
      ['We can *infer* from the footprints that somebody was here.', 'The evidence speaks, and we work it out'],
      ['The advert *implies* that the cream works overnight.', 'It suggests this without promising it'],
      ['What did you *infer* from his silence?', 'The question is about your conclusion'],
    ],
  },
  'choose-thin': {
    text: [
      'These words describe the same fact with different feelings. The feeling a word carries is called its connotation. You can see it when you change the speaker: a kind friend says *slim*, a worried parent says *thin*, and an unkind stranger says *skinny*. The same choice appears everywhere. A person who does not spend much is *careful*, *thrifty* or *mean*, depending on who is talking.',
    ],
    more: [
      ['The laptop is *slim* enough for a small bag.', 'Slim is praise for objects too'],
      ['The walls are *thin*, so we hear everything.', 'Neutral: little depth'],
      ['*Slender* trees lined the path.', 'Graceful, and a little literary'],
      ['There’s only a *slim* chance of rain.', 'With chance, slim means small'],
      ['He bought a pair of *skinny* jeans.', 'For clothes, it only means a tight fit'],
    ],
  },
}
