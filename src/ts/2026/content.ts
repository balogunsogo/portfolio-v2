// Every word, figure and date on the 2026 page, typed per chapter. The HTML holds structure
// and a no-JS copy of the first state; the chapter controllers render from this module.
// A figure used in more than one place is stored once and derived (see "Derived figures").
// Copy comes from docs/handoff/2026-wrapped/reference/canvas/*.dc.html. Snapshot wording
// ("at the Nov 11 snapshot", "as of Nov 11") is part of the copy: keep it as written.

export type ChapterId =
  | 'opening' | 'music' | 'watching' | 'screen' | 'fitness'
  | 'built' | 'work' | 'writing' | 'rabbit-holes' | 'closing';

export interface MetaRow { k: string; v: string }
export interface Link { label: string; href: string; external: boolean }
export interface TextBlock { label: string; heading: string; body: string[]; tldrHides: 'body' | 'block' }

const SITE = 'https://www.balogunoluwasogo.com';
const TIKTOK = 'https://www.tiktok.com/@balogun_sogo';
const INSTAGRAM = 'https://www.instagram.com/balogunoluwasogo';

// ---------- shell ----------

export interface Chapter { id: ChapterId; label: string; next: string }

export const chapters: Chapter[] = [
  { id: 'opening', label: 'Opening', next: '' },
  { id: 'music', label: 'Music', next: '#FF6A2A' },
  { id: 'watching', label: 'Watching', next: '#1531F5' },
  { id: 'screen', label: 'Film & TV', next: '#F6C44A' },
  { id: 'fitness', label: 'Fitness & sports', next: '#D23A22' },
  { id: 'built', label: 'Things I built', next: '#8FB51F' },
  { id: 'work', label: 'Work & learning', next: '#111110' },
  { id: 'writing', label: 'Writing', next: '#B5B2AA' },
  { id: 'rabbit-holes', label: 'Rabbit holes', next: '#A9B8FF' },
  { id: 'closing', label: 'Recap', next: '#111110' },
];

export const site = {
  name: 'Balogun Oluwasogo',
  year: '2026',
  title: '2026, in retrospect',
  tagline: 'A few things I built, a few things I watched, and quite a lot of Asake.',
  url: 'https://2026.balogunoluwasogo.com/',
  copyLink: 'Copy link',
  linkCopied: 'Link copied',
  place: 'Lagos, Nigeria',
  asOfLabel: 'Numbers as of',
  footLinks: [
    { label: 'Portfolio', href: SITE, external: true },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/sogobalogun/', external: true },
    { label: 'GitHub', href: 'https://github.com/balogunsogo', external: true },
    { label: 'Contra', href: 'https://contra.com/balogun_oluwasogo', external: true },
  ] as Link[],
};

// ---------- 01 music ----------

export interface Track { name: string; by: string; meta: string }
export type MusicPlatform = 'spotify' | 'ytm';
export type MusicList = 'artists' | 'songs' | 'albums';

const spotifyMinutes = 35865;
const asakeMinutes = 4350;

export const music = {
  title: 'Music',
  sub: 'Quite a lot of Asake.',
  meta: [
    { k: 'Sources', v: 'Spotify, YouTube Music' },
    { k: 'Top artist', v: 'Asake, on both' },
    { k: 'Top song', v: 'Back Outside, 157 plays' },
    { k: 'First play', v: 'Jan 1, Blacka Rhythm' },
  ] as MetaRow[],
  spotifyMinutes,
  asakeMinutes,
  topSong: { name: 'Back Outside', plays: 157 },
  timeLabel: 'Spotify listening time',
  units: [
    { key: 'min', label: 'Minutes', unit: 'minutes on Spotify' },
    { key: 'h', label: 'Hours', unit: 'hours and minutes on Spotify' },
    { key: 'd', label: 'Days', unit: 'days, hours and minutes, back to back' },
  ] as const,
  gridLead: `Asake got ${asakeMinutes.toLocaleString('en-US')} of them.`,
  gridAria: '100 squares, 12 highlighted: Asake is about 12% of my Spotify minutes',
  gridNote: 'Top 0.5% of Asake listeners, no. 126,825.',
  twoApps: { label: 'Two apps', heading: 'Counted separately, on purpose.', body: ['I listen on both Spotify and YouTube Music, so I’ve kept their numbers apart. Asake and BNXN came out on top on both anyway.'], tldrHides: 'block' } as TextBlock,
  deckHint: 'Tap a row, or drag the record to scrub',
  deckCaption: 'Each pick opens the track on the platform you’re viewing first, with the others beside it. Play counts only appear where the apps showed them.',
  platforms: { spotify: 'Spotify', ytm: 'YouTube Music' } as Record<MusicPlatform, string>,
  lists: { artists: 'Artists', songs: 'Songs', albums: 'Albums' } as Record<MusicList, string>,
  data: {
    spotify: {
      artists: [
        { name: 'Asake', by: '', meta: '4,350 minutes · top 0.5% of listeners' },
        { name: 'BNXN', by: '', meta: '' }, { name: 'Seyi Vibez', by: '', meta: '' },
        { name: 'Omah Lay', by: '', meta: '' }, { name: 'Victony', by: '', meta: '' },
      ],
      songs: [
        { name: 'Back Outside', by: 'BNXN, Sarz', meta: '157 plays' },
        { name: 'Ordinary Things', by: 'Victony', meta: '' },
        { name: 'Jogodo', by: 'Wizkid, Asake', meta: '' },
        { name: 'Tornado', by: 'Ayra Starr', meta: '' },
        { name: 'WORSHIP', by: 'Asake, DJ Snake', meta: '' },
      ],
      albums: [
        { name: 'M$NEY', by: '', meta: '' }, { name: 'CLARITY OF MIND', by: '', meta: '' },
        { name: 'M$NEY Live in London', by: '', meta: '' }, { name: 'Work of Art', by: '', meta: '' },
        { name: 'Starrgirl', by: '', meta: '' },
      ],
    },
    ytm: {
      artists: [
        { name: 'Asake', by: '', meta: '210 minutes · played on 23 days · moved up' },
        { name: 'BNXN fka Buju', by: '', meta: 'Moved down' }, { name: 'Omah Lay', by: '', meta: '' },
        { name: 'Victony', by: '', meta: '' }, { name: 'Ayra Starr', by: '', meta: '' },
      ],
      songs: [
        { name: 'COPING MECHANISM', by: 'Omah Lay and ELMAH', meta: '34 minutes' },
        { name: 'Aimoye', by: 'Kayode', meta: '' },
        { name: 'WORSHIP', by: 'Asake and DJ Snake', meta: '' },
        { name: 'Fi Kan We Kan', by: 'BNXN and Rema', meta: '' },
        { name: 'Buju - Italy (Refix) ft Blaq Diamond', by: 'BNXN fka Buju', meta: '' },
      ],
    },
  } as { spotify: Record<MusicList, Track[]>; ytm: Record<'artists' | 'songs', Track[]> },
  /** Placeholder art colour per name, used where no real artwork is known. */
  colors: {
    'Asake': '#FF6A2A', 'BNXN': '#E8C34A', 'BNXN fka Buju': '#E8C34A', 'Seyi Vibez': '#8FDCBE', 'Omah Lay': '#A9B8FF', 'Victony': '#FF9BB3', 'Ayra Starr': '#FFB8C8',
    'Back Outside': '#E8C34A', 'Ordinary Things': '#D9B8A8', 'Jogodo': '#8FDCBE', 'Tornado': '#A9B8FF', 'WORSHIP': '#FF6A2A',
    'COPING MECHANISM': '#A9B8FF', 'Aimoye': '#8FDCBE', 'Fi Kan We Kan': '#E8C34A', 'Buju - Italy (Refix) ft Blaq Diamond': '#FF9BB3',
    'M$NEY': '#FF6A2A', 'CLARITY OF MIND': '#F7E6DA', 'M$NEY Live in London': '#FF9A6B', 'Work of Art': '#D9B8A8', 'Starrgirl': '#FFB8C8',
  } as Record<string, string>,
  artShades: ['#2A1A4A', '#0E3B3A', '#4A1219', '#3A2A10', '#1A2A4A', '#3B0E2E'],
  facts: {
    spotify: [
      { v: '234', l: 'genres' }, { v: '300', l: 'artists played for the first time' }, { v: '1,327', l: 'artists in total' },
      { v: '3,389', l: 'songs' }, { v: '20', l: 'Spotify listening age' },
    ],
    ytm: [
      { v: '1,755', l: 'minutes, or 29h 15m' }, { v: '216', l: 'artists' }, { v: '3 days', l: 'longest streak' }, { v: '23', l: 'days I played Asake' },
    ],
  },
  /** The 100-square grid: the first 12 squares are Asake records, the rest everyone else. */
  gridAsake: [['M$NEY', '#FF6A2A'], ['WORSHIP', '#FF8F3F'], ['Jogodo', '#E8552A'], ['Work of Art', '#FFB15C'], ['M$NEY Live in London', '#D9471F']] as [string, string][],
  gridOthers: [
    ['Back Outside', 'BNXN, Sarz', '#8C6F2E'], ['Fi Kan We Kan', 'BNXN, Rema', '#6F5A2A'], ['Ordinary Things', 'Victony', '#7A5A55'],
    ['Tornado', 'Ayra Starr', '#6E5A7E'], ['Starrgirl', 'Ayra Starr', '#8A5A6A'], ['CLARITY OF MIND', 'Omah Lay', '#4E5A7A'],
    ['COPING MECHANISM', 'Omah Lay, ELMAH', '#3E4A6A'], ['Blacka Rhythm', 'Seyi Vibez', '#3F6A5C'], ['Aimoye', 'Kayode', '#556B4A'],
  ] as [string, string, string][],
  genres: { label: 'Genres', heading: 'Mostly Afrobeats, wherever I listened.', body: ['Spotify only gives a ranking, out of 234 genres. YouTube Music gives shares, so that one gets a bar. Tap a segment.'], tldrHides: 'body' } as TextBlock,
  ladderLabel: 'Spotify, ranked',
  ladder: ['Afrobeats', 'Pop Rap', 'Art Pop', 'Score', 'Trap Soul'],
  shareLabel: 'YouTube Music, by share',
  shareAria: 'YouTube Music genre shares',
  shares: [['Afrobeats', 62], ['Nigerian Street Music', 9], ['Hip hop', 5], ['Pop', 4], ['Afroswing', 4], ['Everything else', 16]] as [string, number][],
  shareColors: ['#111110', '#65635D', '#95979B', '#B5B2AA', '#D9D7D0', '#ECEBE6'],
  shareNote: 'Afrobeats 62 · Nigerian Street Music 9 · Hip hop 5 · Pop 4 · Afroswing 4 · everything else 16',
  compareText: { label: 'Top five artists, side by side', heading: 'Both apps agree on the top two.', body: ['After that they drift. Seyi Vibez only shows up on Spotify, Ayra Starr only on YouTube Music, and the top songs don’t match at all.'], tldrHides: 'body' } as TextBlock,
  compareCaption: 'Top five artists on each platform',
  compareHead: ['Artist', 'Spotify', 'YouTube Music'],
  /** [artist, Spotify rank, YouTube Music rank]; 0 means not in that top five. */
  compare: [['Asake', 1, 1], ['BNXN', 2, 2], ['Seyi Vibez', 3, 0], ['Omah Lay', 4, 3], ['Victony', 5, 4], ['Ayra Starr', 0, 5]] as [string, number, number][],
  albumsLabel: 'Top albums on Spotify',
  albumColors: [['#FF6A2A', '#22090C'], ['#F7E6DA', '#22090C'], ['#4A1219', '#F7E6DA'], ['#C98B74', '#22090C'], ['#FFB8C8', '#22090C']] as [string, string][],
  albumsCaption: 'Hover or tap a sleeve to pull the record out.',
  /** The 30-second preview player on the record (media-prompts/01). */
  player: {
    label: (title: string, artist: string): string => (artist ? `Play preview of ${title} by ${artist}` : `Play preview of ${title}`),
    playing: 'Playing',
    paused: 'Paused',
    unavailable: 'Preview unavailable',
    attribution: 'Previews and artwork from Apple Music',
    photo: 'Photo:',
  },
  rightNow: {
    label: 'Right now',
    heading: 'For what I’m playing today, there’s a thing I built.',
    link: { label: 'Spotify Now Playing ↗', href: 'https://now-playing.balogunoluwasogo.com/', external: true } as Link,
    after: ' shows my current track, live. It has nothing to do with these Wrapped numbers. It’s in ',
    chapterLink: 'chapter 05',
  },
};

