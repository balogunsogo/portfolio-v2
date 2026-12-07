// Fetches and downloads media for the 2026 experience. Run by hand, not part of the build:
//   node scripts/fetch-2026-media.mjs music
//   node scripts/fetch-2026-media.mjs screen
//   node scripts/fetch-2026-media.mjs liked
//   node scripts/fetch-2026-media.mjs youtube
//   node scripts/fetch-2026-media.mjs fitness
//
// music: reads docs/handoff/2026-wrapped/reference/data/music-previews.json (Apple track IDs
// and preview URLs) and asks the iTunes Lookup and Search APIs for artwork, which is saved as
// WebP under src/assets/2026/music/ (Apple serves WebP directly). Artist photos come from
// each artist's Wikipedia article, only when the image is a free file on Wikimedia Commons;
// its author and licence are kept for the credit line. Writes src/2026/data/media.music.json.
// Preview audio is never downloaded: the page streams it from Apple. A null preview in the
// source stays null, so the page hides that row's play control; nothing is guessed.
//
// screen: the lead image of each title's Wikipedia article (articles pinned in TITLES below),
// kept only when it is a portrait poster, so logos and title cards never fill a poster slot;
// otherwise JustWatch's poster. Also JustWatch's Nigerian Netflix and Prime Video listings, by
// IMDb ID (IMDB below). Saved as WebP under src/assets/2026/screen/; writes
// src/2026/data/media.screen.json.
//
// liked: 200px covers (and 600px, for the panel background) for the grid's other 88 squares, from the author's Spotify Liked Songs
// (LIKED below, as of 6 December 2026, newest first, leaving out anything credited to Asake,
// whose 12 squares are separate). Each track is matched on Apple by title and lead artist;
// one cover per album. Adds `liked` to media.music.json.
//
// youtube: each channel's photo and its three latest uploads (CHANNELS below), from the public
// channel page; thumbnails under src/assets/2026/youtube/, data in media.youtube.json.
//
// fitness: the gallery clips, from the author's own public TikTok posts (the first TikTok link of
// each item in content.fitness.items; Instagram needs a login, so Instagram-only items keep their
// placeholders). Each video is re-encoded small without its audio (the posts' music isn't ours
// to re-host), with a frame half a second in as its poster, under src/assets/2026/fitness/; data in
// media.fitness.json, keyed by TikTok video ID.
//
// Wikimedia images are converted to WebP with ffmpeg, which must be on PATH. Files in each
// asset folder that the run no longer references are deleted. Both JSON files are committed,
// with the images.

import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const ITUNES = 'https://itunes.apple.com';
const WIKI = 'https://en.wikipedia.org/w/api.php';
const UA = { 'User-Agent': 'portfolio-media-fetch/1.0 (one-off build script; low volume)' };
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** Album sleeves on the page, and where to find their artist on Apple: an artist ID from the
 * source data, or a track by the same artist whose lookup gives the artist ID. */
const ALBUMS = [
  { name: 'M$NEY', artist: 'Asake' },
  { name: 'CLARITY OF MIND', viaTrack: 'COPING MECHANISM' },
  { name: 'M$NEY Live in London', artist: 'Asake' },
  { name: 'Work of Art', artist: 'Asake' },
  { name: 'Starrgirl', viaTrack: 'Tornado' },
];

/** Artist rows on the page, by the Wikipedia article for each. */
const ARTISTS = {
  'Asake': 'Asake', 'BNXN': 'Bnxn', 'BNXN fka Buju': 'Bnxn', 'Seyi Vibez': 'Seyi Vibez',
  'Omah Lay': 'Omah Lay', 'Victony': 'Victony', 'Ayra Starr': 'Ayra Starr',
};

/** Songs the source leaves null ("look it up by hand"), looked up by hand on 6 December 2026.
 * An Apple track ID gives the preview, link and cover. A song that isn't on Apple takes its
 * cover from the artist's own YouTube upload, whose thumbnail is the square cover between
 * black bars; it has no preview. */
const BY_HAND = {
  'Back Outside': { trackId: 1890335505 }, // BNXN & Sarz, Back Outside - Single
  'Aimoye': { youtube: 'cU4oev68ppE' }, // Kayode - Aimoye (Official Audio), on Kay Kay
  'Buju - Italy (Refix) ft Blaq Diamond': { youtube: 'MiQ2MU6Bj6E' }, // on Bnxn TYE
};

/** Artists without a free Commons photo, by Wikipedia article: their Apple Music artist image,
 * by Apple artist ID. It needs no credit line. */
const APPLE_ARTISTS = { 'Bnxn': 1347142581 };

/** Film & TV titles, by Wikipedia article, first match wins. TV entries fall back to a season
 * article, which usually carries the poster. Ambiguous titles are pinned by year. */
