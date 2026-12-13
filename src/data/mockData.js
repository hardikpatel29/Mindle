// Clearly labelled sample data for the Mindle interactive prototype.
// Note: Percentages and counts in Results & Discoveries are labelled as Sample Preview Data.

export const TODAY_EXPERIMENT = {
  id: 'mindle-1',
  number: 1,
  title: 'Mindle #1',
  date: 'December 11, 2026',
  estimatedTime: '60 sec',
  sets: [
    {
      setNumber: 1,
      label: 'Set 1 of 2',
      q1: {
        prompt: 'What comes to your mind when you hear Sunday?',
        hint: "Don't overthink it. Write the first thing that comes to mind.",
        placeholder: 'e.g., coffee, sleeping in, family, monday...',
      },
      q2: {
        prompt: "What word could never come to one's mind when hearing Sunday?",
        hint: "Think outside the obvious. If no one else picked it, you'll be the first.",
        placeholder: 'e.g., tax audit, submarine, dentist...',
      },
      sampleTotal: 1240,
      q1Pool: [
        { keywords: ['coffee', 'morning', 'breakfast', 'tea'], label: 'Coffee & slow mornings', percentage: 34 },
        { keywords: ['family', 'lunch', 'dinner', 'home'], label: 'Family meal', percentage: 21 },
        { keywords: ['monday', 'work', 'scaries', 'dread'], label: 'Monday dread', percentage: 16 },
        { keywords: ['sleep', 'bed', 'nap', 'rest', 'lazy'], label: 'Sleeping in', percentage: 14 },
        { keywords: ['church', 'bells', 'pray'], label: 'Church / quiet bells', percentage: 9 },
      ],
      q2Pool: [
        { keywords: ['tax', 'audit', 'taxes', 'irs'], percentage: 4 },
        { keywords: ['dentist', 'root canal'], percentage: 3 },
        { keywords: ['monday', 'alarm', 'meeting'], percentage: 11 },
        { keywords: ['nightclub', 'club', 'party', 'neon'], percentage: 6 },
      ],
    },
    {
      setNumber: 2,
      label: 'Set 2 of 2',
      q1: {
        prompt: 'What comes to your mind when you hear Midnight?',
        hint: "Don't overthink it. Write the first thing that comes to mind.",
        placeholder: 'e.g., stars, silence, clock, sleep...',
      },
      q2: {
        prompt: "What word could never come to one's mind when hearing Midnight?",
        hint: "Pick something completely out of place—let's see if anyone else beat you to it.",
        placeholder: 'e.g., sunscreen, school bus, lawnmower...',
      },
      sampleTotal: 980,
      q1Pool: [
        { keywords: ['dark', 'night', 'black', 'moon', 'stars'], label: 'Moon & stars', percentage: 31 },
        { keywords: ['sleep', 'bed', 'dream', 'tired'], label: 'Deep sleep', percentage: 24 },
        { keywords: ['clock', '12', 'twelve', 'cinderella'], label: '12:00 / Clock', percentage: 18 },
        { keywords: ['quiet', 'silence', 'calm', 'peace'], label: 'Quiet & silence', percentage: 15 },
      ],
      q2Pool: [
        { keywords: ['sunscreen', 'sun', 'sunlight', 'noon', 'beach'], percentage: 7 },
        { keywords: ['breakfast', 'cereal', 'toast'], percentage: 4 },
        { keywords: ['traffic', 'school', 'bus'], percentage: 3 },
      ],
    },
  ],
};

export const SAMPLE_RESULTS = {
  isSampleData: true,
  label: 'Sample Data · Design Preview',
  title: 'Mindle #1',
  experimentNumber: 1,
  date: 'December 11, 2026',
  commonThoughts: [
    { answer: 'Coffee & slow mornings', percentage: 34, countLabel: 'Sample: 34%', group: ['Morning coffee', 'Espresso', 'Slow breakfast', 'Sleeping in'] },
    { answer: 'Family lunch / dinner', percentage: 21, countLabel: 'Sample: 21%', group: ['Sunday roast', 'Family meal', 'Dinner at home'] },
    { answer: 'Monday dread (Sunday scaries)', percentage: 16, countLabel: 'Sample: 16%', group: ['Work tomorrow', 'Monday anxiety', 'Prep for the week'] },
    { answer: 'Church / quiet bells', percentage: 11, countLabel: 'Sample: 11%', group: ['Church', 'Cathedral bells', 'Morning service'] },
    { answer: 'Laundry & errands', percentage: 9, countLabel: 'Sample: 9%', group: ['Groceries', 'Meal prep', 'Cleaning'] },
  ],
  unexpectedThoughts: [
    { answer: 'Tax audit', frequency: 'Shared by 4% (Sample)', note: 'Surprisingly, several minds went straight to paperwork.' },
    { answer: 'Submarine sonar', frequency: 'Unique in sample', note: 'No other participant in this preview wrote this.' },
    { answer: 'Dentist waiting room', frequency: 'Shared by 3% (Sample)', note: 'A shared anti-Sunday association.' },
    { answer: 'Neon nightclubs', frequency: 'Shared by 6% (Sample)', note: 'The exact opposite of a quiet Sunday.' },
  ],
  surprisingReveal: {
    title: 'The "Monday" Paradox',
    summary:
      'In this sample preview, "Monday" appeared in both questions—16% listed it as the first thing they think of, while 12% listed it as something they actively try never to think of on Sunday.',
  },
};