// ---------- 02 watching ----------

export interface Channel { name: string; top: boolean; url: string }
export interface Era { month: number; title: string; items: string[] }

export const watching = {
  title: 'Watching',
  sub: 'Apparently, I like knowing how things work. Especially phones and visual effects.',
  meta: [
    { k: 'Source', v: 'YouTube recap' },
    { k: 'Most watched', v: 'Marques Brownlee' },
    { k: 'Standing', v: 'Top 0.2% of his viewers' },
    { k: 'Top interest', v: 'Visual effects breakdowns' },
  ] as MetaRow[],
  // Cruise and Orion Taraban link to a search until the author supplies their handles.
  channels: [
    { name: 'Marques Brownlee', top: true, url: 'https://www.youtube.com/@mkbhd' },
    { name: 'Corridor Crew', top: false, url: 'https://www.youtube.com/@CorridorCrew' },
    { name: 'Cruise', top: false, url: 'https://www.youtube.com/results?search_query=Cruise+channel' },
    { name: 'Mrwhosetheboss', top: false, url: 'https://www.youtube.com/@Mrwhosetheboss' },
    { name: 'Orion Taraban', top: false, url: 'https://www.youtube.com/results?search_query=Orion+Taraban' },
  ] as Channel[],
  videoSlot: (name: string): string => `${name}’s top videos play here on the live site`,
  badge: 'Top 0.2% of viewers',
  openChannel: 'Open the channel on YouTube ↗',
  tvCaption: 'Viewing recap.',
  interestsLabel: 'Top interests',
  interests: ['Visual effects breakdowns', 'Smartphone reviews', 'Modern dating dynamics', 'Software engineering', 'Superhero cinematic universes'],
  eras: { label: 'Eras', heading: 'YouTube says I had four eras.', body: ['Its word, not mine. Drag across the year and it snaps to the nearest one.'], tldrHides: 'body' } as TextBlock,
  eraList: [
    { month: 1, title: 'Web design side quest', items: ['Freelance client strategies', 'UX portfolio tips'] },
    { month: 3, title: 'Invincible deep dive', items: ['Season 4 lore', 'Viltrumite power scaling'] },
    { month: 6, title: 'Warhammer 40K era', items: ['Space Marine tactics'] },
    { month: 8, title: 'Smartphone upgrade season', items: ['Pixel 11 performance', 'iPhone Duo features'] },
  ] as Era[],
  rhythm: { label: 'Daily rhythm', heading: 'What a day of it looked like.', body: ['It’s {slot} in Lagos right now.'], tldrHides: 'body' } as TextBlock,
  slots: [['Morning', 'Tech news and software workflows'], ['Afternoon', 'Design tutorials and fitness tips'], ['Night', 'Cinema analysis and funny shorts']] as [string, string][],
  now: 'Now',
  quizText: { label: 'Two quiz questions YouTube asked me', heading: 'Your turn. Guess.', body: [], tldrHides: 'body' } as TextBlock,
  quiz: [
    { q: 'Early in 2026, which brand ran my tech watch history?', opts: ['Apple', 'Google', 'Samsung'], a: 1 },
    { q: 'Which recurring series was a staple of my VFX deep dives?', opts: ['VFX Artists React', 'Honest Trailers', 'Tech Hot Takes'], a: 0 },
  ],
  quizIdle: 'Pick one.',
  quizRight: 'Right. ',
  quizWrong: 'Not quite. ',
  quizAnswer: (a: string): string => `It was ${a}.`,
};

// ---------- 03 film & tv ----------

export type Genre = 'anime' | 'scifi' | 'heroes' | 'crime' | 'other';
export interface Title { title: string; tag: Genre; sources: string[]; lib: boolean; nf: boolean }

