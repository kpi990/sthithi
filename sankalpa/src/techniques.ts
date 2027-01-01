import { MORE } from './library';
// The technique library. This is plain data (it survives JSON), and one screen plays all of it.
// To add a technique, add an entry here. tests/techniques.test.ts checks that it is complete.
export type CategoryId = 'intention' | 'picture' | 'affirm' | 'write' | 'spirit' | 'modern' | 'abundance' | 'love' | 'release' | 'programme';
export type FocusId = 'career' | 'money' | 'love' | 'health' | 'confidence' | 'peace' | 'family' | 'spirit' | 'growth' | 'begin';
export type Ask = { id: string; label: string; hint?: string; eg?: string; optional?: boolean; /** Kept in the person's own set of affirmations. */ affirm?: boolean; /** Starts from the vow under way. */ vow?: boolean };
export type Step =
  | { k: 'breath'; n: number }
  | { k: 'read'; h: string; text: string[] }
  /** `show` repeats what the person wrote earlier, today or on an earlier day of the same programme. */
  | { k: 'write'; h: string; text?: string; ask: Ask[]; long?: boolean; show?: string[] }
  | { k: 'choose'; id: string; h: string; text?: string; options: string[] }
  | { k: 'picture'; h: string; lines: string[]; secs: number }
  | { k: 'say'; h: string; from: string[]; times: number }
  | { k: 'cards'; h: string; text: string; n: number }
  | { k: 'act'; h: string; label: string; hint?: string; eg: string }
  | { k: 'open'; h: string; text: string }
  /** A quiet timer. */
  | { k: 'sit'; h: string; text: string; minutes: number[]; sound: 'aum' | 'drone' | 'quiet' }
  /** Writing the same line several times. */
  | { k: 'lines'; h: string; from: string; times: number }
  | { k: 'japa'; h: string }
  | { k: 'passage'; h: string };
export type Day = { h: string; steps: Step[] };
/** A programme over several days, or in several parts of one day. A missed day never resets it. */
export type Plan = { unit: 'day' | 'part'; days: number; start: Day; each: Day[]; weekly?: Day; month?: Day; end: Day };
export type Technique = {
  id: string; /** The number in the full plan of 80. */ no: number; name: string; category: CategoryId; about: string;
  /** Where it comes from, told honestly: tradition, research or a modern habit. */ basis: string; sources?: { label: string; url: string }[];
  level: 'Beginner' | 'Intermediate' | 'Advanced'; minutes: number; often: 'Daily' | 'Weekly' | 'Once' | 'Any time';
  /** Empty when there is a plan. */ steps: Step[]; plan?: Plan; audio: string | null; goals: FocusId[]; free: boolean; done: string; care?: string;
  /** The day it was added. It is marked New for thirty days. */ added?: string;
};