const TITLES = {
  'Solo Leveling': ['Solo Leveling season 1'],
  'Jujutsu Kaisen': ['Jujutsu Kaisen season 1', 'Jujutsu Kaisen (TV series)'],
  'Severance': ['Severance (TV series)', 'Severance season 1'],
  'Dark Matter': ['Dark Matter (2024 TV series)'],
  'Common Side Effects': ['Common Side Effects', 'Common Side Effects season 1'],
  'Atlanta': ['Atlanta (TV series)', 'Atlanta season 1'],
  'Wonder Man': ['Wonder Man (TV series)'],
  'Agatha All Along': ['Agatha All Along'],
  'A Knight of the Seven Kingdoms': ['A Knight of the Seven Kingdoms (TV series)', 'A Knight of the Seven Kingdoms season 1'],
  'Daredevil: Born Again': ['Daredevil: Born Again', 'Daredevil: Born Again season 1'],
  'The Boys': ['The Boys (TV series)', 'The Boys season 1'],
  'The Gorge': ['The Gorge (film)'],
  'Mortal Kombat II': ['Mortal Kombat II (film)'],
  'The Wild Robot': ['The Wild Robot (film)'],
  'Crime 101': ['Crime 101 (2026 film)'],
  'Margin Call': ['Margin Call (film)'],
  'Project Hail Mary': ['Project Hail Mary (film)'],
  'The Gentlemen': ['The Gentlemen (2024 TV series)', 'The Gentlemen season 1'],
  'F1: The Movie': ['F1 (film)'],
  'Dune: Part Two': ['Dune: Part Two'],
  'Star Wars: The Mandalorian and Grogu': ['The Mandalorian and Grogu'],
  'Marty Supreme': ['Marty Supreme'],
  'Obsession': ['Obsession (2025 film)'],
  'The Big Short': ['The Big Short (film)'],
  'Wolfs': ['Wolfs (film)'],
  'Dune': ['Dune (2021 film)'],
  'The Summit of the Gods': ['The Summit of the Gods (film)'],
  'Jerry Maguire': ['Jerry Maguire'],
  'The Mentalist': ['The Mentalist', 'The Mentalist season 1'],
  'GOAT': ['Goat (2026 film)'],
  'Swapped': ['Swapped (2026 film)'],
  'Furiosa: A Mad Max Saga': ['Furiosa: A Mad Max Saga'],
  'Troll 2': ['Troll 2 (2025 film)'],
  'War Machine': ['War Machine (2026 film)'],
  'His & Hers': ['His & Hers (TV series)', 'His & Hers (miniseries)'],
  'Splinter Cell: Deathwatch': ['Splinter Cell: Deathwatch', 'Splinter Cell: Deathwatch season 1'],
  'Vinland Saga': ['Vinland Saga season 1', 'Vinland Saga (TV series)'],
  'No Country for Old Men': ['No Country for Old Men'],
  'The Diplomat': ['The Diplomat (American TV series)', 'The Diplomat season 1'],
};

/** Spotify Liked Songs, newest first, as of 6 December 2026: [title, lead artist]. Tracks
 * credited to Asake are left out. */
const LIKED = [
  ['Comfort', 'Mr Eazi'], ['MOFO', 'Ozedikus'], ['Desert Chant', 'Hans Zimmer'], ['Company', 'melvitto'],
  ['Big Drop', 'Cruel Santino'], ['I Come Apart', 'A$AP Rocky'], ['Fine AF', 'R3NJ1'], ['Zion', 'Teni'],
  ['Tornado', 'Ayra Starr'], ['SpaceFuji', 'Bloody Civilian'], ['Finally I Found You', 'Time N Gold'],
  ['Tholukuthi (Clap Song)', 'JAZZWRLD'], ['PERFuMITO NUEVO', 'Bad Bunny'], ['Stars Misaligned II', 'Shiloh Yodellé'],
  ['Back Outside', 'BNXN'], ['Hallelujah', 'LADIPOE'], ['Omí l’àwòrán', 'Vector'], ['COPING MECHANISM', 'Omah Lay'],
  ['Imithandazo', 'Kabza De Small'], ['Drifting Thru', 'melvitto'], ['Secondhand', 'Don Toliver'],
  ['Ordinary Things', 'Victony'], ['Passenger Princess', 'Valiant'], ['Totori', 'BNXN'], ['Life of the Party', 'oSHAMO'],
  ['Beige', 'Yoke Lore'], ['Be Together', 'Major Lazer'], ['Powerful', 'Major Lazer'], ['Let Me Live', 'Rudimental'],
  ['Particula', 'Major Lazer'], ['Let It All Work Out', 'Lil Wayne'], ['Bloom', 'Aqyila'], ['Man of The Year', 'Seyi Vibez'],
  ['Bank Of America', 'Seyi Vibez'], ['TORTOISE MAMBO', 'Seyi Vibez'], ['gokada', 'FOLA'], ['Believe', 'Adekunle Gold'],
  ['Big Fish', 'Adekunle Gold'], ['On a Kentro', 'Fireboy DML'], ['Bengicela', 'MaWhoo'], ['VILLAIN', 'Rema'],
  ['I Might Be In Love With You', 'Cynthia Erivo'], ['purple song', 'Omah Lay'], ['Glory II', 'Victony'],
  ['The One', 'Jorja Smith'], ['Mombasa', 'Hans Zimmer'], ['Gen-Z Fuji II', 'FirstKlaz'], ['Pressure', 'Seyi Vibez'],
  ['Olufunmi (The Missing Recipe)', 'LADIPOE'], ['Phenomena', 'BNXN'], ['Doha', 'Seyi Vibez'],
  ['wacced out murals', 'Kendrick Lamar'], ["For What It's Worth", 'Kygo'], ['Chandelier', 'Monaky'], ['Venus', 'Faceless'],
  ['May 10th', 'Serøtonin'], ['Fi Kan We Kan', 'BNXN'], ['OHEMA', 'Victony'], ['APALA DISCO', 'DJ Tunez'],
  ['Bad Vibes', 'Ayra Starr'], ['Olufunmi Reimagined', 'Id Cabasa'], ['WhatsApp', 'Seyi Vibez'], ['Dreaming in Transit', 'Obongjayar'],
];