const library: [string, Genre][] = [
  ['Solo Leveling', 'anime'], ['Jujutsu Kaisen', 'anime'], ['Severance', 'scifi'], ['Dark Matter', 'scifi'],
  ['Common Side Effects', 'anime'], ['Atlanta', 'other'], ['Wonder Man', 'heroes'], ['Agatha All Along', 'heroes'],
  ['A Knight of the Seven Kingdoms', 'other'], ['Daredevil: Born Again', 'heroes'], ['The Boys', 'heroes'], ['The Gorge', 'scifi'],
  ['Mortal Kombat II', 'other'], ['The Wild Robot', 'anime'], ['Crime 101', 'crime'], ['Margin Call', 'crime'],
  ['Project Hail Mary', 'scifi'], ['The Gentlemen', 'crime'], ['F1: The Movie', 'other'], ['Dune: Part Two', 'scifi'],
  ['Star Wars: The Mandalorian and Grogu', 'scifi'], ['Marty Supreme', 'other'], ['Obsession', 'other'], ['The Big Short', 'crime'],
  ['Wolfs', 'crime'], ['Dune', 'scifi'], ['The Summit of the Gods', 'anime'], ['Jerry Maguire', 'other'],
];
const netflix: [string, Genre, string][] = [
  ['The Mentalist', 'crime', 'Netflix · continue watching'], ['The Gentlemen', 'crime', 'Netflix · continue watching'],
  ['Jujutsu Kaisen', 'anime', 'Netflix · liked'], ['GOAT', 'other', 'Netflix · liked'], ['Swapped', 'other', 'Netflix · liked'],
  ['Furiosa: A Mad Max Saga', 'scifi', 'Netflix · liked'], ['Troll 2', 'other', 'Netflix · liked'], ['War Machine', 'other', 'Netflix · liked'],
  ['His & Hers', 'other', 'Netflix · liked'], ['Splinter Cell: Deathwatch', 'anime', 'Netflix · liked'], ['Vinland Saga', 'anime', 'Netflix · liked'],
  ['No Country for Old Men', 'crime', 'Netflix · liked'], ['The Diplomat', 'other', 'Netflix · liked'],
];

/** Library titles in library order, then Netflix-only titles; shared titles merge their sources. */
function mergeTitles(): Title[] {
  const map = new Map<string, Title>();
  library.forEach(([title, tag]) => map.set(title, { title, tag, sources: ['Library'], lib: true, nf: false }));
  netflix.forEach(([title, tag, source]) => {
    const known = map.get(title);
    if (known) { known.sources.push(source); known.nf = true; } else map.set(title, { title, tag, sources: [source], lib: false, nf: true });
  });
  return Array.from(map.values());
}

export const screen = {
  title: 'Film & TV',
  sub: 'A little anime, a lot of sci-fi, and apparently quite a few people making questionable decisions.',
  titles: mergeTitles(),
  meta: (total: number): MetaRow[] => [
    { k: 'Sources', v: 'Netflix, my media library' },
    { k: 'Titles', v: String(total) },
    { k: 'Most watched', v: 'Solo Leveling' },
    { k: 'Still going', v: 'The Mentalist, The Gentlemen' },
  ],
  first: 'Solo Leveling',
  nowShowing: 'Now showing · ',
  trailerSlot: (title: string): string => `The official trailer for ${title} plays here on the live site`,
  findTrailer: 'Find the trailer on YouTube ↗',
  genreNames: { all: 'All', anime: 'Anime & animation', scifi: 'Sci-fi', heroes: 'Heroes', crime: 'Crime & money', other: 'Everything else' } as Record<Genre | 'all', string>,
  genreShort: { anime: 'Anime', scifi: 'Sci-fi', heroes: 'Heroes', crime: 'Crime', other: 'Other' } as Record<Genre, string>,
  sources: [['all', 'Both'], ['netflix', 'Netflix'], ['library', 'Library']] as [ScreenSource, string][],
  shelfAria: 'Titles. Open one for details.',
  pick: 'Pick one for me',
  shownOf: (shown: number, total: number): string => `${shown} of ${total} · tap a poster for details`,
  scrollLeft: 'Scroll shelf left',
  scrollRight: 'Scroll shelf right',
  caption: 'Library snapshots from December, not a full watch history. Genre tags are mine.',
  reading: { label: 'Reading the shelf', heading: 'Sci-fi wins, if you don’t count “everything else.”', body: ['Eight sci-fi titles, seven anime and animation, seven about crime or money.'], tldrHides: 'block' } as TextBlock,
  watchHeading: 'Where to watch',
  watchNetflix: 'Netflix',
  watchPrime: 'Prime Video',
  watchAppleTv: 'Apple TV',
  watchDisney: 'Disney+',
  watchCrunchyroll: 'Crunchyroll',
  watchImdb: 'IMDb',
  watchStreaming: 'Official streaming pages, as listed by JustWatch in December 2026.',
  watchElsewhere: 'Not on Netflix, Prime Video, Apple TV, Disney+ or Crunchyroll. IMDb has the details.',
  blurbFallback: 'A short synopsis loads from TMDB on the live site.',
  blurbs: {
    'Solo Leveling': 'The weakest hunter in a world of monster-filled dungeons gets a second chance, and a way to level up nobody else has.',
    'Jujutsu Kaisen': 'A high-schooler swallows a cursed finger to save his friends and ends up training with jujutsu sorcerers.',
    'Severance': 'Office workers have their work memories surgically split from their personal lives. Then they start asking questions.',
    'Dark Matter': 'A physicist is abducted into an alternate version of his own life and has to find his way back.',
    'Common Side Effects': 'Two old classmates find a mushroom that might cure anything, and quickly learn who doesn’t want it found.',
    'Atlanta': 'Earn tries to manage his cousin’s rising rap career in Atlanta, one strange episode at a time.',
    'Wonder Man': 'An aspiring actor goes after the lead in a remake of a superhero film.',
    'Agatha All Along': 'Agatha Harkness pulls together a coven of witches to walk the Witches’ Road.',
    'A Knight of the Seven Kingdoms': 'A hedge knight and his young squire, a century before Game of Thrones.',
    'Daredevil: Born Again': 'Matt Murdock, back in Hell’s Kitchen, with Wilson Fisk now running for (and running) New York.',
    'The Boys': 'A group of vigilantes takes on superheroes who abuse their power.',
    'The Gorge': 'Two elite snipers guard opposite sides of a mysterious gorge, and what lives inside it.',
    'Mortal Kombat II': 'The fighters return to the tournament that decides the fate of Earthrealm.',
    'The Wild Robot': 'A robot stranded on a wild island learns to survive, and raises an orphaned gosling.',
    'Crime 101': 'A jewel thief working the Pacific Coast Highway, and the detective closing in.',
    'Margin Call': 'Twenty-four hours inside an investment bank on the eve of the 2008 financial crisis.',
    'Project Hail Mary': 'A science teacher wakes up alone on a spaceship with a mission to save Earth, and no memory of how he got there.',
    'The Gentlemen': 'An aristocrat inherits the family estate and finds it sits on top of a cannabis empire.',
    'F1: The Movie': 'A veteran driver returns to Formula 1 to mentor a rookie on a struggling team.',
    'Dune: Part Two': 'Paul Atreides joins the Fremen and sets out for revenge on the people who destroyed his family.',
    'Star Wars: The Mandalorian and Grogu': 'Din Djarin and Grogu, on the big screen.',
    'Marty Supreme': 'A table-tennis hustler in 1950s New York, chasing greatness at any cost.',
    'The Big Short': 'A handful of outsiders bet against the housing market before the 2008 crash.',
    'Wolfs': 'Two fixers get hired for the same job on the same night.',
    'Dune': 'A young heir and his family take control of Arrakis, the most valuable and dangerous planet in the universe.',
    'The Summit of the Gods': 'A photographer tracks a vanished climber obsessed with conquering Everest.',
    'Jerry Maguire': 'A sports agent has a crisis of conscience and starts over with one client.',
    'The Mentalist': 'A former fake psychic uses his eye for detail to help solve crimes.',
    'Furiosa: A Mad Max Saga': 'The young Furiosa’s story, years before Fury Road.',
    'Splinter Cell: Deathwatch': 'Sam Fisher, pulled back into one more mission.',
    'Vinland Saga': 'A young Viking warrior lives for revenge, until he has to find something else to live for.',
    'No Country for Old Men': 'A hunter finds a bag of drug money, and a killer comes looking for it.',
    'The Diplomat': 'A career diplomat lands a high-profile post as the US ambassador to the UK, in the middle of an international crisis.',
    'Obsession': 'A shop clerk uses a novelty toy to wish that his friend would fall in love with him. She does, dangerously.',
    'GOAT': 'A young goat sets out to become the greatest of all time at roarball, a basketball-like sport.',
    'Swapped': 'Two very different animals are accidentally turned into each other’s species and have to work together to survive.',
    'Troll 2': 'The team from the first film reunites to stop another giant troll, with help from a friendlier one.',
    'War Machine': 'An army staff sergeant on a punishing training exercise runs into an otherworldly killing machine.',
    'His & Hers': 'A news anchor and a detective, once married, find themselves on opposite sides of the same murder case.',
  } as Record<string, string>,
};
export type ScreenSource = 'all' | 'netflix' | 'library';