export const CATEGORIES: { id: CategoryId; name: string; for: string; emblem: string; field: string }[] = [
  { id: 'intention', name: 'Set an intention', for: 'Find out what you want, and why', emblem: 'ganesha', field: '#96590F' },
  { id: 'picture', name: 'Visualise', for: 'Rehearse the outcome and the work', emblem: 'dhruva', field: '#3F63A6' },
  { id: 'write', name: 'Script and journal', for: 'Letters, scripts and evenings', emblem: 'saraswati', field: '#0A746F' },
  { id: 'affirm', name: 'Affirm', for: 'Words you can honestly stand behind', emblem: 'hanuman', field: '#9C4741' },
  { id: 'spirit', name: 'Indian spiritual practices', for: 'Meditation, mantra, breath and service', emblem: 'lamp', field: '#A5341F' },
  { id: 'modern', name: 'Manifestation methods', for: 'WOOP, 5×5, 1-3-5 and other well-known methods', emblem: 'steps', field: '#8A4B12' },
  { id: 'abundance', name: 'Abundance and prosperity', for: 'Money, work and opportunity', emblem: 'lakshmi', field: '#B03052' },
  { id: 'love', name: 'Love and well-being', for: 'Relationships, kindness and feelings', emblem: 'parvati', field: '#3F7048' },
  { id: 'release', name: 'Release and let go', for: 'What is not yours to carry', emblem: 'leaf', field: '#C04A12' },
  { id: 'programme', name: 'Challenges and journeys', for: 'Seven to ninety days, a little each day', emblem: 'durga', field: '#7A3A12' },
];
/** Each focus suggests a path and a few techniques, best first. The first one is always free. */
export const FOCUS: { id: FocusId; name: string; path: string; picks: string[] }[] = [
  { id: 'career', name: 'Career and success', path: 'dhruva', picks: ['process', 'woop', 'careerplan', 'futureself'] },
  { id: 'money', name: 'Financial growth', path: 'lakshmi', picks: ['plenty', 'vision', 'mindset', 'chances'] },
  { id: 'love', name: 'Love and relationships', path: 'parvati', picks: ['people', 'relvision', 'selflove', 'letterthanks'] },
  { id: 'health', name: 'Health and well-being', path: 'surya', picks: ['process', 'twentyone', 'detox', 'woop'] },
  { id: 'confidence', name: 'Confidence', path: 'hanuman', picks: ['replay', 'mirror', 'identity', 'belief'] },
  { id: 'peace', name: 'Peace and balance', path: 'shiva', picks: ['letgo', 'dhyana', 'accept', 'surrender'] },
  { id: 'family', name: 'Family', path: 'annapurna', picks: ['people', 'seventhanks', 'sandhya', 'three'] },
  { id: 'spirit', name: 'Spiritual growth', path: 'dhruva', picks: ['dhyana', 'japa', 'svadhyaya', 'seva'] },
  { id: 'growth', name: 'Personal development', path: 'saraswati', picks: ['why', 'shift', 'best', 'twentyonebecoming'] },
  { id: 'begin', name: 'New beginnings', path: 'ganesha', picks: ['sankalpa', 'sevenreset', 'paths', 'tenminutes'] },
];
export const MAX_FOCUS = 3;

const breath = (n = 5): Step => ({ k: 'breath', n });
const act = (eg: string, hint = 'Small enough to finish today.'): Step => ({ k: 'act', h: 'One step today', label: 'Today I will…', hint, eg });
const mindful = 'A modern reflection exercise. It helps you think clearly. It does not make things happen by itself.';
const vowRoot = 'Inspired by sankalpa, the resolve spoken before an undertaking in many Indian traditions. This version is a modern adaptation, and you need no particular belief to use it.';
const affirmNote = { label: 'Study: positive self-statements', url: 'https://pubmed.ncbi.nlm.nih.gov/19493324/' };
const affirmBasis = 'A modern habit. In one study, grand statements such as “I am a lovable person” made people with low self-esteem feel worse, so this practice uses statements that are already true or that describe what you do.';