/** Title matching ignores case, a trailing " - Single" / " - EP" and trailing bracketed
 * qualifiers such as "(Spotify Live)". It never matches across artists. */
const norm = (s) => s.toLowerCase().replace(/\s+-\s+(single|ep)$/i, '').replace(/\s*[([][^)\]]*[)\]]\s*$/, '').trim();
const slug = (s) => s.toLowerCase().replace(/\$/g, 's').replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
/** Apple artwork URL at a square size, as WebP. */
const appleArt = (url, px) => url.replace(/\/\d+x\d+bb\.(jpg|png|webp)$/, `/${px}x${px}bb.webp`);
const strip = (html) => html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

async function getJson(url, headers = {}) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch(url, { headers });
    const text = await res.text();
    if (res.ok) {
      try { return JSON.parse(text); } catch { /* a rate-limit page: wait and retry */ }
    }
    await wait(15000 * (attempt + 1));
  }
  throw new Error(`Failed to fetch ${url}`);
}
const itunes = async (path, params) => (await getJson(`${ITUNES}/${path}?${new URLSearchParams(params)}`)).results ?? [];
const wiki = (params) => getJson(`${WIKI}?${new URLSearchParams({ format: 'json', formatversion: '2', ...params })}`, UA);

/** Tracks which files a run writes, so stale ones can be removed afterwards. */
function assetDir(name, prefixes = ['']) {
  const dir = join(root, 'src/assets/2026', name);
  mkdirSync(dir, { recursive: true });
  const kept = new Set();
  return {
    url: (file) => { kept.add(file); return `/assets/2026/${name}/${file}`; },
    path: (file) => join(dir, file),
    prune: () => readdirSync(dir).filter((f) => prefixes.some((p) => f.startsWith(p)) && !kept.has(f)).forEach((f) => rmSync(join(dir, f))),
  };
}

async function download(url, file, headers = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers });
    if (res.ok) {
      writeFileSync(file, Buffer.from(await res.arrayBuffer()));
      return;
    }
    if (res.status !== 429 || attempt >= 4) throw new Error(`${res.status} for ${url}`);
    await wait(10000 * (attempt + 1));
  }
}

/** Downloads an image and re-encodes it as WebP, at most `width` wide; `square` first crops
 * the centre square (a YouTube thumbnail's cover). */
