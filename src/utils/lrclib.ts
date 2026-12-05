import type { LyricLine } from '../types';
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

const CACHE_PREFIX = 'lt_lrclib_cache_v1_';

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

/**
 * Fetches synced timestamped lyrics from LRCLIB for a given song and artist.
 * Falls back gracefully to null if unavailable.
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

    const res = await fetch(url.toString(), {
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) return null;

    const data = (await res.json()) as LrcSearchRecord[];
    if (!Array.isArray(data) || data.length === 0) {
      // Retry with general query
      const fallbackUrl = new URL('https://lrclib.net/api/search');
      fallbackUrl.searchParams.set('q', `${title} ${artist}`);
      const res2 = await fetch(fallbackUrl.toString());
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
  const withSynced = records.find((r) => r.syncedLyrics && r.syncedLyrics.trim().length > 0);
  if (withSynced?.syncedLyrics) {
    const parsed = parseLyricsInput(withSynced.syncedLyrics, bpm);
    if (parsed.length > 0) {
      setCachedLines(cacheKey, parsed);
      return { lines: parsed, hasSyncedTimestamps: true };
    }
  }

  const withPlain = records.find((r) => r.plainLyrics && r.plainLyrics.trim().length > 0);
  if (withPlain?.plainLyrics) {
    const parsed = parseLyricsInput(withPlain.plainLyrics, bpm);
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
