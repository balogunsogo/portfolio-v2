// Launch flags for "2026, in retrospect". Nothing here is locked: change a value and rebuild.
// No other file may hardcode a snapshot, publish or recap date.

export interface Config {
  /**
   * 'draft' keeps the page out of search: src/2026/index.html ships a robots noindex meta,
   * which also keeps it out of the sitemap. 'live' removes that meta at runtime, but crawlers
   * and the build read the static file, so going live also means deleting the meta there
   * (see the "2026 experience" section in CLAUDE.md).
   */
  status: 'draft' | 'live';
  /** ISO date (YYYY-MM-DD) the numbers are from. null shows no snapshot date anywhere. */
  asOf: string | null;
  /** ISO date (YYYY-MM-DD) of "This recap" on the Recap calendar. null leaves it off. */
  recapDate: string | null;
}

export const config: Config = {
  status: 'draft',
  asOf: null,
  recapDate: '2026-12-03',
};