async function toWebp(url, file, width, square = false) {
  const tmp = join(tmpdir(), `w26-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  await wait(1500);
  await download(url.replace(/\?.*$/, ''), tmp, UA);
  try {
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-vf', `${square ? 'crop=ih:ih,' : ''}scale='min(${width},iw)':-2`, '-c:v', 'libwebp', '-quality', '82', file]);
  } finally {
    rmSync(tmp, { force: true });
  }
}

/** Lead images for a list of Wikipedia articles: { article: { file, width, height, url } }. */
async function leadImages(articles, license = 'free') {
  const out = {};
  for (let i = 0; i < articles.length; i += 40) {
    const batch = articles.slice(i, i + 40);
    const res = await wiki({ action: 'query', redirects: '1', prop: 'pageimages|info', inprop: 'url', piprop: 'original|name', pilicense: license, titles: batch.join('|') });
    const step = new Map([...(res.query.normalized ?? []), ...(res.query.redirects ?? [])].map((r) => [r.from, r.to]));
    const pages = new Map((res.query.pages ?? []).filter((p) => !p.missing).map((p) => [p.title, p]));
    for (const name of batch) {
      let title = name;
      for (let hops = 0; step.has(title) && hops < 5; hops++) title = step.get(title);
      const page = pages.get(title);
      if (!page) continue;
      out[name] = page.original ? { file: page.pageimage, width: page.original.width, height: page.original.height, url: page.original.source, article: page.fullurl } : null;
    }
    await wait(1500);
  }
  return out;
}

async function music() {
  const source = JSON.parse(readFileSync(join(root, 'docs/handoff/2026-wrapped/reference/data/music-previews.json'), 'utf8'));
  const dir = assetDir('music', ['track-', 'album-', 'asake-', 'artist-']);
  const file = join(root, 'src/2026/data/media.music.json');
  const previous = (() => { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return {}; } })();
  const songs = [...source.spotify.songs, ...source.youtubeMusic.songs];
  const idFor = (s) => s.trackId ?? BY_HAND[s.title]?.trackId ?? null;
  const ids = [...new Set(songs.map(idFor).filter(Boolean))];
  const found = new Map((await itunes('lookup', { id: ids.join(',') })).map((r) => [r.trackId, r]));

  const saveApple = async (url, file, px) => {
    await download(appleArt(url, px), dir.path(file));
    return dir.url(file);
  };

  const tracks = {};
  for (const s of songs) {
    if (s.title in tracks) continue;
    const id = idFor(s);
    const hit = id ? found.get(id) : undefined;
    if (id && !hit) console.warn(`No lookup result for ${s.title} (${id})`);
    const preview = s.trackId && s.previewUrl ? { trackId: s.trackId, previewUrl: s.previewUrl, appleUrl: s.appleUrl ?? null }
      : !s.trackId && hit?.previewUrl ? { trackId: hit.trackId, previewUrl: hit.previewUrl, appleUrl: hit.trackViewUrl?.replace(/[?&]uo=\d+$/, '') ?? null }
      : null;
    const file = `track-${slug(s.title)}.webp`;
    const youtube = BY_HAND[s.title]?.youtube;
    let art = null;
    if (hit?.artworkUrl100) art = await saveApple(hit.artworkUrl100, file, 600);
    else if (youtube) {
      await toWebp(`https://i.ytimg.com/vi/${youtube}/maxresdefault.jpg`, dir.path(file), 600, true);
      art = dir.url(file);
    }
    tracks[s.title] = preview || art ? { trackId: null, previewUrl: null, appleUrl: null, ...preview, artwork: art } : null;
  }

  // Artist catalogues, by artist ID.
  const catalogues = new Map();
  const catalogue = async (artistId) => {
    if (!catalogues.has(artistId)) {
      const rows = await itunes('lookup', { id: String(artistId), entity: 'album', limit: '200' });
      catalogues.set(artistId, rows.filter((r) => r.wrapperType === 'collection' && r.artistId === artistId));
    }
    return catalogues.get(artistId);
  };
  const artistOf = (album) => {
    if (album.artist) return source.artists[album.artist]?.artistId ?? null;
    const song = songs.find((s) => s.title === album.viaTrack);
    return (song?.trackId && found.get(song.trackId)?.artistId) || null;
  };

  const albums = {};
  for (const album of ALBUMS) {
    const artistId = artistOf(album);
    const hit = artistId ? (await catalogue(artistId)).find((r) => norm(r.collectionName) === norm(album.name)) : undefined;
    albums[album.name] = hit ? { collectionId: hit.collectionId, artwork: await saveApple(hit.artworkUrl100, `album-${slug(album.name)}.webp`, 600) } : null;
    if (!hit) console.warn(`No artwork found for the album ${album.name}`);
  }

  // Asake's own releases, newest first, one per title, for the grid's small squares.
  const seen = new Set();
  const releases = (await catalogue(source.artists.Asake.artistId))
    .slice()
    .sort((a, b) => (b.releaseDate ?? '').localeCompare(a.releaseDate ?? ''))
    .filter((r) => r.artworkUrl100 && !seen.has(norm(r.collectionName)) && seen.add(norm(r.collectionName)));
  const asake = [];
  // 200px for the squares; 600px for the listening panel's background.
  for (const r of releases) {
    asake.push({
      title: r.collectionName,
      artwork: await saveApple(r.artworkUrl100, `asake-${slug(r.collectionName)}.webp`, 200),
      large: await saveApple(r.artworkUrl100, `asake-${slug(r.collectionName)}-600.webp`, 600),
    });
  }

  // Artist photos: free Commons files, with their credit; otherwise the Apple Music artist
  // image, read from the artist page's og:image.
  const fromApple = new Set();
  const appleArtist = async (artistId, file) => {
    if (!fromApple.has(file)) {
      fromApple.add(file);
      const page = await (await fetch(`https://music.apple.com/us/artist/${artistId}`, { headers: { 'User-Agent': 'Mozilla/5.0' } })).text();
      const og = page.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
      if (!og) throw new Error(`No artist image on Apple Music for ${artistId}`);
      await download(og.replace(/\/\d+x\d+\w*\.(png|jpg|webp)$/, '/600x600cc.webp'), dir.path(file));
    }
    return dir.url(file);
  };
  const lead = await leadImages([...new Set(Object.values(ARTISTS))]);
  const files = [...new Set(Object.values(lead).filter(Boolean).map((l) => `File:${l.file}`))];
  const info = files.length ? await wiki({ action: 'query', prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: '600', titles: files.join('|') }) : { query: { pages: [] } };
  const byFile = new Map((info.query.pages ?? []).map((p) => [p.title.replace(/^File:/, '').replace(/ /g, '_'), p]));
  const artists = {};
  const converted = new Set();
  for (const [name, article] of Object.entries(ARTISTS)) {
    const l = lead[article];
    const page = l && byFile.get(l.file.replace(/ /g, '_'));
    const ii = page?.imageinfo?.[0];
    const file = `artist-${slug(article)}.webp`;
    if (!ii || page.imagerepository !== 'shared') {
      artists[name] = APPLE_ARTISTS[article] ? { photo: await appleArtist(APPLE_ARTISTS[article], file), credit: null } : null;
      if (!artists[name]) console.warn(`No free photo for ${name}`);
      continue;
    }
    if (!converted.has(file)) await toWebp(ii.thumburl ?? ii.url, dir.path(file), 600);
    converted.add(file);
    const meta = ii.extmetadata ?? {};
    artists[name] = {
      photo: dir.url(file),
      credit: { author: strip(meta.Artist?.value ?? 'Unknown'), license: strip(meta.LicenseShortName?.value ?? ''), href: ii.descriptionurl },
    };
  }

  dir.prune();
  const out = {
    _note: 'Generated by scripts/fetch-2026-media.mjs music. Artwork is saved under src/assets/2026/music (Apple; artist photos from Wikimedia Commons, credited). Previews stream from Apple and are never downloaded. null = unknown: no play control, placeholder art.',
    fetched: new Date().toISOString().slice(0, 10),
    tracks,
    albums,
    artists,
    asake,
    liked: previous.liked ?? [],
  };
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
  const noPreview = Object.entries(tracks).filter(([, v]) => !v?.previewUrl).map(([k]) => k);
  const noArt = Object.entries(tracks).filter(([, v]) => !v?.artwork).map(([k]) => k);
  console.log(`Wrote ${file}: ${Object.keys(tracks).length} tracks (no preview: ${noPreview.join(', ') || 'none'}; no art: ${noArt.join(', ') || 'none'}), ${Object.values(albums).filter(Boolean).length}/${ALBUMS.length} album covers, ${Object.values(artists).filter(Boolean).length}/${Object.keys(ARTISTS).length} artist photos, ${asake.length} Asake covers.`);
}

