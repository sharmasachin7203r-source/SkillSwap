import type { Member, SkillOffer, StoreState, TimeSlot } from './types';

export const STARTING_CREDITS = 10;

export const DEMO_MEMBERS: Member[] = [
  { id: 'aarav', name: 'Aarav', headline: 'Full-Stack Engineer & Python Mentor' },
  { id: 'meera', name: 'Meera', headline: 'Product Designer & Figma Systems Lead' },
  { id: 'kabir', name: 'Kabir', headline: 'Acoustic Guitarist & Music Theory Coach' },
  { id: 'sana', name: 'Sana', headline: 'Polyglot & Academic Writing Tutor' },
  { id: 'dev', name: 'Dev', headline: 'Data Science & Calculus Instructor' },
];

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

interface SeedOfferTemplate {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillOffer['category'];
  level: SkillOffer['level'];
  duration: SkillOffer['duration'];
  cost: number;
  avgRating: number;
  ratingsCount: number;
  slotOffsetsMs: number[];
}

export function createSeedState(now: number = Date.now()): StoreState {
  const memberMap = new Map(DEMO_MEMBERS.map((m) => [m.id, m]));

  const templates: SeedOfferTemplate[] = [
    {
      id: 'offer-react-hooks',
      title: 'React Hooks & State Architecture Clinic',
      description: 'Debug real component state trees, custom hooks, and effect lifecycles in 1-on-1 code review.',
      mentorId: 'aarav',
      category: 'Programming',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      avgRating: 4.9,
      ratingsCount: 14,
      slotOffsetsMs: [45 * MINUTE, 4 * HOUR, 1 * DAY + 3 * HOUR, 3 * DAY + 2 * HOUR],
    },
    {
      id: 'offer-python-scripts',
      title: 'Python Automation & CLI Scripting',
      description: 'Build clean file parsers, API fetchers, and automated workflows from scratch.',
      mentorId: 'aarav',
      category: 'Programming',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      avgRating: 4.7,
      ratingsCount: 9,
      slotOffsetsMs: [2 * MINUTE, 90 * MINUTE, 5 * HOUR, 2 * DAY + 4 * HOUR],
    },
    {
      id: 'offer-git-workflows',
      title: 'Git Rebase, Branching & PR Hygiene',
      description: 'Resolve merge conflicts cleanly and master interactive rebasing without panic.',
      mentorId: 'aarav',
      category: 'Programming',
      level: 'Intermediate',
      duration: 30,
      cost: 1,
      avgRating: 4.8,
      ratingsCount: 6,
      slotOffsetsMs: [6 * HOUR, 2 * DAY + 1 * HOUR, 4 * DAY + 5 * HOUR],
    },
    {
      id: 'offer-figma-tokens',
      title: 'Figma Auto-Layout & Design Tokens',
      description: 'Structure responsive component libraries that scale cleanly across mobile and desktop.',
      mentorId: 'meera',
      category: 'Design',
      level: 'Intermediate',
      duration: 60,
      cost: 4,
      avgRating: 5.0,
      ratingsCount: 11,
      slotOffsetsMs: [70 * MINUTE, 6 * HOUR, 1 * DAY + 6 * HOUR, 4 * DAY],
    },
    {
      id: 'offer-ux-critique',
      title: 'Portfolio & Landing Page UX Critique',
      description: 'Live teardown of hierarchy, spacing, typography, and conversion flow on your project.',
      mentorId: 'meera',
      category: 'Design',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      avgRating: 4.6,
      ratingsCount: 8,
      slotOffsetsMs: [-20 * MINUTE, 3 * HOUR, 2 * DAY + 2 * HOUR],
    },
    {
      id: 'offer-motion-design',
      title: 'Micro-Interactions & UI Motion Principles',
      description: 'Choreograph crisp easing curves and purposeful state transitions for web interfaces.',
      mentorId: 'meera',
      category: 'Design',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      avgRating: 4.9,
      ratingsCount: 7,
      slotOffsetsMs: [8 * HOUR, 3 * DAY + 4 * HOUR, 5 * DAY + 2 * HOUR],
    },
    {
      id: 'offer-fingerstyle-guitar',
      title: 'Acoustic Fingerstyle Basics & Rhythm',
      description: 'Learn alternating bass patterns, clean chord transitions, and thumb independence.',
      mentorId: 'kabir',
      category: 'Music',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      avgRating: 4.8,
      ratingsCount: 12,
      slotOffsetsMs: [55 * MINUTE, 4 * HOUR, 1 * DAY + 5 * HOUR, 3 * DAY + 6 * HOUR],
    },
    {
      id: 'offer-music-theory',
      title: 'Chord Progressions & Songwriting Harmony',
      description: 'Understand modal interchange, seventh chords, and writing memorable progressions.',
      mentorId: 'kabir',
      category: 'Music',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      avgRating: 4.7,
      ratingsCount: 10,
      slotOffsetsMs: [5 * HOUR, 2 * DAY + 3 * HOUR, 5 * DAY + 1 * HOUR],
    },
    {
      id: 'offer-ear-training',
      title: 'Interval Ear Training & Improvisation',
      description: 'Recognize intervals by ear and solo over backing tracks with melodic phrasing.',
      mentorId: 'kabir',
      category: 'Music',
      level: 'Advanced',
      duration: 60,
      cost: 4,
      avgRating: 4.5,
      ratingsCount: 4,
      slotOffsetsMs: [-35 * MINUTE], // 0 future open slots -> demonstrates "Fully Booked" badge immediately
    },
    {
      id: 'offer-spanish-conv',
      title: 'Conversational Spanish for Travel & Work',
      description: 'Practice natural everyday dialogues, verb tenses, and pronunciation confidence.',
      mentorId: 'sana',
      category: 'Languages',
      level: 'Beginner',
      duration: 30,
      cost: 2,
      avgRating: 4.9,
      ratingsCount: 15,
      slotOffsetsMs: [80 * MINUTE, 4 * HOUR, 1 * DAY + 2 * HOUR, 4 * DAY + 3 * HOUR],
    },
    {
      id: 'offer-japanese-kana',
      title: 'Japanese Hiragana & Essential Grammar',
      description: 'Read basic scripts fluently and build polite everyday sentence structures.',
      mentorId: 'sana',
      category: 'Languages',
      level: 'Beginner',
      duration: 60,
      cost: 3,
      avgRating: 4.8,
      ratingsCount: 9,
      slotOffsetsMs: [3 * MINUTE, 7 * HOUR, 2 * DAY + 6 * HOUR, 6 * DAY],
    },
    {
      id: 'offer-academic-writing',
      title: 'Research Paper Structure & Editing',
      description: 'Sharpen thesis clarity, argument flow, and concise academic prose.',
      mentorId: 'sana',
      category: 'Academics',
      level: 'Intermediate',
      duration: 60,
      cost: 3,
      avgRating: 4.7,
      ratingsCount: 11,
      slotOffsetsMs: [100 * MINUTE, 1 * DAY + 4 * HOUR, 3 * DAY + 5 * HOUR],
    },
    {
      id: 'offer-calculus-prep',
      title: 'Multivariable Calculus & Limits Workshop',
      description: 'Step through partial derivatives, gradients, and integration intuition with worked problems.',
      mentorId: 'dev',
      category: 'Academics',
      level: 'Intermediate',
      duration: 60,
      cost: 4,
      avgRating: 4.9,
      ratingsCount: 13,
      slotOffsetsMs: [65 * MINUTE, 5 * HOUR, 2 * DAY + 1 * HOUR, 5 * DAY + 4 * HOUR],
    },
    {
      id: 'offer-sql-analytics',
      title: 'SQL Window Functions & Query Tuning',
      description: 'Master CTEs, ranking functions, and execution plan debugging on real datasets.',
      mentorId: 'dev',
      category: 'Programming',
      level: 'Advanced',
      duration: 60,
      cost: 5,
      avgRating: 4.9,
      ratingsCount: 10,
      slotOffsetsMs: [9 * HOUR, 1 * DAY + 7 * HOUR, 4 * DAY + 1 * HOUR],
    },
    {
      id: 'offer-linear-algebra',
      title: 'Linear Algebra Intuition for ML',
      description: 'Connect eigenvalues, projections, and matrix decompositions to real ML models.',
      mentorId: 'dev',
      category: 'Academics',
      level: 'Advanced',
      duration: 30,
      cost: 3,
      avgRating: 4.6,
      ratingsCount: 5,
      slotOffsetsMs: [3 * HOUR, 2 * DAY + 5 * HOUR, 6 * DAY + 2 * HOUR],
    },
  ];

  const offers: SkillOffer[] = [];
  const slots: TimeSlot[] = [];

  templates.forEach((tpl, index) => {
    const mentor = memberMap.get(tpl.mentorId)!;
    const ratingSum = Math.round(tpl.avgRating * tpl.ratingsCount * 10) / 10;

    offers.push({
      id: tpl.id,
      title: tpl.title,
      description: tpl.description,
      mentorId: mentor.id,
      mentorName: mentor.name,
      category: tpl.category,
      level: tpl.level,
      duration: tpl.duration,
      cost: tpl.cost,
      ratingSum,
      ratingsCount: tpl.ratingsCount,
      createdAt: now - (15 - index) * HOUR,
    });

    tpl.slotOffsetsMs.forEach((offsetMs, slotIdx) => {
      // Align seconds cleanly to zero for offsets >= 5 min so slots read crisply
      const rawTime = now + offsetMs;
      const startTime =
        Math.abs(offsetMs) >= 5 * MINUTE
          ? Math.round(rawTime / MINUTE) * MINUTE
          : rawTime;

      slots.push({
        id: `${tpl.id}-slot-${slotIdx + 1}`,
        offerId: tpl.id,
        startTime,
        bookedBookingId: null,
      });
    });
  });

  return {
    version: 1,
    selectedMemberId: DEMO_MEMBERS[0].id,
    members: [...DEMO_MEMBERS],
    offers,
    slots,
    bookings: [],
    ledger: [],
    blockedDates: {},
  };
}