// ---------- 04 fitness ----------

export type FitType = 'gym' | 'squat' | 'deadlift' | 'upper' | 'legs' | 'run';

/**
 * One gallery tile. Add the author's own files under src/assets/2026/fitness/ (WebP images,
 * .mp4 video) and point `src` at /assets/2026/fitness/<file>. Without `src` the tile shows
 * its placeholder.
 */
export interface FitnessItem {
  month: number;
  date: string;
  title: string;
  type: FitType;
  links: Link[];
  kind: 'image' | 'video';
  src?: string;
  poster?: string;
  alt?: string;
  caption?: string;
}

const tt = (id: string): Link => ({ label: 'TikTok', href: `${TIKTOK}/video/${id}`, external: true });
const ig = (id: string, path = 'reel'): Link => ({ label: 'Instagram', href: `${INSTAGRAM}/${path}/${id}/`, external: true });
const fit = (month: number, date: string, title: string, type: FitType, links: Link[], kind: 'image' | 'video' = 'video'): FitnessItem =>
  ({ month, date, title, type, links, kind });

export const fitness = {
  title: 'Day one again',
  sub: 'I called it that in January. By November I had a new running PR. The 200 kg beltless deadlift is still a number to chase.',
  meta: [
    { k: 'Running PR', v: '5.03 km in 33:16' },
    { k: 'Pace', v: '6:36 per km' },
    { k: 'Lifting goal', v: '200 kg beltless, set Sep 1' },
    { k: 'Taekwondo', v: 'Since 2015' },
  ] as MetaRow[],
  run: { label: 'Nov 22 · morning run · new PR', km: 5.03, seconds: 1996, finish: '33:16', pace: '6:36 /km', place: 'Lagos · 5.03 km' },
  replay: 'Replay the run',
  distance: 'Distance', pace: 'Pace', finish: 'Finish',
  scrub: 'Scrub the run · time shown at my average pace',
  runLinks: [
    { label: 'Instagram post ↗', href: `${INSTAGRAM}/reel/DgCiFPiCyXV/`, external: true },
    { label: 'TikTok post ↗', href: `${TIKTOK}/video/7710930834722770228`, external: true },
  ] as Link[],
  gallery: { label: 'The gallery', heading: 'Squat depth, back to deadlifts, a lot of pull-up bar.', body: ['Clips and photos from the year. Tap one to see it properly.'], tldrHides: 'body' } as TextBlock,
  filterAria: 'Filter',
  galleryAria: 'Training clips and photos',
  types: { gym: 'Gym', squat: 'Squat', deadlift: 'Deadlift', upper: 'Upper body', legs: 'Legs', run: 'Run' } as Record<FitType, string>,
  filters: ['all', 'squat', 'deadlift', 'upper', 'legs', 'run'] as (FitType | 'all')[],
  items: [
    fit(1, 'Jan 8', '“Day one again.”', 'gym', [tt('7592926828608752917')]),
    fit(1, 'Jan 9', 'Squat session', 'squat', [tt('7593448485068786965')]),
    fit(1, 'Jan 14', 'Two squat posts in one day', 'squat', [tt('7595342589306375444'), tt('7595344942755613973')]),
    fit(1, 'Jan 16', '“Evolve”', 'gym', [tt('7595880559860043029')]),
    fit(1, 'Jan 28', '“Consistency”', 'gym', [tt('7600350118570872084')]),
    fit(2, 'Feb 13', 'Squats, working on depth', 'squat', [tt('7606119077936893205')]),
    fit(3, 'Mar 2', 'Upper body', 'upper', [tt('7612781158312447252')]),
    fit(3, 'Mar 3', 'Bulgarian split squats', 'legs', [tt('7613150910059007253')]),
    fit(3, 'Mar 11', 'Barbell bench press', 'upper', [ig('DVwldCjAiJ4')]),
    fit(3, 'Mar 15', 'Squats', 'squat', [ig('DV6o13OjOcO')]),
    fit(3, 'Mar 22', 'Pull-up bar', 'upper', [ig('DWNHTgQAke7')]),
    fit(4, 'Apr 1', 'Back to deadlifts after a break', 'deadlift', [ig('DWlUkNTAink'), tt('7623716557931253012')]),
    fit(4, 'Apr 3', 'Pull-up bar', 'upper', [ig('DWq97eHgg97')]),
    fit(4, 'Apr 4', 'Upper body', 'upper', [ig('DWuSzSwAqky'), tt('7624993243301743892')]),
    fit(4, 'Apr 5', 'Barbell squat', 'squat', [ig('DWvt62xAq-r'), tt('7625205949757672724')]),
    fit(4, 'Apr 16', 'Incline dumbbell press', 'upper', [ig('DXMXQ4oAk6w'), tt('7629325203989941524')]),
    fit(5, 'May 19', 'Barbell session', 'gym', [ig('DYiVhsTiqVQ'), tt('7641727529308540181')]),
    fit(8, 'Aug 21', 'Incline barbell bench press', 'upper', [ig('DcTMWQwCDLM')]),
    fit(8, 'Aug 29', 'Leg day highlights', 'legs', [ig('DcoE_1lCFIw'), tt('7679445817060592917')]),
    fit(9, 'Sep 1', 'Beltless deadlifts. Goal written down: 200 kg', 'deadlift', [ig('Dcwl6mli5kN'), tt('7680653144237378836')]),
    fit(9, 'Sep 6', 'Pull-up bar', 'upper', [ig('Dc87tJgCaII'), tt('7682450742787018005')]),
    fit(10, 'Oct 28', 'Barbell squat', 'squat', [ig('DfDHcwMCJbq'), tt('7701790845325905173')]),
    fit(11, 'Nov 22', 'Running PR · 5.03 km in 33:16', 'run', [ig('DgCiFPiCyXV'), tt('7710930834722770228')]),
    fit(11, 'Nov 29', 'Gym portrait set', 'gym', [ig('DgVeg0lAhSK', 'p')], 'image'),
    fit(11, 'Nov 29', 'Incline barbell press', 'upper', [tt('7713686797355814196')]),
  ] as FitnessItem[],
  kindLabel: { image: 'Photos', video: 'Clip' },
  tilePlaceholder: { image: 'Photos goes here', video: 'Clip goes here' },
  viewerPlaceholder: (kind: 'image' | 'video', date: string): string => `${kind === 'image' ? 'Photos' : 'The clip'} from ${date} goes here`,
  openViewer: (date: string, title: string): string => `${date}, ${title}. Open viewer.`,
  original: 'Original post',
  socialNote: 'More on my socials. Not everything’s here.',
  social: [
    { label: 'Instagram · @balogunoluwasogo ↗', href: `${INSTAGRAM}/`, external: true },
    { label: 'TikTok · @balogun_sogo ↗', href: TIKTOK, external: true },
  ] as Link[],
  goal: { label: 'The goal', heading: '200 kg beltless. A target, not a lift.', body: ['I got back to deadlifts in April and wrote the number down on Sep 1. Load the bar yourself: a 20 kg bar, plates added in pairs.'], tldrHides: 'body' } as TextBlock,
  bar: 20,
  target: 200,
  plates: [25, 20, 15, 10, 5],
  goalPlates: [25, 25, 25, 15],
  onBar: 'On the bar',
  addAria: 'Add plates',
  undo: 'Undo',
  loadGoal: 'Load the goal',
  msgGoal: '200 kg. That’s the number I’m chasing. Not lifted yet.',
  msgEmpty: 'Empty bar. Add some plates.',
  msgLeft: (kg: number): string => `${kg} kg to go.`,
  taekwondo: { label: 'Taekwondo', heading: 'Since 2015. Less of it lately.', since: '2015', before: 'It turned into something else this year: a fighting game in the browser. That’s in ', link: 'the next chapter', after: '.' },
};