/** IMDb IDs for every Film & TV title (from Wikidata, checked by hand on 6 December 2026): the
 * key for JustWatch matches, and the "IMDb" link for titles on neither Netflix nor Prime. */
const IMDB = {
  'Solo Leveling': 'tt21209876', 'Jujutsu Kaisen': 'tt12343534', 'Severance': 'tt11280740', 'Dark Matter': 'tt19231492',
  'Common Side Effects': 'tt28093628', 'Atlanta': 'tt4288182', 'Wonder Man': 'tt21066182', 'Agatha All Along': 'tt15571732',
  'A Knight of the Seven Kingdoms': 'tt27497448', 'Daredevil: Born Again': 'tt18923754', 'The Boys': 'tt1190634', 'The Gorge': 'tt13654226',
  'Mortal Kombat II': 'tt17490712', 'The Wild Robot': 'tt29623480', 'Crime 101': 'tt32430579', 'Margin Call': 'tt1615147',
  'Project Hail Mary': 'tt12042730', 'The Gentlemen': 'tt13210838', 'F1: The Movie': 'tt16311594', 'Dune: Part Two': 'tt15239678',
  'Star Wars: The Mandalorian and Grogu': 'tt30825738', 'Marty Supreme': 'tt32916440', 'Obsession': 'tt37287335', 'The Big Short': 'tt1596363',
  'Wolfs': 'tt14257582', 'Dune': 'tt1160419', 'The Summit of the Gods': 'tt7014378', 'Jerry Maguire': 'tt0116695',
  'The Mentalist': 'tt1196946', 'GOAT': 'tt27613895', 'Swapped': 'tt29552248', 'Furiosa: A Mad Max Saga': 'tt12037194',
  'Troll 2': 'tt29232158', 'War Machine': 'tt15940132', 'His & Hers': 'tt33035373', 'Splinter Cell: Deathwatch': 'tt12809802',
  'Vinland Saga': 'tt10233448', 'No Country for Old Men': 'tt0477348', 'The Diplomat': 'tt17491088',
};
/** Titles whose Wikipedia image crops badly on the shelf: JustWatch's poster is used instead. */
const JW_POSTER = new Set(['Solo Leveling']);
/** JustWatch search terms where the page's title doesn't find the right entry. */
const JW_SEARCH = { 'F1: The Movie': 'F1', 'Star Wars: The Mandalorian and Grogu': 'The Mandalorian and Grogu', 'GOAT': 'Goat' };
const JW_QUERY = `query S($country: Country!, $language: Language!, $first: Int!, $filter: TitleFilter) {
  popularTitles(country: $country, first: $first, filter: $filter) { edges { node {
    content(country: $country, language: $language) { fullPath posterUrl externalIds { imdbId } }
    offers(country: $country, platform: WEB) { monetizationType standardWebURL package { technicalName } } } } } }`;