const FIRST: Technique[] = [
  {
    id: 'sankalpa', no: 1, name: 'Sankalpa Practice', category: 'intention', about: 'Find one honest intention and give it its first step.', basis: vowRoot,
    level: 'Beginner', minutes: 7, often: 'Any time', audio: null, goals: ['spirit', 'begin', 'growth'], free: true, done: 'You have an intention in words, a reason and one step for today.',
    steps: [breath(), { k: 'write', h: 'Discover your intention', text: 'Take your time. The first answer is often what others expect of you.', ask: [{ id: 'want', label: 'What do I genuinely want to invite into my life?', eg: 'A healthier and more balanced life' }] },
      { k: 'write', h: 'Understand your why', ask: [{ id: 'why', label: 'What makes this important to me?', eg: 'I want energy left for my children in the evening' }] },
      { k: 'write', h: 'Create your sankalpa', text: 'Write it in the present, as something you do.', ask: [{ id: 'vow', label: 'My sankalpa', eg: 'I look after my body with one good choice each day' }] },
      { k: 'say', h: 'Read it slowly, aloud or in your heart', from: ['vow'], times: 3 },
      { k: 'picture', h: 'See yourself living it', secs: 15, lines: ['Picture an ordinary morning on which you keep this.', 'Notice where you are, and what you do first.', 'Notice what tries to pull you away, and how you return.'] },
      act('Fill my water bottle and walk for ten minutes')],
  },
  {
    id: 'oneday', no: 2, name: 'One Intention a Day', category: 'intention', about: 'Choose the one thing that matters today.', basis: mindful,
    level: 'Beginner', minutes: 3, often: 'Daily', audio: null, goals: ['health', 'career', 'family'], free: true, done: 'You have chosen one priority and know what done looks like.',
    steps: [breath(3), { k: 'write', h: 'One intention for today', ask: [{ id: 'vow', label: 'Today I choose to…', eg: 'finish the first page of my report' }, { id: 'sign', label: 'It is done when…', eg: 'the page is saved and sent to Meera' }] },
      { k: 'act', h: 'Where it starts', label: 'My first move is…', hint: 'Tonight, look at this again before you sleep.', eg: 'open the file before I open any messages' }],
  },
  {
    id: 'three', no: 4, name: 'The Three Intentions', category: 'intention', about: 'One intention each for you, your work and your people.', basis: mindful,
    level: 'Beginner', minutes: 8, often: 'Weekly', audio: null, goals: ['career', 'family'], free: false, done: 'You have three intentions, and you know which one comes first.',
    steps: [breath(3), { k: 'write', h: 'Three parts of one life', text: 'One line each. Write what you will do, not what should happen to you.', ask: [{ id: 'self', label: 'For myself', eg: 'I sleep by eleven' }, { id: 'work', label: 'For my work', eg: 'I finish one important thing before lunch' }, { id: 'people', label: 'For the people I love', eg: 'I call my parents twice this week' }] },
      { k: 'write', h: 'When they compete', ask: [{ id: 'first', label: 'Which one comes first this week, and why?', eg: 'Sleep, because the other two depend on it' }] }, act('Set an alarm for half past ten tonight')],
  },
  {
    id: 'reset', no: 5, name: 'The Intention Reset', category: 'intention', about: 'Look again at an old intention. Keep it, change it or let it go.', basis: 'A modern reflection exercise. Letting go of a goal that no longer fits is a decision, not a failure.',
    level: 'Intermediate', minutes: 8, often: 'Any time', audio: null, goals: ['peace', 'begin'], free: false, done: 'You have decided what happens to this intention.',
    steps: [breath(3), { k: 'write', h: 'The intention as it stands', ask: [{ id: 'old', label: 'The intention I am looking at', eg: 'I run a half marathon this year', vow: true }] },
      { k: 'write', h: 'Look at it honestly', ask: [{ id: 'moved', label: 'What has it given me so far?', eg: 'I run twice a week now' }, { id: 'changed', label: 'What has changed since I made it?', eg: 'My knee hurts and work is heavier' }] },
      { k: 'choose', id: 'choice', h: 'What will you do with it?', options: ['Keep it', 'Change it', 'Let it go'] },
      { k: 'write', h: 'Put your decision into words', ask: [{ id: 'new', label: 'From today…', hint: 'If you are letting it go, thank it for what it taught you.', eg: 'I run for joy, twice a week, with no race in mind' }] }, act('Write to my running friend about the new plan')],
  },
  {
    id: 'why', no: 6, name: 'The Why Behind the Wish', category: 'intention', about: 'Ask why, five times, until you reach what you really want.', basis: 'Adapted from the “five whys”, a way of finding root causes that began in Japanese manufacturing. Here you turn it towards a wish.',
    level: 'Beginner', minutes: 8, often: 'Any time', audio: null, goals: ['growth', 'money', 'love', 'spirit'], free: true, done: 'You know what sits underneath the wish.',
    steps: [breath(3), { k: 'write', h: 'Start with the wish', ask: [{ id: 'wish', label: 'I want…', eg: 'a better-paid job' }] },
      { k: 'write', h: 'Now ask why', text: 'Answer each question about the answer before it.', ask: [{ id: 'w1', label: '1. Why do I want this?', eg: 'I want to stop worrying about rent' }, { id: 'w2', label: '2. And why does that matter?' }, { id: 'w3', label: '3. And why that?' }, { id: 'w4', label: '4. And why that?', optional: true, hint: 'Optional.' }, { id: 'w5', label: '5. What is underneath it all?', optional: true, hint: 'Optional.' }] },
      { k: 'write', h: 'Whose wish is it?', ask: [{ id: 'mine', label: 'Which part is truly mine, and which part is someone else’s expectation?', eg: 'The safety is mine. The job title is for my relatives.' }] }, act('List three jobs that would give me that safety')],
  },
  {
    id: 'futureself', no: 7, name: 'Future Self', category: 'picture', about: 'Meet yourself one year from now, on an ordinary day.', basis: mindful,
    level: 'Beginner', minutes: 10, often: 'Weekly', audio: null, goals: ['career', 'begin'], free: false, done: 'You have met your future self and borrowed one habit.',
    steps: [breath(), { k: 'picture', h: 'One year from now', secs: 25, lines: ['It is an ordinary morning, one year from today. Where do you wake?', 'Look around the room. What have you kept, and what is gone?', 'Follow yourself through the morning. What do you do without thinking about it?', 'Someone asks what you are proud of. What do you say?', 'Your future self looks at you kindly. What do they want you to know?'] },
      { k: 'write', h: 'Bring something back', ask: [{ id: 'saw', label: 'What did I see?', eg: 'A tidy desk, and work I chose' }, { id: 'habit', label: 'What does that person do every day?', eg: 'Writes for half an hour before breakfast' }] }, act('Clear my desk and write for ten minutes')],
  },
  {
    id: 'best', no: 8, name: 'Best Possible Self', category: 'picture', about: 'Write about a realistic future in which your efforts worked.', basis: 'One of the better-studied exercises here. A review of 29 studies found small gains in well-being and optimism.',
    sources: [{ label: 'Review: Best Possible Self', url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC6756746/' }],
    level: 'Beginner', minutes: 15, often: 'Weekly', audio: null, goals: ['growth'], free: false, done: 'You have described a future that your own effort could reach.',
    steps: [breath(), { k: 'read', h: 'Before you write', text: ['Imagine that you have worked hard on the things that matter to you, and that they have gone as well as they reasonably could.', 'Keep it realistic. Choose a life you could reach from here.'] },
      { k: 'write', h: 'My best possible future', long: true, ask: [{ id: 'future', label: 'Describe it as if you were there', hint: 'Work, people, health, the way you spend an evening. Do not worry about spelling.', eg: 'It is Sunday. The café is closed today, and I…' }] },
      { k: 'write', h: 'What made the difference', ask: [{ id: 'how', label: 'What did I do, again and again, to get there?', eg: 'I asked for help early, and I kept going on slow days' }] }, act('Ask one person who has done this for advice')],
  },
  {
    id: 'outcome', no: 10, name: 'Outcome and Steps', category: 'picture', about: 'Picture the result, then walk back from it to today.', basis: 'A modern exercise. Picturing success feels good, but on its own it can make people relax too early. So this one ends with the steps.',
    level: 'Beginner', minutes: 5, often: 'Any time', audio: null, goals: ['money'], free: false, done: 'You have the outcome, and the steps that lead to it.',
    steps: [breath(3), { k: 'picture', h: 'The moment it is done', secs: 15, lines: ['Picture the moment you know that it has happened.', 'Where are you, and who is with you?', 'Now look back. What was the last thing you had to do?'] },
      { k: 'write', h: 'Walk back to today', ask: [{ id: 'goal', label: 'The outcome', eg: 'I have saved six months of expenses' }, { id: 's3', label: 'Just before that, I…', eg: 'kept the same transfer going for a year' }, { id: 's2', label: 'Before that, I…', eg: 'found two costs I could stop' }, { id: 's1', label: 'And first of all, I…', eg: 'wrote down what I spend in a month' }] }, act('Look at last month’s bank statement for ten minutes')],
  },
  {
    id: 'process', no: 11, name: 'Rehearse the Work', category: 'picture', about: 'See yourself doing the work, step by step.', basis: 'In a study with students, those who pictured themselves studying did better in an exam than those who pictured a good grade.',
    sources: [{ label: 'Study: From thought to action', url: 'https://journals.sagepub.com/doi/10.1177/0146167299025002010' }],
    level: 'Beginner', minutes: 8, often: 'Daily', audio: null, goals: ['career', 'health', 'money'], free: true, done: 'You have rehearsed the work, including the hard moment.',
    steps: [breath(3), { k: 'write', h: 'Choose the work', ask: [{ id: 'task', label: 'What will I do, and when?', eg: 'Revise one chapter at seven this evening' }] },
      { k: 'picture', h: 'Rehearse it', secs: 20, lines: ['See the place where you will do it. What is on the table?', 'See yourself begin. What is the very first movement?', 'Now the dull middle. Watch yourself stay with it.', 'Something interrupts you. See how you come back.', 'You finish. Notice how that feels in your body.'] },
      { k: 'write', h: 'The hard moment', ask: [{ id: 'block', label: 'What nearly stopped me?', eg: 'My phone' }, { id: 'plan', label: 'When that happens, I will…', eg: 'leave it in the other room' }] }, act('Put the book on the table now')],
  },
  {
    id: 'replay', no: 14, name: 'Achievement Replay', category: 'picture', about: 'Go back to something you did well, and see how you did it.', basis: 'A modern reflection exercise. In the Ramayana, Hanuman finds his strength when Jambavan reminds him of what he has already done.',
    level: 'Beginner', minutes: 5, often: 'Any time', audio: null, goals: ['confidence'], free: true, done: 'You have named a strength you already used.',
    steps: [breath(3), { k: 'write', h: 'Something you did well', text: 'It can be small. It only has to be yours.', ask: [{ id: 'win', label: 'I once…', eg: 'learned to drive at forty' }] },
      { k: 'picture', h: 'Be there again', secs: 15, lines: ['Go back to the day it came together. Where are you?', 'Now go further back, to the day it was hardest. What did you do?', 'Who helped you? What did you decide?'] },
      { k: 'write', h: 'What you used', ask: [{ id: 'strength', label: 'What in me made it possible?', eg: 'I practised early, when nobody was watching' }, { id: 'now', label: 'Where could I use that now?', eg: 'Preparing for my interview' }] }, act('Practise one interview answer aloud')],
  },
  {
    id: 'scripting', no: 15, name: 'Future Scripting', category: 'write', about: 'Write a page from your future diary, including the work it took.', basis: 'A popular manifestation exercise, adapted. You write about the effort as well as the result, so that it becomes a plan.',
    level: 'Intermediate', minutes: 12, often: 'Weekly', audio: null, goals: ['career'], free: false, done: 'You have written a page from the future, and taken one line of it into today.',
    steps: [breath(3), { k: 'write', h: 'Choose the day', ask: [{ id: 'when', label: 'The date at the top of the page', eg: '15 August, next year' }, { id: 'what', label: 'What good thing has happened by then?', eg: 'My shop has been open for three months' }] },
      { k: 'write', h: 'Write the page', long: true, text: 'Write as “I”, as if it were that evening.', ask: [{ id: 'page', label: 'Dear diary', eg: 'Today I closed the shop at eight and sat down for a moment…' }] },
      { k: 'write', h: 'How it came about', ask: [{ id: 'did', label: 'What did I do to get here?', eg: 'I tested it at the weekend market first' }, { id: 'learned', label: 'What did I learn on the way?', eg: 'Starting small was enough' }] }, act('Find out what a weekend stall costs')],
  },
  {
    id: 'letter', no: 17, name: 'Letter to Your Future Self', category: 'write', about: 'Write to yourself. The letter stays closed until the day you choose.', basis: mindful,
    level: 'Beginner', minutes: 12, often: 'Once', audio: null, goals: ['growth', 'begin'], free: false, done: 'Your letter is sealed until its day.',
    steps: [breath(3), { k: 'open', h: 'When will you open it?', text: 'It will wait in your Journal, closed, until that day.' },
      { k: 'write', h: 'Your letter', long: true, text: 'You could write about what you hope for, what you fear and what you promise.', ask: [{ id: 'letter', label: 'Dear me', eg: 'By the time you read this…' }] },
      { k: 'write', h: 'One promise', ask: [{ id: 'promise', label: 'Until then, I will…', eg: 'keep one evening a week for my music' }] }],
  },
  {
    id: 'night', no: 20, name: 'Night Reflection', category: 'write', about: 'Three questions before you sleep.', basis: 'Looking back over the day is an old habit in many traditions. These three questions are a modern version.',
    level: 'Beginner', minutes: 4, often: 'Daily', audio: null, goals: ['peace', 'spirit'], free: true, done: 'You have closed the day.',
    steps: [breath(3), { k: 'write', h: 'Look back gently', ask: [{ id: 'well', label: 'What went well today?', eg: 'I finished what I started' }, { id: 'learn', label: 'What did I learn?', eg: 'I work better before lunch' }, { id: 'next', label: 'What will I do differently tomorrow?', eg: 'Start with the hard thing' }] }],
  },
  {
    id: 'letterthanks', no: 21, name: 'The Gratitude Letter', category: 'write', about: 'Write to someone who made a difference. You decide whether to send it.', basis: 'Letters of thanks are one of the best-known gratitude exercises. Results differ between people, and any lift tends to fade, so return to it now and then.',
    level: 'Beginner', minutes: 12, often: 'Any time', audio: null, goals: ['love', 'family', 'spirit'], free: false, done: 'You have put your thanks into words.',
    steps: [breath(3), { k: 'write', h: 'Who comes to mind?', ask: [{ id: 'who', label: 'A person, a chance or an experience I am thankful for', eg: 'My teacher, Mrs Nair' }] },
      { k: 'write', h: 'Say it plainly', long: true, text: 'What did they do? What did it change? What do you still carry from it?', ask: [{ id: 'letter', label: 'My letter', eg: 'You may not remember this, but one afternoon…' }] },
      { k: 'choose', id: 'send', h: 'Will you share it?', text: 'Sankora never sends anything. You can copy the letter from your Journal.', options: ['I will share it', 'Perhaps later', 'It is for me'] }],
  },
  {
    id: 'evidence', no: 22, name: 'The Evidence Journal', category: 'write', about: 'Collect small proof that you are moving.', basis: mindful,
    level: 'Beginner', minutes: 4, often: 'Daily', audio: null, goals: ['money', 'health'], free: false, done: 'You have written down proof of movement.',
    steps: [{ k: 'write', h: 'What moved?', text: 'Small counts. “I sent the email” is evidence.', ask: [{ id: 'e1', label: 'Something I did', eg: 'Sent two applications' }, { id: 'e2', label: 'Something that is easier than before', hint: 'Optional.', optional: true, eg: 'Talking to new people' }, { id: 'e3', label: 'An obstacle I got past', hint: 'Optional.', optional: true, eg: 'I worked although I was tired' }] },
      { k: 'write', h: 'Read it back', ask: [{ id: 'means', label: 'What does this say about me?', eg: 'I keep going, even slowly' }] }],
  },
  {
    id: 'identity', no: 24, name: 'Identity Affirmations', category: 'affirm', about: 'Name the person you are becoming, and give them proof.', basis: affirmBasis, sources: [affirmNote],
    level: 'Intermediate', minutes: 6, often: 'Weekly', audio: null, goals: ['confidence', 'health', 'love', 'growth'], free: false, done: 'You have a statement, and evidence that it is true.',
    steps: [breath(3), { k: 'write', h: 'Who are you becoming?', ask: [{ id: 'who', label: 'A value or a habit I want to live by', eg: 'Keeping my word' }, { id: 'proof', label: 'One time I already did', eg: 'I called back on Tuesday, as I said I would' }] },
      { k: 'write', h: 'Say it truthfully', text: 'Try “I am someone who…” and finish with something you do.', ask: [{ id: 'a1', label: 'My affirmation', eg: 'I am someone who does what I said I would do', affirm: true }] },
      { k: 'say', h: 'Say it slowly', from: ['a1'], times: 3 }, act('Keep one small promise before noon')],
  },
  {
    id: 'mornings', no: 25, name: 'Morning Affirmations', category: 'affirm', about: 'Begin the day with three statements you believe.', basis: affirmBasis, sources: [affirmNote],
    level: 'Beginner', minutes: 3, often: 'Daily', audio: null, goals: ['confidence'], free: true, done: 'You have started the day on purpose.',
    steps: [breath(3), { k: 'cards', h: 'Read each one slowly', text: 'If one does not feel true today, leave it out.', n: 3 }, act('Do the task I have been putting off')],
  },
  {
    id: 'nights', no: 26, name: 'Night Affirmations', category: 'affirm', about: 'End the day by trusting that you can learn and adapt.', basis: affirmBasis, sources: [affirmNote],
    level: 'Beginner', minutes: 4, often: 'Daily', audio: null, goals: ['peace'], free: false, done: 'You have ended the day kindly.',
    steps: [breath(5), { k: 'write', h: 'What today showed you', ask: [{ id: 'hard', label: 'Something that was hard today', eg: 'I lost my temper in traffic' }, { id: 'a1', label: 'I am able to…', hint: 'Finish it with something you can learn or repair.', eg: 'I am able to pause before I answer', affirm: true }] }, { k: 'say', h: 'Say it softly, then rest', from: ['a1'], times: 3 }],
  },
  {
    id: 'compose', no: 28, name: 'Write Your Own Affirmations', category: 'affirm', about: 'Build three statements from your own goals, values and challenges.', basis: affirmBasis, sources: [affirmNote],
    level: 'Intermediate', minutes: 8, often: 'Any time', audio: null, goals: ['confidence'], free: false, done: 'You have three affirmations of your own. Morning Affirmations will use them.',
    steps: [breath(3), { k: 'write', h: 'Start from your life', ask: [{ id: 'goal', label: 'What am I working towards?', eg: 'Opening my own studio' }, { id: 'value', label: 'What do I refuse to give up on the way?', eg: 'Time with my daughter' }, { id: 'hard', label: 'What do I doubt?', eg: 'That anyone will pay me' }] },
      { k: 'write', h: 'Now write three', text: 'Keep each one short and true. Describe what you do or what you are learning.', ask: [{ id: 'a1', label: 'About my goal', eg: 'I build my studio one hour at a time', affirm: true }, { id: 'a2', label: 'About what I value', eg: 'I am fully there when I am home', affirm: true }, { id: 'a3', label: 'About my doubt', eg: 'I can ask a fair price and hear the answer', affirm: true }] },
      { k: 'say', h: 'Say all three slowly', from: ['a1', 'a2', 'a3'], times: 1 }],
  },
  {
    id: 'people', no: 64, name: 'Gratitude for People', category: 'love', about: 'Name what you appreciate about the people in your life.', basis: 'A modern gratitude exercise. It trains your attention. Nobody needs to feel thankful for being treated badly.',
    level: 'Beginner', minutes: 4, often: 'Daily', audio: null, goals: ['love', 'family', 'peace'], free: true, done: 'You have noticed someone.',
    steps: [breath(3), { k: 'write', h: 'Someone in your life', ask: [{ id: 'who', label: 'Who?', eg: 'My brother' }, { id: 'what', label: 'What did they do or say that I appreciate?', hint: 'Something exact is better than something grand.', eg: 'He waited with me at the clinic' }] }, act('Tell him so, in one message')],
  },
];

export const TECHNIQUES: Technique[] = [...FIRST, ...MORE].sort((x, y) => x.no - y.no);
const BUILT_IN = [...TECHNIQUES];
/** Adds checked techniques from src/pack.ts. One with a known id takes the place of the built-in one, so a mistake can be corrected. */
export function installTechniques(more: Technique[]) {
  const ids = new Set(more.map((t) => t.id));
  TECHNIQUES.splice(0, TECHNIQUES.length, ...[...BUILT_IN.filter((t) => !ids.has(t.id)), ...more].sort((x, y) => x.no - y.no));
}
export const isNew = (t: Technique, today: string) => !!t.added && t.added <= today && Date.parse(today) - Date.parse(t.added) < 30 * 864e5;

/** The daily ritual and free writing use the same player. They are not counted as techniques. */
export type Run = Pick<Technique, 'id' | 'name' | 'about' | 'steps' | 'plan' | 'free' | 'done' | 'minutes'> & { category: CategoryId };
export const EXTRAS: Run[] = [
  { id: 'morning', name: 'Morning ritual', category: 'intention', about: 'Set your sankalpa, hear an affirmation and picture the day.', minutes: 6, free: true, done: 'Your morning is set. Now go and take that step.',
    steps: [breath(3), { k: 'write', h: 'Set your sankalpa', ask: [{ id: 'vow', label: 'Today I choose to…', eg: 'speak kindly, even when I am rushed' }] }, { k: 'cards', h: 'Your affirmation', text: 'Read it slowly, aloud or in your heart.', n: 1 },
      { k: 'picture', h: 'Picture the day', secs: 20, lines: ['See the first hour of your day.', 'See the moment when your intention will be tested.', 'See yourself keep it, in your own way.'] }, act('Leave ten minutes early, so I am not rushed')] },
  { id: 'evening', name: 'Evening ritual', category: 'write', about: 'Give thanks, look back and let the day go.', minutes: 4, free: true, done: 'The day is complete. Rest well.',
    steps: [breath(3), { k: 'write', h: 'Give thanks', ask: [{ id: 'thanks', label: 'Today I am grateful for…', eg: 'The rain, and tea with my mother' }] }, { k: 'write', h: 'Look back', ask: [{ id: 'learn', label: 'What did today teach me?', eg: 'I need a break at four' }, { id: 'next', label: 'What do I choose for tomorrow?', hint: 'Optional.', optional: true, eg: 'A slower start' }] }] },
  { id: 'free', name: 'A free page', category: 'write', about: 'Write whatever is on your mind.', minutes: 5, free: true, done: 'It is on the page now.',
    steps: [{ k: 'write', h: 'What is on your mind?', long: true, ask: [{ id: 'page', label: 'My page', eg: 'Right now I…' }] }] },
];
export const runOf = (id: string | undefined): Run | undefined => TECHNIQUES.find((t) => t.id === id) ?? EXTRAS.find((t) => t.id === id);
export const techniqueOf = (id: string | undefined) => TECHNIQUES.find((t) => t.id === id);
/** The part of a programme that belongs to day `n`, counted from 1. */
export function dayOf(p: Plan, n: number): Day {
  if (n <= 1) return p.start;
  if (n >= p.days) return p.end;
  if (p.month && n % 30 === 0) return p.month;
  if (p.weekly && n % 7 === 0) return p.weekly;
  return p.each[(n - 2) % p.each.length];
}
export const stepsOf = (r: Run, n = 1): Step[] => (r.plan ? dayOf(r.plan, n).steps : r.steps);
export const asksOf = (r: Run, n = 1): Ask[] => stepsOf(r, n).flatMap((x) => (x.k === 'write' ? x.ask : x.k === 'act' ? [{ id: 'act', label: x.label }] : x.k === 'choose' ? [{ id: x.id, label: x.h }] : []));

/** Used until the person has written their own. */
export const AFFIRMATIONS = ['I am capable of learning and growing.', 'I create opportunities through consistent action.', 'I welcome abundance while making responsible decisions.', 'I build relationships on mutual respect.', 'I have the courage to begin again.', 'I can take the next step without seeing the whole road.', 'I give my best, and I let go of what I cannot control.'];

/** Short passages for self-study, in our own simple words. A new one each day. */
export const PASSAGES: { text: string; source: string }[] = [
  { text: 'You have a claim to the work, never to its fruits. Do not make the fruits your reason to act, and do not cling to doing nothing.', source: 'Bhagavad Gita 2.47' },
  { text: 'Lift yourself by your own self, and do not let yourself sink. You can be your own friend, and you can be your own enemy.', source: 'Bhagavad Gita 6.5' },
  { text: 'A lamp in a windless place does not flicker. So is the mind of one who has gathered it and practises.', source: 'Bhagavad Gita 6.19' },
  { text: 'The restless mind is hard to hold, no doubt. But it can be held, by practice and by letting go.', source: 'Bhagavad Gita 6.35' },
  { text: 'Lead me from the unreal to the real. Lead me from darkness to light. Lead me from death to what does not die.', source: 'Brihadaranyaka Upanishad 1.3.28' },
  { text: 'The mind grows clear through friendliness to the happy, compassion for the suffering, joy in the good, and an even temper towards the rest.', source: 'Yoga Sutra 1.33' },
  { text: 'The good is one thing and the pleasant is another. Both come to a person. The wise look at them closely, and choose the good.', source: 'Katha Upanishad 1.2.2' },
];
