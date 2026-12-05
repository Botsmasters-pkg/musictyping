import { Lock } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { CustomStudio } from './components/CustomStudio';
import { Header, type AppTab } from './components/Header';
import { ResultsView } from './components/ResultsView';
import { SongBrowser } from './components/SongBrowser';
import { StatsView } from './components/StatsView';
import { TypingArena } from './components/TypingArena';
import { BUILTIN_SONGS } from './data/songs';
import type { KeySound, RunResult, Song, TypingOptions, UserPreferences } from './types';
import { audioEngine } from './utils/audioEngine';
import { installSourceGuard, SOURCE_NOTICE } from './utils/sourceGuard';
import {
  clearResults,
  getBestResultForSong,
  loadCustomSongs,
  loadPreferences,
  loadResults,
  saveCustomSongs,
  savePreferences,
  saveResult,
} from './utils/storage';

const KEY_SOUND_ORDER: KeySound[] = ['thock', 'mechanical', 'typewriter', 'synth', 'off'];

export function App() {
  const [prefs, setPrefs] = useState<UserPreferences>(() => loadPreferences());
  const [customSongs, setCustomSongs] = useState<Song[]>(() => loadCustomSongs());
  const [results, setResults] = useState<RunResult[]>(() => loadResults());
  const [activeTab, setActiveTab] = useState<AppTab>('play');
  const [selectedSongId, setSelectedSongId] = useState<string>(BUILTIN_SONGS[0].id);
  const [lastResult, setLastResult] = useState<RunResult | null>(null);
  const [isNewBest, setIsNewBest] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [guardNotice, setGuardNotice] = useState<string | null>(null);
  const [devToolsOpen, setDevToolsOpen] = useState(false);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const cleanup = installSourceGuard(
      (msg) => {
        setGuardNotice(msg);
        if (noticeTimerRef.current !== null) {
          window.clearTimeout(noticeTimerRef.current);
        }
        noticeTimerRef.current = window.setTimeout(() => {
          setGuardNotice(null);
        }, 3200);
      },
      (open) => {
        setDevToolsOpen(open);
        if (open) audioEngine.stopBeat();
      },
    );
    return () => {
      cleanup();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const allSongs = useMemo(() => [...customSongs, ...BUILTIN_SONGS], [customSongs]);

  const activeSong = useMemo(
    () => allSongs.find((s) => s.id === selectedSongId) ?? BUILTIN_SONGS[0],
    [allSongs, selectedSongId],
  );

  // Sync theme attribute and audio config
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', prefs.theme);
    audioEngine.setMusicConfig(prefs.musicEnabled, prefs.musicVolume);
    audioEngine.setSfxVolume(prefs.sfxVolume);
    savePreferences(prefs);
  }, [prefs]);

  const updatePrefs = (patch: Partial<UserPreferences>) => {
    setPrefs((prev) => ({ ...prev, ...patch }));
  };

  const updateOptions = (patch: Partial<TypingOptions>) => {
    setPrefs((prev) => ({
      ...prev,
      options: { ...prev.options, ...patch },
    }));
  };

  const handleCycleKeySound = () => {
    const idx = KEY_SOUND_ORDER.indexOf(prefs.keySound);
    const next = KEY_SOUND_ORDER[(idx + 1) % KEY_SOUND_ORDER.length];
    updatePrefs({ keySound: next });
    audioEngine.playKeySound(next, false);
  };

  const handleSelectAndPlay = (song: Song) => {
    setSelectedSongId(song.id);
    setLastResult(null);
    setRunKey((k) => k + 1);
    setActiveTab('play');
  };

  const handleCreateAndPlay = (song: Song) => {
    const updated = [song, ...customSongs];
    setCustomSongs(updated);
    saveCustomSongs(updated);
    handleSelectAndPlay(song);
  };

  const handleDeleteCustomSong = (songId: string) => {
    const updated = customSongs.filter((s) => s.id !== songId);
    setCustomSongs(updated);
    saveCustomSongs(updated);
    if (selectedSongId === songId) {
      setSelectedSongId(BUILTIN_SONGS[0].id);
    }
  };

  const handleFinishRun = (result: RunResult) => {
    const previousBest = getBestResultForSong(results, result.songId);
    const beatBest = !previousBest || result.wpm > previousBest.wpm;
    const updated = saveResult(result);
    setResults(updated);
    setIsNewBest(beatBest);
    setLastResult(result);
  };

  const handleNextSong = () => {
    const currentIdx = allSongs.findIndex((s) => s.id === activeSong.id);
    const nextSong = allSongs[(currentIdx + 1) % allSongs.length] ?? BUILTIN_SONGS[0];
    handleSelectAndPlay(nextSong);
  };

  const handleReplay = () => {
    setLastResult(null);
    setRunKey((k) => k + 1);
  };

  const songBest = useMemo(
    () => getBestResultForSong(results, activeSong.id),
    [results, activeSong.id],
  );

  return (
    <div
      className="app-shell"
      style={
        {
          '--song-accent': activeSong.accent,
          '--song-accent-2': activeSong.accentSecondary,
        } as React.CSSProperties
      }
    >
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-orb ambient-orb-1" />
        <div className="ambient-orb ambient-orb-2" />
      </div>

      <Header
        activeTab={activeTab}
        onTabChange={(tab) => {
          setActiveTab(tab);
          if (tab !== 'play') audioEngine.stopBeat();
        }}
        theme={prefs.theme}
        onThemeChange={(theme) => updatePrefs({ theme })}
        musicEnabled={prefs.musicEnabled}
        onToggleMusic={() => updatePrefs({ musicEnabled: !prefs.musicEnabled })}
        keySound={prefs.keySound}
        onCycleKeySound={handleCycleKeySound}
      />

      <main className="main-container">
        {activeTab === 'play' &&
          (lastResult ? (
            <ResultsView
              result={lastResult}
              isNewBest={isNewBest}
              onReplay={handleReplay}
              onNextSong={handleNextSong}
              onOpenSongs={() => {
                setLastResult(null);
                setActiveTab('songs');
              }}
            />
          ) : (
            <TypingArena
              key={`${activeSong.id}-${runKey}`}
              song={activeSong}
              options={prefs.options}
              keySound={prefs.keySound}
              musicEnabled={prefs.musicEnabled}
              personalBest={songBest}
              onUpdateOptions={updateOptions}
              onOpenSongs={() => {
                audioEngine.stopBeat();
                setActiveTab('songs');
              }}
              onFinishRun={handleFinishRun}
            />
          ))}

        {activeTab === 'songs' && (
          <SongBrowser
            songs={allSongs}
            selectedSongId={activeSong.id}
            results={results}
            onSelectAndPlay={handleSelectAndPlay}
            onOpenStudio={() => setActiveTab('studio')}
            onDeleteCustomSong={handleDeleteCustomSong}
          />
        )}

        {activeTab === 'studio' && <CustomStudio onCreateAndPlay={handleCreateAndPlay} />}

        {activeTab === 'stats' && (
          <StatsView
            results={results}
            customSongsCount={customSongs.length}
            onClearHistory={() => {
              clearResults();
              setResults([]);
            }}
          />
        )}
      </main>

      <footer className="site-footer">
        LyricsTyping Studio · Synthesized Web Audio Beats &amp; Local Persistence · Press{' '}
        <span className="kbd-hint">Esc</span> anytime to restart a track
      </footer>

      {guardNotice && !devToolsOpen && (
        <div className="guard-toast" role="status" aria-live="polite">
          <Lock size={16} style={{ color: 'var(--accent-2)' }} />
          <span>{guardNotice}</span>
        </div>
      )}

      {devToolsOpen && (
        <div className="guard-lock-screen" role="alert">
          <div className="guard-lock-card">
            <div className="brand-logo" style={{ width: 54, height: 54, borderRadius: 16 }}>
              <Lock size={26} />
            </div>
            <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Source Inspection Protected</h2>
            <p style={{ margin: 0, color: 'var(--accent-2)', fontWeight: 700, fontSize: '1.02rem' }}>
              {SOURCE_NOTICE}
            </p>
            <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Close Developer Tools to resume playing.
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