/** JustWatch's listing for a title in a country, matched by IMDb ID: subscription offers and poster. */
async function justWatch(title, country = 'NG') {
  for (let attempt = 0; attempt < 4; attempt++) {
    const res = await fetch('https://apis.justwatch.com/graphql', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ query: JW_QUERY, variables: { country, language: 'en', first: 8, filter: { searchQuery: JW_SEARCH[title] ?? title } } }),
    });
    if (res.ok) {
      const edges = (await res.json()).data?.popularTitles?.edges ?? [];
      return edges.map((e) => e.node).find((n) => n.content?.externalIds?.imdbId === IMDB[title]) ?? null;
    }
    await wait(10000 * (attempt + 1));
  }
  throw new Error(`JustWatch failed for ${title}`);
}

/** A clean Apple TV page: the show rather than its first episode, without JustWatch's tracking
 * parameters or the US storefront, so Apple opens the visitor's own country. */
function appleTv(url) {
  if (!url) return null;
  const u = new URL(url);
  const show = u.searchParams.get('showId');
  return show ? `https://tv.apple.com/show/${show}` : `https://tv.apple.com${u.pathname.replace(/^\/us\//, '/')}`;
}

async function screen() {
  const dir = assetDir('screen');
  const lead = await leadImages([...new Set(Object.values(TITLES).flat())], 'any');
  const titles = {};
  const watch = {};
  for (const [title, articles] of Object.entries(TITLES)) {
    const jw = await justWatch(title);
    await wait(600);
    // JustWatch tracks only Netflix, Prime Video and Crunchyroll in Nigeria, so Apple TV and
    // Disney+ come from the US listing: their official title pages.
    const us = await justWatch(title, 'US');
    await wait(600);
    if (!jw) console.warn(`No JustWatch match for ${title} (${IMDB[title]})`);
    const offer = (node, pkg) => node?.offers.find((o) => o.monetizationType === 'FLATRATE' && o.package.technicalName === pkg)?.standardWebURL ?? null;
    const prime = offer(jw, 'amazonprimevideo');
    const appletv = offer(us, 'appletvplus');
    watch[title] = {
      imdb: IMDB[title],
      netflix: offer(jw, 'netflix'),
      // The app link redirects; the www form opens the same title page directly.
      prime: prime ? prime.replace(/^https:\/\/app\.primevideo\.com\/detail\?gti=/, 'https://www.primevideo.com/detail/') : null,
      appletv: appleTv(appletv),
      disney: offer(us, 'disneyplus'),
      crunchyroll: offer(jw, 'crunchyroll'),
    };

    // A poster is portrait; anything wider is a logo or a title card. JustWatch's poster
    // stands in where Wikipedia only has a logo.
    const hit = JW_POSTER.has(title) ? null : articles.map((a) => lead[a]).find((l) => l && l.height >= l.width * 1.2);
    const source = hit ? { url: hit.url, width: hit.width, height: hit.height, page: hit.article }
      : jw?.content.posterUrl ? { url: `https://images.justwatch.com${jw.content.posterUrl.replace('{profile}', 's592').replace('{format}', 'jpg')}`, width: 592, height: 845, page: `https://www.justwatch.com${jw.content.fullPath}` }
      : null;
    if (!source) {
      titles[title] = null;
      continue;
    }
    const file = `${slug(title)}.webp`;
    await toWebp(source.url, dir.path(file), 500);
    const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', dir.path(file)]).toString().trim().split(',').map(Number);
    titles[title] = { poster: dir.url(file), width: probe[0], height: probe[1], article: source.page };
  }
  dir.prune();
  const out = {
    _note: 'Generated by scripts/fetch-2026-media.mjs screen. Posters are each title\'s Wikipedia lead image when it is a portrait poster, otherwise JustWatch\'s poster, saved under src/assets/2026/screen ("article" is the page it came from). watch: JustWatch\'s Nigerian subscription listings on Netflix and Prime Video, plus the IMDb ID. null = none.',
    fetched: new Date().toISOString().slice(0, 10),
    titles,
    watch,
  };
  const file = join(root, 'src/2026/data/media.screen.json');
  writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
  const missing = Object.entries(titles).filter(([, v]) => !v).map(([k]) => k);
  const elsewhere = Object.entries(watch).filter(([, w]) => !w.netflix && !w.prime && !w.appletv && !w.disney && !w.crunchyroll).map(([k]) => k);
  console.log(`Wrote ${file}: ${Object.keys(titles).length - missing.length}/${Object.keys(titles).length} posters (none for: ${missing.join(', ') || '—'}); IMDb only: ${elsewhere.join(', ') || '—'}.`);
}

