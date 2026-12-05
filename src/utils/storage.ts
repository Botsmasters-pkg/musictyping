import type { Achievement, RunResult, Song, UserPreferences } from '../types';

const PREFS_KEY = 'lyricstyping_prefs_v2';
const RESULTS_KEY = 'lyricstyping_results_v2';
const CUSTOM_SONGS_KEY = 'lyricstyping_custom_songs_v2';
const FAVORITES_KEY = 'lyricstyping_favorites_v1';
const VIEWED_KEY = 'lyricstyping_viewed_v1';

export const DEFAULT_PREFS: UserPreferences = {
  theme: 'midnight',
  keySound: 'off',
  musicEnabled: true,
  musicVolume: 0.35,
  sfxVolume: 0.45,
  options: {
    punctuation: true,
    capitalization: true,
    strictMode: false,
    showKeyboard: false,
  },
};

export function loadPreferences(): UserPreferences {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<UserPreferences>;
    return {
      ...DEFAULT_PREFS,
      ...parsed,
      options: {
        ...DEFAULT_PREFS.options,
        ...(parsed.options ?? {}),
      },
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

export function savePreferences(prefs: UserPreferences): void {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadResults(): RunResult[] {
  try {
    const raw = localStorage.getItem(RESULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveResult(result: RunResult): RunResult[] {
  const existing = loadResults();
  const updated = [result, ...existing].slice(0, 120);
  try {
    localStorage.setItem(RESULTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
  return updated;
}

export function clearResults(): void {
  try {
    localStorage.removeItem(RESULTS_KEY);
  } catch {
    // Ignore
  }
}

export function loadCustomSongs(): Song[] {
  try {
    const raw = localStorage.getItem(CUSTOM_SONGS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomSongs(songs: Song[]): void {
  try {
    const serializable = songs.map((s) => ({
      ...s,
      audioUrl: s.audioUrl?.startsWith('blob:') ? undefined : s.audioUrl,
    }));
    localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore
  }
}

export function loadFavorites(): string[] {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function toggleFavoriteSong(songId: string): string[] {
  const current = loadFavorites();
  const exists = current.includes(songId);
  const next = exists ? current.filter((id) => id !== songId) : [songId, ...current];
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadViewedSongs(): string[] {
  try {
    const raw = localStorage.getItem(VIEWED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function recordViewedSong(songId: string): string[] {
  const current = loadViewedSongs().filter((id) => id !== songId);
  const next = [songId, ...current].slice(0, 50);
  try {
    localStorage.setItem(VIEWED_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function getBestResultForSong(results: RunResult[], songId: string): RunResult | undefined {
  return results
    .filter((r) => r.songId === songId)
    .sort((a, b) => b.score - a.score || b.wpm - a.wpm)[0];
}

export function computeAchievements(results: RunResult[], customSongsCount: number): Achievement[] {
  const bestWpm = results.reduce((max, r) => Math.max(max, r.wpm), 0);
  const bestCombo = results.reduce((max, r) => Math.max(max, r.maxCombo), 0);
  const uniqueSongs = new Set(results.map((r) => r.songId)).size;
  const hasPerfectAcc = results.some((r) => r.accuracy === 100);

  return [
    {
      id: 'first-track',
      title: 'Soundcheck Complete',
      description: 'Finish your first song typing run.',
      icon: '🎵',
      unlocked: results.length >= 1,
    },
    {
      id: 'speed-60',
      title: 'Radio Ready',
      description: 'Reach 60+ WPM on any song.',
      icon: '⚡',
      unlocked: bestWpm >= 60,
    },
    {
      id: 'speed-90',
      title: 'Double-Time Flow',
      description: 'Reach 90+ WPM on any song.',
      icon: '🔥',
      unlocked: bestWpm >= 90,
    },
    {
      id: 'flawless',
      title: 'Pitch Perfect',
      description: 'Finish a track with 100% accuracy.',
      icon: '💎',
      unlocked: hasPerfectAcc,
    },
    {
      id: 'combo-100',
      title: 'Unbroken Verse',
      description: 'Hit a 100+ character combo streak.',
      icon: '🎯',
      unlocked: bestCombo >= 100,
    },
    {
      id: 'crate-digger',
      title: 'Crate Digger',
      description: 'Complete at least 5 different tracks.',
      icon: '💿',
      unlocked: uniqueSongs >= 5,
    },
    {
      id: 'studio-producer',
      title: 'Custom DJ',
      description: 'Import a custom YouTube song or lyrics.',
      icon: '🎛️',
      unlocked: customSongsCount >= 1,
    },
  ];
}