export const DISCOVERIES_DATA = [
  {
    id: 'disc-1',
    experimentNumber: 41,
    topic: 'Silence',
    category: 'Emotions',
    type: 'common',
    typeLabel: 'Most Common',
    answer: 'Library & snowfall',
    detail: 'Nearly half of sample responses pictured a physical place rather than an absence of sound.',
    sampleStat: '42% (Sample)',
  },
  {
    id: 'disc-2',
    experimentNumber: 40,
    topic: 'Kitchen',
    category: 'Spaces',
    type: 'unexpected',
    typeLabel: 'Unexpected Shared',
    answer: 'Barefoot cold tiles',
    detail: 'Not an appliance or food—a sensory memory shared across dozens of sample answers.',
    sampleStat: '8% (Sample)',
  },
  {
    id: 'disc-3',
    experimentNumber: 39,
    topic: 'Midnight',
    category: 'Time',
    type: 'unusual',
    typeLabel: 'Most Unusual',
    answer: 'Freshly sharpened pencils',
    detail: 'Submitted for Question 2 ("never comes to mind"), yet echoed by two other participants.',
    sampleStat: '2% (Sample)',
  },
  {
    id: 'disc-4',
    experimentNumber: 38,
    topic: 'Train',
    category: 'Motion',
    type: 'common',
    typeLabel: 'Most Common',
    answer: 'Window seat & rain',
    detail: 'People overwhelmingly paired travel with weather rather than destinations.',
    sampleStat: '38% (Sample)',
  },
  {
    id: 'disc-5',
    experimentNumber: 37,
    topic: 'Mirror',
    category: 'Objects',
    type: 'unexpected',
    typeLabel: 'Unexpected Shared',
    answer: 'Fogged glass after a shower',
    detail: 'Appeared in both Q1 and Q2 depending on whether people saw it as routine or obscured.',
    sampleStat: '14% (Sample)',
  },
  {
    id: 'disc-6',
    experimentNumber: 36,
    topic: 'Summer',
    category: 'Seasons',
    type: 'unusual',
    typeLabel: 'Most Unusual',
    answer: 'Velvet winter curtains',
    detail: 'A deliberate contrast chosen in Question 2.',
    sampleStat: '1% (Sample)',
  },
];

export const ARCHIVE_EXPERIMENTS = [
  { date: '2026-12-11', day: 11, number: 42, topic: 'Sunday', status: 'today', resultsAvailable: false },
  { date: '2026-12-10', day: 10, number: 41, topic: 'Silence', status: 'completed', resultsAvailable: true },
  { date: '2026-12-09', day: 9, number: 40, topic: 'Kitchen', status: 'completed', resultsAvailable: true },
  { date: '2026-12-08', day: 8, number: 39, topic: 'Midnight', status: 'missed', resultsAvailable: true },
  { date: '2026-12-07', day: 7, number: 38, topic: 'Train', status: 'completed', resultsAvailable: true },
  { date: '2026-12-06', day: 6, number: 37, topic: 'Mirror', status: 'completed', resultsAvailable: true },
  { date: '2026-12-05', day: 5, number: 36, topic: 'Summer', status: 'missed', resultsAvailable: true },
  { date: '2026-12-04', day: 4, number: 35, topic: 'Paper', status: 'completed', resultsAvailable: true },
  { date: '2026-12-03', day: 3, number: 34, topic: 'Bridge', status: 'completed', resultsAvailable: true },
  { date: '2026-12-12', day: 12, number: 43, topic: 'Reveals tomorrow', status: 'upcoming', resultsAvailable: false },
  { date: '2026-12-13', day: 13, number: 44, topic: 'Reveals soon', status: 'upcoming', resultsAvailable: false },
];

export const INITIAL_USER = {
  name: 'Alex Rivera',
  username: 'arivera',
  email: 'alex@mindle.app',
  joinDate: 'November 2026',
  streak: 4,
  totalCompleted: 14,
  bio: 'Curious about everyday associations and quiet Sunday mornings.',
  history: [
    { number: 41, date: 'Dec 10', topic: 'Silence', q1: 'Snowfall at dusk', q2: 'A marching band' },
    { number: 40, date: 'Dec 09', topic: 'Kitchen', q1: 'Warm bread', q2: 'Iceberg' },
    { number: 38, date: 'Dec 07', topic: 'Train', q1: 'Window seat', q2: 'Rollercoaster' },
  ],
  viewedDiscoveries: ['Silence — Library & snowfall', 'Kitchen — Barefoot cold tiles'],
};
