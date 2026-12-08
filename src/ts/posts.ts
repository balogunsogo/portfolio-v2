export interface Post {
  slug: string;
  title: string;
  description: string;
  published: string;
  readingMinutes: number;
  hidden?: boolean;
}

export const posts: readonly Post[] = [
  {
    slug: 'what-if-my-entire-year-had-a-wrapped',
    title: 'What If My Entire Year Had a Wrapped?',
    description: 'Bringing the fragments of my year together, and having some fun building the experience.',
    published: '2026-12-08',
    readingMinutes: 6, // 1,267 words of body copy, at about 200 words a minute.
  },
  {
    slug: 'metrics-not-just-for-metrics-sake',
    title: 'Metrics, Not Just for Metrics’ Sake',
    description: 'Why I built JobTrackr’s Insights module, and what I actually want to learn from the numbers.',
    published: '2026-11-30',
    readingMinutes: 5, // 968 words of body copy, at about 200 words a minute.
  },
  {
    slug: 'the-challenge-of-explaining-what-i-do',
    title: 'The Challenge of Explaining What I Do',
    description: 'On starting in design, finding my way into software engineering, and trying to fit it all into one job title.',
    published: '2026-11-20',
    readingMinutes: 2, // 481 words of body copy, at about 200 words a minute.
  },
  {
    slug: 'making-a-fighting-game-feel-right-in-the-browser',
    title: 'Making a Fighting Game Feel Right in the Browser',
    description: 'How $100 in expiring Claude credits turned into DOJANG, a playable 3D Taekwondo game, and the iterations that followed.',
    published: '2026-11-14',
    readingMinutes: 9, // 1,786 words of body copy, at about 200 words a minute.
  },
  {
    slug: 'building-job-url-extraction-into-jobtrackr',
    title: 'Building Job URL Extraction into JobTrackr',
    description: 'How a small improvement to adding job applications turned into a series of product decisions, engineering challenges, and lessons from shipping.',
    published: '2026-11-08',
    readingMinutes: 10, // 1,948 words of body copy, at about 200 words a minute.
  },
  {
    slug: 'space-between-design-and-engineering',
    title: 'The Space Between Design and Engineering',
    description: 'Some thoughts on how learning to build software changed the way I think about design.',
    published: '2026-11-04',
    readingMinutes: 6, // 1,173 words of body copy, at about 200 words a minute.
  },
];

export const shownPosts = posts
  .filter((post) => !post.hidden)
  .sort((a, b) => b.published.localeCompare(a.published));

export function formatPostDate(iso: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC',
  }).format(new Date(iso));
}