// ---------- 05 built ----------

/** `media` names what the slot shows; `video` or `image` reuse a recording or picture already
 * on the site. Without either the slot keeps its placeholder. */
export interface Project { group: string; name: string; why: string; meta: MetaRow[]; media: string; video?: { src: string; poster: string }; image?: string; links: Link[] }

const clip = (src: string, poster: string): { src: string; poster: string } => ({ src: `/assets/video/${src}.mp4`, poster: `/assets/images/${poster}-poster.webp` });

const ext = (label: string, href: string): Link => ({ label, href, external: true });
const inn = (label: string, href: string): Link => ({ label, href, external: false });

export const built = {
  title: 'Things I built',
  sub: 'Products, experiments and client work. Not all of it started this year. All of it got worked on.',
  meta: [
    { k: 'Products', v: 'JobTrackr, Dojang' },
    { k: 'Experiments', v: 'Artifacts, Morrow Studio, Now Playing' },
    { k: 'Client & portfolio', v: 'Four' },
    { k: 'Browse', v: 'Pick one, or use ← →' },
  ] as MetaRow[],
  groups: [
    { name: 'Products', label: 'Products' },
    { name: 'Experiments & studies', label: 'Experiments & studies' },
    { name: 'Client & portfolio', label: 'Client & portfolio · not all from 2026' },
  ],
  mediaNote: 'Placeholder. Real footage goes here.',
  playVideo: 'Play video', pauseVideo: 'Pause video',
  previous: 'Previous', next: 'Next',
  projects: [
    { group: 'Products', name: 'JobTrackr', why: 'A job application tracker. I designed it, built it, and this year learned what it takes to run it.',
      meta: [{ k: 'Role', v: 'Product design and full-stack engineering' }, { k: 'Stack', v: 'Next.js, NestJS, Supabase, Drizzle' }, { k: 'Status', v: 'Live, in beta' }],
      media: 'JobTrackr · import wizard and URL extraction', video: clip('writing/jobtrackr-url-extraction', 'writing/jobtrackr-url-extraction'),
      links: [ext('jobtrackr.site', 'https://jobtrackr.site'), ext('Case study', `${SITE}/work/jobtrackr`), inn('The write-up', '#writing')] },
    { group: 'Products', name: 'Dojang', why: 'I’ve practised Taekwondo since 2015. This year I tried making it playable in a browser.',
      meta: [{ k: 'Kind', v: '3D fighting game' }, { k: 'Stack', v: 'React, Three.js, TypeScript' }, { k: 'Started as', v: 'A way to use expiring Claude credits' }],
      media: 'Dojang · gameplay footage', video: clip('writing/dojang-black-belt', 'writing/dojang-black-belt'),
      links: [ext('Play Dojang', 'https://dojang.balogunoluwasogo.com'), ext('GitHub', 'https://github.com/balogunsogo/dojang'), ext('The essay', `${SITE}/writing/making-a-fighting-game-feel-right-in-the-browser`)] },
    { group: 'Experiments & studies', name: 'Artifacts', why: 'A lab for motion and UI ideas. Small studies I can pull into real work later.',
      meta: [{ k: 'Kind', v: 'Interaction archive' }, { k: 'Stack', v: 'Next.js, TypeScript, SCSS, GSAP' }, { k: 'Count', v: '10 studies, as of Nov 11' }],
      media: 'Artifacts · a few studies, running', video: clip('artifacts/index-desktop', 'case/artifacts/index-desktop'),
      links: [ext('Case study', `${SITE}/work/artifacts`)] },
    { group: 'Experiments & studies', name: 'Morrow Studio', why: 'An editorial studio site I built to learn structured content with Sanity.',
      meta: [{ k: 'Kind', v: 'Editorial site and CMS' }, { k: 'Stack', v: 'Next.js, Sanity' }, { k: 'Content', v: '10 case studies' }],
      media: 'Morrow Studio · editorial layouts and live preview', video: clip('morrow-studio/home-motion', 'case/morrow-studio/home-motion'),
      links: [ext('Case study', `${SITE}/work/morrow-studio`)] },
    { group: 'Experiments & studies', name: 'Spotify Now Playing', why: 'What I’m listening to, live, with no framework. Separate from the numbers in chapter 01.',
      meta: [{ k: 'Kind', v: 'Live widget' }, { k: 'Stack', v: 'JavaScript, Node, Vercel' }, { k: 'Data', v: 'Spotify API' }],
      media: 'Now Playing · live demo', video: clip('now-playing/track-changes', 'case/now-playing/track-changes'),
      links: [ext('Case study', `${SITE}/work/now-playing`), inn('Back to the music', '#music')] },
    { group: 'Client & portfolio', name: 'balogunoluwasogo.com', why: 'The portfolio, rebuilt around how I work: between design and engineering.',
      meta: [{ k: 'Kind', v: 'Personal site' }, { k: 'Headline', v: 'Design Engineer' }, { k: 'New this year', v: 'Case studies, Writing' }],
      media: 'Portfolio · TL;DR toggles and article media',
      links: [ext('Visit', SITE)] },
    { group: 'Client & portfolio', name: 'Ace Trail Tutors', why: 'Responsive education experiences, from design through implementation.',
      meta: [{ k: 'Kind', v: 'Client work' }, { k: 'Scope', v: 'Design to build' }, { k: 'Year', v: 'Not all 2026' }],
      media: 'Ace Trail Tutors · case study assets', video: clip('acetrail/reel', 'case/acetrail/reel'),
      links: [ext('Case study', `${SITE}/work/acetrail`)] },
    { group: 'Client & portfolio', name: 'Triangle', why: 'A polished Webflow implementation.',
      meta: [{ k: 'Kind', v: 'Client work' }, { k: 'Stack', v: 'Webflow' }, { k: 'Year', v: 'Not all 2026' }],
      media: 'Triangle · case study assets', links: [] },
    { group: 'Client & portfolio', name: 'All That Is Kim', why: 'Design and landing-page implementation.',
      meta: [{ k: 'Kind', v: 'Client work' }, { k: 'Scope', v: 'Design and build' }, { k: 'Year', v: 'Not all 2026' }],
      media: 'All That Is Kim · case study assets', image: '/assets/images/projects/all-that-is-kim.webp', links: [] },
  ] as Project[],
};

// ---------- 06 work ----------

export interface Milestone { month: number; when: string; short: string; col: string; title: string; sub: string; body: string; tags: string[] }

export const work = {
  title: 'Work & learning',
  sub: 'I got promoted, kept working on systems people actually depend on, and went back to school.',
  meta: [
    { k: 'Employer', v: 'AXA Mansard' },
    { k: 'Role', v: 'Intermediate Software Engineer, since September' },
    { k: 'Study', v: 'Master of IT, Miva Open University' },
    { k: 'Certificates', v: 'Google Cybersecurity, Google AI' },
  ] as MetaRow[],
  timelineAria: 'Milestones in 2026',
  start: 'Jan', end: 'Dec',
  first: 9,
  milestones: [
    { month: 5, when: 'May', short: 'Back to school', col: '5 / span 4', title: 'Back to school', sub: 'Master of Information Technology, Software Engineering · Miva Open University',
      body: 'Started in May, still in progress.', tags: ['Software Engineering', 'Miva Open University'] },
    { month: 9, when: 'September', short: 'Promoted', col: '9 / span 2', title: 'Intermediate Software Engineer', sub: 'AXA Mansard · promoted',
      body: 'Promoted at AXA Mansard, where most of my year went into enterprise insurance applications and the releases that ship them.', tags: ['Systems integration', 'Multi-step forms', 'Admin workflows', 'Claims'] },
    { month: 11, when: 'November', short: 'Certificate', col: '11 / span 2', title: 'Google Cybersecurity Professional Certificate', sub: 'Coursera · completed',
      body: 'Completed in November.', tags: ['Security'] },
  ] as Milestone[],
  caption: 'Tap a milestone.',
  dayJob: {
    label: 'The day job',
    heading: 'Enterprise insurance applications.',
    body: 'Systems integration, multi-step forms, administrative workflows, digital employee profiles, claims and operational improvements. I contributed to production releases and worked with other teams to get them out the door.',
    before: 'The full version is the ',
    link: { label: 'AXA Mansard case study', href: `${SITE}/work/axa-mansard`, external: true } as Link,
    after: ' on my site.',
  },
};