/** A title without "(feat. …)", "- from …" or other trailing qualifiers, for matching. */
const bare = (s) => norm(s.replace(/[’‘]/g, "'").replace(/\s*[([](feat|with|ft)\.?[^)\]]*[)\]]/gi, '').replace(/\s+[-–]\s+.*$/, ''));

async function liked() {
  const dir = assetDir('music', ['liked-']);
  const file = join(root, 'src/2026/data/media.music.json');
  const data = JSON.parse(readFileSync(file, 'utf8'));
  const seen = new Set();
  const out = [];
  const missing = [];
  for (const [title, artist] of LIKED) {
    await wait(3200);
    // The US store first, then the Nigerian one; then the title alone. The artist must match.
    const by = artist.toLowerCase();
    let hit;
    for (const [term, country] of [[`${title} ${artist}`, 'US'], [`${title} ${artist}`, 'NG'], [title, 'NG']]) {
      const rows = await itunes('search', { term, entity: 'song', limit: '50', country });
      hit = rows.find((r) => bare(r.trackName) === bare(title) && r.artistName.toLowerCase().includes(by));
      if (hit) break;
      await wait(3200);
    }
    if (!hit?.artworkUrl100) { missing.push(`${title} (${artist})`); continue; }
    if (seen.has(hit.collectionId)) continue;
    seen.add(hit.collectionId);
    const name = `liked-${slug(hit.collectionName)}`;
    await download(appleArt(hit.artworkUrl100, 200), dir.path(`${name}.webp`));
    await download(appleArt(hit.artworkUrl100, 600), dir.path(`${name}-600.webp`));
    out.push({ title, artist, album: hit.collectionName, artwork: dir.url(`${name}.webp`), large: dir.url(`${name}-600.webp`) });
  }
  dir.prune();
  data.liked = out;
  writeFileSync(file, `${JSON.stringify(data, null, 2)}
`);
  console.log(`Wrote ${out.length} Liked Songs covers to ${file}. No exact Apple match: ${missing.join(', ') || 'none'}.`);
}

/** The YouTube chapter's channels, by name on the page and @handle (confirmed by the author). */
const CHANNELS = {
  'Marques Brownlee': '@mkbhd',
  'Corridor Crew': '@CorridorCrew',
  'Cruise': '@jointhecruise',
  'Mrwhosetheboss': '@Mrwhosetheboss',
  'Orion Taraban': '@psychacks',
};
const BROWSER = { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120', 'Accept-Language': 'en' };

/** Each channel's photo (og:image) and its three latest uploads, from its public /videos page.
 * The page lists uploads newest first; "popular" isn't on the public page, so it isn't used. */
async function youtube() {
  const dir = assetDir('youtube');
  const channels = {};
  for (const [name, handle] of Object.entries(CHANNELS)) {
    const html = await (await fetch(`https://www.youtube.com/${handle}/videos`, { headers: BROWSER })).text();
    const og = html.match(/<meta property="og:image" content="([^"]+)"/)?.[1];
    const k = html.indexOf('var ytInitialData = ');
    if (!og || k < 0) throw new Error(`No channel data for ${handle}`);
    const data = JSON.parse(html.slice(k + 20, html.indexOf(';</script>', k)));
    const grid = data.contents.twoColumnBrowseResultsRenderer.tabs.find((t) => t.tabRenderer?.selected).tabRenderer.content.richGridRenderer;
    const latest = grid.contents.map((c) => c.richItemRenderer?.content?.lockupViewModel).filter(Boolean).slice(0, 3)
      .map((l) => ({ id: l.contentId, title: l.metadata.lockupMetadataViewModel.title.content }));
    const base = slug(handle.slice(1));
    await toWebp(og.replace(/=s\d+-/, '=s240-'), dir.path(`avatar-${base}.webp`), 240);
    const videos = [];
    for (const v of latest) {
      const file = `video-${v.id}.webp`;
      // hq720 is 16:9 at 1280 wide on recent uploads; mqdefault (320 wide) is always there.
      try { await toWebp(`https://i.ytimg.com/vi/${v.id}/hq720.jpg`, dir.path(file), 640); }
      catch { await toWebp(`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`, dir.path(file), 640); }
      videos.push({ id: v.id, title: v.title, url: `https://www.youtube.com/watch?v=${v.id}`, thumb: dir.url(file) });
    }
    channels[name] = { handle, url: `https://www.youtube.com/${handle}`, avatar: dir.url(`avatar-${base}.webp`), videos };
    await wait(1500);
  }
  dir.prune();
  const out = {
    _note: 'Generated by scripts/fetch-2026-media.mjs youtube. Each channel\'s photo and its three latest uploads (thumbnails saved under src/assets/2026/youtube), from the public channel page. Videos open on YouTube; nothing is embedded.',
    fetched: new Date().toISOString().slice(0, 10),
    channels,
  };
  const file = join(root, 'src/2026/data/media.youtube.json');
  writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
  console.log(`Wrote ${file}: ${Object.keys(channels).length} channels, ${Object.values(channels).reduce((n, c) => n + c.videos.length, 0)} videos.`);
}

