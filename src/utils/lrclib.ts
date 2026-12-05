import type { LyricLine } from '../types';
import { containsDevanagari, toHinglish } from './transliterate';
import { parseLyricsInput } from './typingEngine';

export interface LrcSearchRecord {
  id: number;
  trackName: string;
  artistName: string;
  albumName?: string;
  duration?: number;
  syncedLyrics?: string | null;
  plainLyrics?: string | null;
}

const CACHE_PREFIX = 'lt_lrclib_cache_v2_';

function getCachedLines(key: string): LyricLine[] | null {
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : null;
  } catch {
    return null;
  }
}

function setCachedLines(key: string, lines: LyricLine[]): void {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(lines));
  } catch {
    // Ignore storage quota errors
  }
}

function normalizeParsedLinesToHinglish(lines: LyricLine[]): LyricLine[] {
  return lines
    .map((line) => ({
      ...line,
      text: toHinglish(line.text),
    }))
    .filter((line) => line.text.length > 0);
}

async function fetchWithTimeout(url: string, timeoutMs = 4000): Promise<Response> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
  } finally {
    window.clearTimeout(timer);
  }
}

/**
 * Fetches synced timestamped lyrics from LRCLIB for a given song and artist.
 * Prefers Romanized/Hinglish tracks and transliterates Devanagari Hindi to Hinglish automatically.
 */
export async function fetchSyncedLyricsForSong(
  title: string,
  artist: string,
  bpm = 110,
): Promise<{ lines: LyricLine[]; hasSyncedTimestamps: boolean } | null> {
  const cacheKey = `${artist.toLowerCase()}__${title.toLowerCase()}`;
  const cached = getCachedLines(cacheKey);
  if (cached) {
    return { lines: cached, hasSyncedTimestamps: true };
  }

  try {
    const url = new URL('https://lrclib.net/api/search');
    url.searchParams.set('track_name', title);
    url.searchParams.set('artist_name', artist);

    const res = await fetchWithTimeout(url.toString(), 4000);
    if (!res.ok) return null;

    const data = (await res.json()) as LrcSearchRecord[];
    if (!Array.isArray(data) || data.length === 0) {
      const fallbackUrl = new URL('https://lrclib.net/api/search');
      fallbackUrl.searchParams.set('q', `${title} ${artist}`);
      const res2 = await fetchWithTimeout(fallbackUrl.toString(), 4000);
      if (!res2.ok) return null;
      const data2 = (await res2.json()) as LrcSearchRecord[];
      return pickBestLrcMatch(data2, bpm, cacheKey);
    }

    return pickBestLrcMatch(data, bpm, cacheKey);
  } catch {
    return null;
  }
}

function pickBestLrcMatch(
  records: LrcSearchRecord[],
  bpm: number,
  cacheKey: string,
): { lines: LyricLine[]; hasSyncedTimestamps: boolean } | null {
  // Prefer synced lyrics already in Roman/Hinglish script before falling back to Devanagari
  const romanSynced = records.find(
    (r) =>
      r.syncedLyrics &&
      r.syncedLyrics.trim().length > 0 &&
      !containsDevanagari(r.syncedLyrics),
  );
  const anySynced =
    romanSynced ?? records.find((r) => r.syncedLyrics && r.syncedLyrics.trim().length > 0);

  if (anySynced?.syncedLyrics) {
    const parsed = normalizeParsedLinesToHinglish(parseLyricsInput(anySynced.syncedLyrics, bpm));
    if (parsed.length > 0) {
      setCachedLines(cacheKey, parsed);
      return { lines: parsed, hasSyncedTimestamps: true };
    }
  }

  const romanPlain = records.find(
    (r) =>
      r.plainLyrics &&
      r.plainLyrics.trim().length > 0 &&
      !containsDevanagari(r.plainLyrics),
  );
  const anyPlain =
    romanPlain ?? records.find((r) => r.plainLyrics && r.plainLyrics.trim().length > 0);

  if (anyPlain?.plainLyrics) {
    const parsed = normalizeParsedLinesToHinglish(parseLyricsInput(anyPlain.plainLyrics, bpm));
    if (parsed.length > 0) {
      return { lines: parsed, hasSyncedTimestamps: false };
    }
  }

  return null;
}

/**
 * Searches LRCLIB catalog by free-text query for Custom Studio import.
 */
export async function searchLrclibTracks(query: string): Promise<LrcSearchRecord[]> {
  const q = query.trim();
  if (!q) return [];
  const url = new URL('https://lrclib.net/api/search');
  url.searchParams.set('q', q);
  const res = await fetch(url.toString(), { headers: { Accept: 'application/json' } });
  if (!res.ok) return [];
  const data = (await res.json()) as LrcSearchRecord[];
  return Array.isArray(data) ? data.slice(0, 12) : [];
}