// ---------- 07 writing ----------

/** `image` is a still from the essay's own recordings, for its hero tile; text-only essays have none. */
export interface Essay { title: string; date: string; minutes: number; slug: string; image?: string; body: string; topics: string[] }

/** Newest first. Dates are ISO; the page formats them. */
export const essays: Essay[] = [
  { title: 'Metrics, Not Just for Metrics’ Sake', date: '2026-11-30', minutes: 5, slug: 'metrics-not-just-for-metrics-sake',
    body: 'Why I built JobTrackr’s Insights module, and what I actually want to learn from the numbers.', topics: ['JobTrackr', 'Insights', 'Product'] },
  { title: 'The Challenge of Explaining What I Do', date: '2026-11-20', minutes: 2, slug: 'the-challenge-of-explaining-what-i-do',
    body: 'On starting in design, finding my way into software engineering, and trying to fit it all into one job title.', topics: ['Career', 'Design', 'Engineering'] },
  { title: 'Making a Fighting Game Feel Right in the Browser', date: '2026-11-14', minutes: 9, slug: 'making-a-fighting-game-feel-right-in-the-browser', image: '/assets/images/writing/dojang-motion-now-poster.webp',
    body: 'How $100 in expiring Claude credits turned into DOJANG, a playable 3D Taekwondo game, and the iterations that followed.', topics: ['Dojang', 'Game feel', 'Three.js'] },
  { title: 'Building Job URL Extraction into JobTrackr', date: '2026-11-08', minutes: 10, slug: 'building-job-url-extraction-into-jobtrackr', image: '/assets/images/writing/jobtrackr-url-extraction-poster.webp',
    body: 'How a small improvement to adding job applications turned into a series of product decisions, engineering challenges, and lessons from shipping.', topics: ['JobTrackr', 'Product decisions', 'Shipping'] },
  { title: 'The Space Between Design and Engineering', date: '2026-11-04', minutes: 6, slug: 'space-between-design-and-engineering', image: '/assets/images/writing/jobtrackr-workflow-poster.webp',
    body: 'Some thoughts on how learning to build software changed the way I think about design.', topics: ['Design engineering', 'Process'] },
];

export const writing = {
  title: 'Writing',
  listAria: 'Articles',
  read: 'Read it ↗',
  where: 'balogunoluwasogo.com/writing',
  also: 'Medium',
  essayUrl: (slug: string): string => `${SITE}/writing/${slug}`,
};

// ---------- 08 rabbit holes ----------

export interface Hole { name: string; tools: string; kind: string; title: string; text: string; href: string; became: string; what: string }

export const rabbit = {
  title: 'Rabbit holes',
  sub: 'Things I went looking into this year. Most of them turned into something in chapter 05.',
  inHead: 'Rabbit hole',
  outHead: 'Where it went',
  holes: [
    { name: 'Motion', tools: 'GSAP, ScrollTrigger, Lenis', kind: 'Code', title: 'Motion and interaction', text: 'Scroll-driven motion, smooth scrolling and interaction patterns. A lot of it ended up in Artifacts.', href: '#built', became: 'Artifacts', what: 'Interaction archive' },
    { name: 'Three.js', tools: 'Browser games', kind: 'Code', title: 'Browser game development', text: 'Making a fighting game run and feel right in a browser tab meant learning Three.js properly. Dojang is where it went.', href: '#built', became: 'Dojang', what: '3D Taekwondo game' },
    { name: 'Sanity', tools: 'Structured content, live previews', kind: 'Code', title: 'Structured content with Sanity', text: 'Structured content, reusable components and live previews. I built Morrow Studio to learn it.', href: '#built', became: 'Morrow Studio', what: 'Studio site, Next.js and Sanity' },
    { name: 'Spotify API', tools: 'Live listening data', kind: 'Code', title: 'Spotify API-driven UI', text: 'Pulling live listening data into an interface. That became Spotify Now Playing.', href: '#built', became: 'Spotify Now Playing', what: 'Live listening UI' },
    { name: 'Supabase', tools: 'Auth, row-level security', kind: 'Code', title: 'Supabase auth and row-level security', text: 'Auth and row-level security: the plumbing under JobTrackr.', href: '#built', became: 'JobTrackr', what: 'Job application tracker' },
    { name: 'VFX & phones', tools: 'Breakdowns, reviews', kind: 'Off-screen', title: 'VFX breakdowns and phone reviews', text: 'The non-code rabbit hole. Visual effects breakdowns topped my YouTube interests, with smartphone reviews right behind.', href: '#watching', became: 'Watching', what: 'My year on YouTube' },
  ] as Hole[],
  /** The right-hand column's order, by index into `holes`, so the curves cross. */
  outOrder: [4, 0, 3, 1, 5, 2],
  open: 'Open ',
  caption: 'Areas I spent time in, not a bookmarks list. Hover or tap one to see where it went.',
};

// ---------- 09 recap ----------

export type MomentKind = 'date' | 'hl' | 'post';
/** A calendar moment. `day: null` marks the whole month. */
export interface Moment { month: number; day: number | null; text: string; kind: MomentKind; href: string; go: string }

const ttv = `${TIKTOK}/video/`;
const igr = `${INSTAGRAM}/reel/`;

