// Static content for the morning pages. It ships in the bundle, so it works offline and needs no table.

/**
 * The owner's affirmations. The first ten are modern paraphrases inspired by Meditations, not Marcus Aurelius's exact
 * words; the rest are short quotes the owner collected. No author names, so the splash shows just the words.
 */
export const AFFIRMATIONS = [
  'I have power over my mind, not outside events. My peace depends on how I interpret and respond to what happens.',
  'I am rising to do the work of a human being. I will act with purpose and discipline rather than stay stuck in comfort or intention.',
  'Today I will focus only on what is necessary. I will let go of noise, distractions, and needless worry.',
  'What stands in the way becomes the way. Obstacles give me a chance to practice patience, courage, and problem-solving.',
  'The happiness of my life depends on the quality of my thoughts. I will guide my inner dialogue toward clarity, reason, and calm.',
  'Everything I hear is an opinion, not a fact. I will pause before reacting to criticism, rumors, or assumptions.',
  'I will be tolerant with others and strict with myself. Difficult people often act from ignorance, so I will respond with patience rather than anger.',
  'The best revenge is not to be like my enemy. I will protect my character and refuse to mirror cruelty or pettiness.',
  'Today is not owed to me. Because my time is limited, I will treat this day as a gift and use it well.',
  'I will stand like a rock against crashing waves. Change and chaos are natural, and my core principles can stay steady.',
  'The confidence you’re looking for will actually come from dissolving the ego.',
  'If you see beauty in something, don’t wait for others to agree.',
  'Don’t ruin a good today by thinking about a bad yesterday. Let it go.',
  'Don’t let their opinions ruin your passions.',
  'Regretting doing something is better than regretting not doing it.',
  'A man who lacks purpose distracts himself with pleasure.',
  'The tree that wants to reach heaven must first send its roots to hell.',
  'Discipline is the art of not betraying yourself.',
  'Unless you learn to face your own shadows, you will keep seeing them in others.',
  'We romanticize the stars, but forget the dark is what made them visible.',
  'If the world refuses to give you wings, grow your own.',
]

export interface SevenHabit {
  n: number
  name: string
  summary: string
  practice: string
  /** Prefilled name when adding it as a habit. */
  habit: string
}

/** Original summaries (never the book's wording), grouped as the book orders them: self, others, renewal. */
export const SEVEN_HABITS: { group: string; note: string; habits: SevenHabit[] }[] = [
  {
    group: 'Leading yourself',
    note: 'Habits 1–3 build the independence everything else rests on.',
    habits: [
      {
        n: 1,
        name: 'Be proactive',
        summary:
          'Between what happens and what you do, there is a choice. Spend your energy on what you can influence, and keep the small promises you make to yourself.',
        practice: 'When you hear yourself say “I have to” or “they made me”, name one step that is in your hands.',
        habit: 'Keep one promise to myself',
      },
      {
        n: 2,
        name: 'Begin with the end in mind',
        summary:
          'Decide what a good result looks like before you start, whether it is a day, a project or a life. Busy progress in the wrong direction is still the wrong direction.',
        practice: 'Before the day starts, write down the one result that would make it count.',
        habit: 'Write down today’s one result',
      },
      {
        n: 3,
        name: 'Put first things first',
        summary:
          'Make room for what matters but never shouts: planning, health, relationships and learning. Saying no gets easier when you have a bigger yes.',
        practice: 'Plan the week once, placing the important things first, then adjust day by day.',
        habit: 'Plan my week',
      },
    ],
  },
  {
    group: 'Working with others',
    note: 'Habits 4–6 turn trust into results you can’t reach alone.',
    habits: [
      {
        n: 4,
        name: 'Think win/win',
        summary:
          'Look for an outcome that is good for both sides, or agree kindly not to go ahead. It takes courage to state your view and care to weigh theirs.',
        practice: 'Before a hard conversation, write what a good result looks like for the other person.',
        habit: 'Write their side before a hard talk',
      },
      {
        n: 5,
        name: 'Seek first to understand, then to be understood',
        summary:
          'Most of us listen while preparing our reply. Listen until you can say back what the other person means and feels, then explain your side.',
        practice: 'In one conversation today, restate the other person’s point before you answer.',
        habit: 'Listen first in one conversation',
      },
      {
        n: 6,
        name: 'Synergize',
        summary:
          'Differences are raw material, not a threat. When two views clash, look for a third option that is better than either.',
        practice: 'Ask someone who disagrees with you what they see that you don’t.',
        habit: 'Ask for a view different from mine',
      },
    ],
  },
  {
    group: 'Renewal',
    note: 'Habit 7 keeps the person doing all of this in good shape.',
    habits: [
      {
        n: 7,
        name: 'Sharpen the saw',
        summary:
          'Look after body, mind, relationships and spirit. They hold each other up, so neglecting one slowly drains the rest.',
        practice: 'Plan one small renewing activity for each of the four areas this week.',
        habit: 'Daily time for body, mind and spirit',
      },
    ],
  },
]

const LAST_KEY = 'kaizen.affirmation.last'

/** A random affirmation index, never the one shown last time. */
export const pickAffirmation = (last: number | null, random = Math.random) => {
  const valid = last !== null && last >= 0 && last < AFFIRMATIONS.length
  const i = Math.floor(random() * (AFFIRMATIONS.length - (valid ? 1 : 0)))
  return valid && i >= last ? i + 1 : i
}

/** Picks the next affirmation and remembers it, so the next opening shows a different one. */
export const nextAffirmation = () => {
  try {
    const raw = localStorage.getItem(LAST_KEY)
    const i = pickAffirmation(raw === null ? null : Number(raw))
    localStorage.setItem(LAST_KEY, String(i))
    return i
  } catch {
    return pickAffirmation(null)
  }
}

/** Long enough to read at a calm pace: 0.3 s a word, never under 3 s. A tap skips it anyway. */
export const readMs = (text: string) => Math.max(3000, text.split(/\s+/).length * 300)
