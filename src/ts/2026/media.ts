// Real media for the 2026 page, downloaded into src/assets/2026/ by
// scripts/fetch-2026-media.mjs: Apple artwork and Wikimedia Commons artist photos
// (src/2026/data/media.music.json) and Wikipedia or JustWatch posters with streaming links (media.screen.json). The prerender
// inlines both files as one <script type="application/json" data-media> block and calls
// setMedia() in Node, so the static markup carries the art; in the browser, media() reads that
// block once. Anything unknown is null and keeps its placeholder.

export interface Credit { author: string; license: string; href: string }
export interface MusicTrackMedia { trackId: number | null; previewUrl: string | null; appleUrl: string | null; artwork: string | null }
export interface MusicMedia {
  tracks: Record<string, MusicTrackMedia | null>;
  albums: Record<string, { collectionId: number; artwork: string } | null>;
  artists: Record<string, { photo: string; credit: Credit | null } | null>;
  asake: { title: string; artwork: string; large?: string }[];
  /** Covers from the author's Spotify Liked Songs, for the grid's other squares. */
  liked?: { title: string; artist: string; album: string; artwork: string; large?: string }[];
}
export interface Poster { poster: string; width: number; height: number; article: string }
/** Where a title streams (JustWatch: Netflix, Prime Video and Crunchyroll for Nigeria, Apple TV
 * and Disney+ from the US listing), and its IMDb ID. */
export interface Watch {
  imdb: string; netflix: string | null; prime: string | null;
  appletv?: string | null; disney?: string | null; crunchyroll?: string | null;
}
export interface ScreenMedia { titles: Record<string, Poster | null>; watch?: Record<string, Watch> }
/** A YouTube channel's photo and latest uploads (src/2026/data/media.youtube.json). */
export interface YoutubeVideo { id: string; title: string; url: string; thumb: string }
export interface YoutubeChannel { handle: string; url: string; avatar: string; videos: YoutubeVideo[] }
export interface YoutubeMedia { channels: Record<string, YoutubeChannel> }
export interface Media { music: MusicMedia | null; screen: ScreenMedia | null; youtube?: YoutubeMedia | null }

let data: Media | null = null;

/** Sets the media the chapters render with. The prerender calls it in Node. */
export function setMedia(value: Media): void { data = value; }

const isMusic = (v: unknown): v is MusicMedia => !!v && typeof v === 'object'
  && 'tracks' in v && 'albums' in v && 'artists' in v && Array.isArray((v as MusicMedia).asake);
const isScreen = (v: unknown): v is ScreenMedia => !!v && typeof v === 'object' && 'titles' in v;
const isYoutube = (v: unknown): v is YoutubeMedia => !!v && typeof v === 'object' && 'channels' in v;

export function media(): Media {
  if (data) return data;
  data = { music: null, screen: null, youtube: null };
  if (typeof document === 'undefined') return data;
  const text = document.querySelector('script[data-media]')?.textContent;
  if (!text) return data;
  try {
    const json = JSON.parse(text) as Record<string, unknown>;
    data = { music: isMusic(json.music) ? json.music : null, screen: isScreen(json.screen) ? json.screen : null, youtube: isYoutube(json.youtube) ? json.youtube : null };
  } catch { /* keep the placeholders */ }
  return data;
}

/** A poster for a Film & TV title, or null. */
export const posterFor = (title: string): Poster | null => media().screen?.titles[title] ?? null;
/** Where a Film & TV title streams, or null. */
export const watchFor = (title: string): Watch | null => media().screen?.watch?.[title] ?? null;
/** A YouTube channel's photo and latest uploads, or null. */
export const channelFor = (name: string): YoutubeChannel | null => media().youtube?.channels[name] ?? null;
