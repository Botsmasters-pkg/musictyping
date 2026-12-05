import type { Achievement, RunResult, Song, UserPreferences } from '../types';

const PREFS_KEY = 'lyricstyping_prefs_v1';
const RESULTS_KEY = 'lyricstyping_results_v1';
const CUSTOM_SONGS_KEY = 'lyricstyping_custom_songs_v1';

export const DEFAULT_PREFS: UserPreferences = {
  theme: 'midnight',
  keySound: 'thock',
  musicEnabled: true,
  musicVolume: 0.35,
  sfxVolume: 0.55,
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
    // Do not persist ephemeral blob URLs across reloads
    const serializable = songs.map((s) => ({
      ...s,
      audioUrl: s.audioUrl?.startsWith('blob:') ? undefined : s.audioUrl,
    }));
    localStorage.setItem(CUSTOM_SONGS_KEY, JSON.stringify(serializable));
  } catch {
    // Ignore
  }
}

export function getBestResultForSong(results: RunResult[], songId: string): RunResult | undefined {
  return results
    .filter((r) => r.songId === songId)
    .sort((a, b) => b.wpm - a.wpm || b.accuracy - a.accuracy)[0];
}

export function computeAchievements(results: RunResult[], customSongsCount: number): Achievement[] {
  const bestWpm = results.reduce((max, r) => Math.max(max, r.wpm), 0);
  const bestCombo = results.reduce((max, r) => Math.max(max, r.maxCombo), 0);
  const uniqueSongs = new Set(results.map((r) => r.songId)).size;
  const hasPerfectAcc = results.some((r) => r.accuracy === 100);
  const hasRaceWin = results.some((r) => r.raceWon === true);

  return [
    {
      id: 'first-track',
      title: 'Soundcheck Complete',
      description: 'Finish your first lyrics typing run.',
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
      id: 'race-champ',
      title: 'Headliner',
      description: 'Win a Bot Race match.',
      icon: '🏆',
      unlocked: hasRaceWin,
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
      title: 'Studio Producer',
      description: 'Create a custom song in Custom Studio.',
      icon: '🎛️',
      unlocked: customSongsCount >= 1,
    },
  ];
}