/** The first TikTok video ID of each gallery item, read from content.ts so the list lives in one place. */
function fitnessClips() {
  const src = readFileSync(join(root, 'src/ts/2026/content.ts'), 'utf8');
  const block = src.slice(src.indexOf('  items: ['), src.indexOf('] as FitnessItem[]'));
  return block.split('\n').filter((l) => l.includes('fit(')).map((l) => l.match(/tt\('(\d+)'\)/)?.[1]).filter(Boolean);
}

async function fitness() {
  const dir = assetDir('fitness', ['tt-']);
  const clips = {};
  for (const id of fitnessClips()) {
    const page = await fetch(`https://www.tiktok.com/@balogun_sogo/video/${id}`, { headers: BROWSER });
    const html = await page.text();
    const json = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/)?.[1];
    const item = json && JSON.parse(json).__DEFAULT_SCOPE__?.['webapp.video-detail']?.itemInfo?.itemStruct;
    if (!item?.video?.playAddr) { console.warn(`No video data for ${id}; it keeps its placeholder.`); continue; }
    // The video address only works with the cookies the page set.
    const cookie = page.headers.getSetCookie().map((c) => c.split(';')[0]).join('; ');
    const tmp = join(tmpdir(), `tt-${id}.mp4`);
    await download(item.video.playAddr, tmp, { ...BROWSER, Cookie: cookie, Referer: 'https://www.tiktok.com/' });
    const video = `tt-${id}.mp4`, poster = `tt-${id}.webp`;
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '28',
      '-vf', "scale=-2:'min(854,ih)'", '-pix_fmt', 'yuv420p', '-movflags', '+faststart', dir.path(video)]);
    rmSync(tmp, { force: true });
    // TikTok's cover address is signed and refuses a plain request; a frame of the clip stands in.
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-ss', '0.5', '-i', dir.path(video), '-frames:v', '1', '-vf', "scale='min(480,iw)':-2", '-c:v', 'libwebp', '-quality', '82', dir.path(poster)]);
    const [width, height, duration] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,duration', '-of', 'csv=p=0', dir.path(video)])
      .toString().trim().split(',').map(Number);
    clips[id] = { video: dir.url(video), poster: dir.url(poster), width, height, duration: Math.round(duration) };
    console.log(`${id}: ${width}×${height}, ${Math.round(duration)}s`);
    await wait(1500);
  }
  dir.prune();
  const out = {
    _note: 'Generated by scripts/fetch-2026-media.mjs fitness. Gallery clips from the author’s public TikTok posts, re-encoded without audio, with a frame of each as its poster (files under src/assets/2026/fitness). Keyed by TikTok video ID.',
    fetched: new Date().toISOString().slice(0, 10),
    clips,
  };
  const file = join(root, 'src/2026/data/media.fitness.json');
  writeFileSync(file, `${JSON.stringify(out, null, 2)}\n`);
  console.log(`Wrote ${file}: ${Object.keys(clips).length} clips.`);
}

const targets = { music, screen, liked, youtube, fitness };
const target = process.argv[2];
if (!targets[target]) {
  console.error(`Usage: node scripts/fetch-2026-media.mjs <${Object.keys(targets).join('|')}>`);
  process.exit(1);
}
await targets[target]();