export const recap = {
  title: 'That’s the year, roughly.',
  indexAria: 'Recap by chapter',
  calendar: { label: 'Some dates worth keeping', heading: 'Selected, not everything.', body: ['Click a marked day, or a month with a dot, to read it.'], tldrHides: 'body' } as TextBlock,
  weekdays: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  legend: [['date', 'Date'], ['hl', 'Highlight'], ['post', 'Posted'], ['month', 'Whole month']] as [string, string][],
  prev: 'Previous date', next: 'Next date',
  /** "This recap" is added from config.recapDate. */
  thisRecap: { text: 'This recap', kind: 'date' as MomentKind, href: '#top', go: 'Back to the top' },
  moments: [
    { month: 0, day: 1, text: 'First Spotify play: Blacka Rhythm', kind: 'date', href: '#music', go: 'Music' },
    { month: 0, day: 8, text: '“Day one again” at the gym', kind: 'post', href: `${ttv}7592926828608752917`, go: 'Watch on TikTok' },
    { month: 0, day: 14, text: 'Two squat posts in one day', kind: 'post', href: `${ttv}7595342589306375444`, go: 'Watch on TikTok' },
    { month: 1, day: 13, text: 'A squat session about depth', kind: 'post', href: `${ttv}7606119077936893205`, go: 'Watch on TikTok' },
    { month: 2, day: 11, text: 'Barbell bench press', kind: 'post', href: `${igr}DVwldCjAiJ4/`, go: 'Watch on Instagram' },
    { month: 3, day: 1, text: 'Back to deadlifts after a break', kind: 'post', href: `${igr}DWlUkNTAink/`, go: 'Watch on Instagram' },
    { month: 3, day: 27, text: 'Admission to Miva comes through, for the May cohort', kind: 'date', href: '#work', go: 'Work & learning' },
    { month: 4, day: null, text: 'Started my master’s', kind: 'date', href: '#work', go: 'Work & learning' },
    { month: 4, day: 19, text: 'My most-watched gym clip of the year: 705 views on TikTok', kind: 'hl', href: `${ttv}7641727529308540181`, go: 'Watch on TikTok' },
    { month: 6, day: 4, text: 'Passed HackerRank’s Software Engineer and Angular (Intermediate) certifications, an hour apart', kind: 'date', href: '#work', go: 'Work & learning' },
    { month: 7, day: 17, text: 'JobTrackr sends its first welcome email', kind: 'date', href: '#built', go: 'Things I built' },
    { month: 7, day: 21, text: 'Incline barbell bench press', kind: 'post', href: `${igr}DcTMWQwCDLM/`, go: 'Watch on Instagram' },
    { month: 8, day: null, text: 'Promoted to Intermediate Software Engineer', kind: 'hl', href: '#work', go: 'Work & learning' },
    { month: 8, day: 1, text: '200 kg beltless deadlift goal, written down', kind: 'post', href: `${igr}Dcwl6mli5kN/`, go: 'Watch on Instagram' },
    { month: 8, day: 8, text: 'A gym check-in, the first of two this year', kind: 'post', href: `${ttv}7682938940801781012`, go: 'Watch on TikTok' },
    { month: 8, day: 23, text: 'JobTrackr reaches 50 users', kind: 'hl', href: '#built', go: 'Things I built' },
    { month: 9, day: null, text: 'Case studies go up on my portfolio, starting with JobTrackr', kind: 'date', href: SITE, go: 'balogunoluwasogo.com' },
    { month: 9, day: 1, text: 'JobTrackr import wizard ships', kind: 'date', href: '#built', go: 'Things I built' },
    { month: 9, day: 16, text: 'Started the Google AI certificate, then Google Cybersecurity two days later', kind: 'date', href: '#work', go: 'Work & learning' },
    { month: 9, day: 19, text: 'JobTrackr moves to jobtrackr.site', kind: 'date', href: '#built', go: 'Things I built' },
    { month: 10, day: null, text: 'Dojang’s roster grows to six fighters', kind: 'date', href: 'https://dojang.balogunoluwasogo.com', go: 'Play Dojang' },
    { month: 10, day: 2, text: 'Finished the Google AI Professional Certificate. Dojang went up on itch.io the same day', kind: 'hl', href: '#work', go: 'Work & learning' },
    { month: 10, day: 4, text: 'First essay on the site', kind: 'date', href: '#writing', go: 'Writing' },
    { month: 10, day: 14, text: 'The Dojang essay', kind: 'date', href: '#writing', go: 'Writing' },
    { month: 10, day: 22, text: 'Running PR: 5.03 km in 33:16. That night I finished the Google Cybersecurity certificate too', kind: 'hl', href: `${igr}DgCiFPiCyXV/`, go: 'Watch on Instagram' },
    { month: 10, day: 29, text: 'Gym check-in number two', kind: 'post', href: `${INSTAGRAM}/p/DgVeg0lAhSK/`, go: 'See it on Instagram' },
    { month: 10, day: 30, text: 'Fifth essay: Metrics, Not Just for Metrics’ Sake', kind: 'date', href: '#writing', go: 'Writing' },
    { month: 11, day: 2, text: 'Dojang gets new arenas: Championship Arena, Courtyard, Community Gym', kind: 'date', href: 'https://dojang.balogunoluwasogo.com', go: 'Play Dojang' },
  ] as Moment[],
  startAgain: 'Start again',
  backToTop: 'Back to the top ↑',
};

// ---------- derived figures ----------

const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
export const numberWord = (n: number): string => WORDS[n] ?? String(n);
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** 2026-11-30 → { day: 30, month: 10 }; parsed as UTC so time zones never shift a date. */
export function isoParts(iso: string): { year: number; month: number; day: number } {
  const [year, month, day] = iso.split('-').map(Number);
  return { year, month: month - 1, day };
}
export const longDate = (iso: string): string => { const p = isoParts(iso); return `${p.day} ${MONTHS[p.month]}`; };
export const shortDate = (iso: string): string => { const p = isoParts(iso); return `${p.day} ${MONTHS[p.month].slice(0, 3)}`; };

const essayCount = essays.length;
const essayMinutes = essays.reduce((sum, e) => sum + e.minutes, 0);
const oldest = isoParts(essays[essays.length - 1].date);
const newest = isoParts(essays[0].date);
const essayRange = oldest.month === newest.month
  ? `${oldest.day}–${newest.day} ${MONTHS[newest.month]}`
  : `${longDate(essays[essays.length - 1].date)}–${longDate(essays[0].date)}`;

export const derived = {
  spotifyMinutes: spotifyMinutes.toLocaleString('en-US'),
  hours: `${Math.floor(spotifyMinutes / 60)}h ${spotifyMinutes % 60}m`,
  days: `${Math.floor(spotifyMinutes / 1440)}d ${Math.floor((spotifyMinutes % 1440) / 60)}h ${spotifyMinutes % 60}m`,
  asakeSquares: Math.round((asakeMinutes / spotifyMinutes) * 100),
  titleCount: screen.titles.length,
  essayCount,
  essayMinutes,
  essayRange,
};

export const writingHead = {
  sub: `${numberWord(essayCount)} essays from November, on design, engineering and the things I built.`,
  meta: [
    { k: 'Published', v: essayRange },
    { k: 'Where', v: writing.where },
    { k: 'Reading time', v: `${essayMinutes} minutes, all ${numberWord(essayCount).toLowerCase()}` },
    { k: 'Also on', v: writing.also },
  ] as MetaRow[],
};

/** Recap's headline figures. Values shared with other chapters are derived, not repeated. */
export const recapRows: { href: string; v: string; l: string; c: string }[] = [
  { href: '#music', v: derived.spotifyMinutes, l: 'minutes on Spotify', c: '#FF6A2A' },
  { href: '#music', v: String(music.topSong.plays), l: `plays of ${music.topSong.name}`, c: '#FF6A2A' },
  { href: '#watching', v: 'Top 0.2%', l: 'of Marques Brownlee viewers', c: '#1531F5' },
  { href: '#screen', v: String(derived.titleCount), l: 'titles across Netflix and my library', c: '#F6C44A' },
  { href: '#fitness', v: fitness.run.finish, l: 'for 5.03 km, my November PR', c: '#D23A22' },
  { href: '#built', v: '63', l: 'JobTrackr accounts at the Nov 11 snapshot', c: '#8FB51F' },
  { href: '#work', v: 'Sep', l: 'promoted to Intermediate Software Engineer', c: '#111110' },
  { href: '#writing', v: String(essayCount), l: 'essays in November', c: '#B5B2AA' },
];

// ---------- 00 opening ----------

/** A collage tile. `img` is a picture already in the repo; music and Film & TV tiles find
 * theirs in the downloaded media by title (see opening.ts). */
export interface Tile { c: string; r: string; kind: 'art' | 'text' | 'clip'; k: string; t: string; bg: string; fg: string; big: boolean; img?: string }
export interface Scene { cap: string; tiles: Tile[] }
export interface Preview { id: ChapterId; title: string; bg: string; fg: string; dot: string; v: string; l: string; scenes: Scene[] }

const W = '#FAFAF8';
const I = '#111110';
const T = (c: string, r: string, kind: Tile['kind'], k: string, t: string, bg: string, fg: string, big = false, img?: string): Tile => ({ c, r, kind, k, t, bg, fg, big, ...(img ? { img } : {}) });

export const opening = {
  label: 'A year in review',
  title: site.title,
  discStop: 'Pause the pictures',
  discSpin: 'Play the pictures',
  listAria: 'Chapters',
  clockLabel: `${site.place} · GMT+1`,
  hint: 'Hover a chapter for the short version.',
  more: 'More in a second.',
  previews: [
    { id: 'music', title: 'Music', bg: '#22090C', fg: '#F7E6DA', dot: '#FF6A2A', v: derived.spotifyMinutes, l: `minutes on Spotify. Asake got ${asakeMinutes.toLocaleString('en-US')} of them.`,
      scenes: [{ cap: 'Top albums and songs', tiles: [
        T('1/4', '1/4', 'art', 'Album', 'M$NEY', '#FF6A2A', '#22090C', true),
        T('4/7', '1/3', 'art', 'Album', 'CLARITY OF MIND', '#F7E6DA', '#22090C'),
        T('4/6', '3/4', 'text', `Top song · ${music.topSong.plays} plays`, music.topSong.name, '#E8C34A', '#22090C'),
        T('6/7', '3/4', 'text', 'Both apps', 'WORSHIP', '#4A1219', '#F7E6DA'),
        T('1/3', '4/7', 'art', 'Album', 'M$NEY Live in London', '#4A1219', '#F7E6DA'),
        T('3/5', '4/7', 'art', 'Album', 'Work of Art', '#C98B74', '#22090C'),
        T('5/7', '4/7', 'art', 'Album', 'Starrgirl', '#FFB8C8', '#22090C')] }] },
    { id: 'watching', title: 'Watching', bg: '#1531F5', fg: '#FFFFFF', dot: '#1531F5', v: 'Top 0.2%', l: 'of Marques Brownlee viewers. Phones and visual effects, mostly.',
      scenes: [{ cap: 'Top channels and interests', tiles: [
        T('1/5', '1/4', 'text', 'Top 0.2% of viewers', 'Marques Brownlee', '#1531F5', '#FFFFFF', true),
        T('5/7', '1/3', 'text', 'Channel', 'Corridor Crew', '#FFD43B', '#0A1CA8'),
        T('5/7', '3/5', 'text', 'Channel', 'Cruise', '#0A1CA8', '#FFFFFF'),
        T('1/3', '4/7', 'text', 'Channel', 'Mrwhosetheboss', '#AEB8FF', '#0A1CA8'),
        T('3/5', '4/6', 'text', 'Channel', 'Orion Taraban', '#FFFFFF', '#1531F5'),
        T('3/5', '6/7', 'text', 'Interest', 'VFX breakdowns', I, W),
        T('5/7', '5/7', 'text', 'Interest', 'Smartphone reviews', '#FFD43B', '#0A1CA8')] }] },
    { id: 'screen', title: 'Film & TV', bg: '#0C0A09', fg: '#F4EDE1', dot: '#F6C44A', v: String(derived.titleCount), l: 'titles across Netflix and my library. A lot of sci-fi.',
      scenes: [{ cap: 'Off the shelf', tiles: [
        T('1/3', '1/5', 'text', 'Most watched', 'Solo Leveling', '#4A2AA8', '#FFF5E6', true),
        T('3/5', '1/4', 'text', 'Sci-fi', 'Severance', '#A4461A', '#FFF5E6'),
        T('5/7', '1/5', 'text', 'Sci-fi', 'Dune: Part Two', '#A4461A', '#FFF5E6'),
        T('3/5', '4/7', 'text', 'Library and Netflix', 'Jujutsu Kaisen', '#4A2AA8', '#FFF5E6'),
        T('1/3', '5/7', 'text', 'Sci-fi', 'Project Hail Mary', '#3A3530', '#FFF5E6'),
        T('5/7', '5/7', 'text', 'Heroes', 'The Boys', '#8A1C1C', '#FFF5E6')] }] },
    { id: 'fitness', title: 'Fitness & sports', bg: '#ECEBE6', fg: '#111110', dot: '#D23A22', v: fitness.run.finish, l: 'for 5.03 km in November. A new running PR.',
      scenes: [{ cap: 'Moments from the gym, and the run', tiles: [
        T('1/5', '1/5', 'clip', 'Clip · Nov 22', 'Running PR · 5.03 km in 33:16', '#D23A22', W, true),
        T('5/7', '1/4', 'clip', 'Clip · Sep 1', 'Beltless deadlift, 200 kg goal', '#E3B21C', W),
        T('5/7', '4/7', 'clip', 'Clip · Apr 1', 'Back to deadlifts', '#2456C7', W),
        T('1/3', '5/7', 'clip', 'Clip · Jan 8', '“Day one again”', '#2D8A4E', W),
        T('3/5', '5/7', 'clip', 'Clip · Feb 13', 'Squat depth', '#C7321F', W)] }] },
    { id: 'built', title: 'Things I built', bg: '#C6F432', fg: '#111110', dot: '#8FB51F', v: '50 → 63', l: 'JobTrackr accounts, plus a Taekwondo game and a shelf of studies.',
      scenes: [
        { cap: 'Dojang', tiles: [
          T('1/7', '1/6', 'clip', 'Clip · Dojang', 'Fighters trading kicks in the browser', '#C7321F', W, true, '/assets/images/writing/dojang-black-belt-poster.webp'),
          T('1/3', '6/7', 'text', 'AI', 'White belt', '#FFFFFF', I),
          T('3/5', '6/7', 'text', 'AI', 'Red belt', '#C7321F', '#FFFFFF'),
          T('5/7', '6/7', 'text', 'AI', 'Black belt', I, W)] },
        { cap: 'JobTrackr', tiles: [
          T('1/5', '1/7', 'clip', 'Clip · JobTrackr', 'Walkthrough: paste a link, edit, save', '#3E83EE', W, true, '/assets/images/writing/jobtrackr-url-extraction-poster.webp'),
          T('5/7', '1/3', 'text', 'Accounts', '50 → 63', '#C6F432', I),
          T('5/7', '3/5', 'text', 'Shipped Oct 1', 'Import wizard', '#ECEBE6', I),
          T('5/7', '5/7', 'text', 'Since Oct 19', 'jobtrackr.site', I, W)] }] },
    { id: 'work', title: 'Work & learning', bg: '#111110', fg: '#FAFAF8', dot: '#111110', v: 'Sep', l: 'Promoted to Intermediate Software Engineer. Back to school since May.',
      scenes: [{ cap: 'Work and school', tiles: [
        T('1/5', '1/4', 'text', 'September', 'Intermediate Software Engineer', I, W, true),
        T('5/7', '1/4', 'text', 'May', 'Back to school', '#C6F432', I),
        T('1/7', '4/7', 'text', 'November', 'Cybersecurity certificate', '#ECEBE6', I)] }] },
    { id: 'writing', title: 'Writing', bg: '#F6F3EB', fg: '#111110', dot: '#B5B2AA', v: String(essayCount), l: 'essays in November, on design, engineering and what I built.',
      scenes: [{ cap: `${numberWord(essayCount)} essays`, tiles: (() => {
        const look: [string, string, string, string, boolean][] = [
          ['1/5', '1/4', '#F6F3EB', I, true], ['5/7', '1/4', I, '#F6F3EB', false], ['1/3', '4/7', '#9A2B1B', '#FFFFFF', false],
          ['3/5', '4/7', '#ECEBE6', I, false], ['5/7', '4/7', '#C6F432', I, false],
        ];
        return essays.slice().reverse().slice(0, look.length).map((e, i) => T(look[i][0], look[i][1], 'text', shortDate(e.date), e.title, look[i][2], look[i][3], look[i][4], e.image));
      })() }] },
    { id: 'rabbit-holes', title: 'Rabbit holes', bg: '#0B0F20', fg: '#E9ECFF', dot: '#A9B8FF', v: String(rabbit.holes.length), l: 'things I went digging into this year.',
      scenes: [{ cap: 'Six rabbit holes, five shown', tiles: [
        T('1/3', '1/4', 'text', 'Motion', 'GSAP, ScrollTrigger, Lenis', '#0B0F20', '#E9ECFF'),
        T('3/5', '1/4', 'text', 'Games', 'Three.js', '#A9B8FF', '#0B0F20'),
        T('5/7', '1/4', 'text', 'CMS', 'Sanity', '#1A2140', '#E9ECFF'),
        T('1/4', '4/7', 'text', 'Auth', 'Supabase and RLS', '#1A2140', '#E9ECFF'),
        T('4/7', '4/7', 'text', 'YouTube', 'VFX and phones', '#A9B8FF', '#0B0F20')] }] },
    { id: 'closing', title: 'Recap', bg: '#FAFAF8', fg: '#111110', dot: '#111110', v: 'Fin.', l: 'The short version, and a card to share.',
      scenes: [{ cap: 'The year in six numbers', tiles: [
        T('1/4', '1/4', 'text', 'Spotify minutes', derived.spotifyMinutes, '#22090C', '#F7E6DA', true),
        T('4/7', '1/3', 'text', 'Marques Brownlee viewers', 'Top 0.2%', '#1531F5', '#FFFFFF'),
        T('4/7', '3/4', 'text', 'Run PR', fitness.run.finish, '#D23A22', '#FFFFFF'),
        T('1/3', '4/7', 'text', 'JobTrackr accounts', '50 → 63', '#C6F432', I),
        T('3/5', '4/7', 'text', 'Essays', String(essayCount), '#F6F3EB', I),
        T('5/7', '4/7', 'text', 'Promoted', 'Sep', I, W)] }] },
  ] as Preview[],
};

export const og = {
  title: `${site.title} · ${site.name}`,
  description: site.tagline,
  image: '/assets/2026/og.png',
};
