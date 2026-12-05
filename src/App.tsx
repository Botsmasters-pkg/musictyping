import { Lock, Send } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BrowseViews } from './components/BrowseViews';
import { CustomStudio } from './components/CustomStudio';
import { Footer } from './components/Footer';
import { Header, type PageRoute } from './components/Header';
import { HomeView } from './components/HomeView';
import { SongPlayerPage } from './components/SongPlayerPage';
import { BUILTIN_SONGS } from './data/songs';
import type { RunResult, Song, UserPreferences } from './types';
import { installSourceGuard } from './utils/sourceGuard';
import {
  clearResults,
  getBestResultForSong,
  loadCustomSongs,
  loadFavorites,
  loadPreferences,
  loadResults,
  loadViewedSongs,
  recordViewedSong,
  saveCustomSongs,
  savePreferences,
  saveResult,
  toggleFavoriteSong,
} from './utils/storage';

export function App() {
  const [prefs] = useState<UserPreferences>(() => loadPreferences());
  const [customSongs, setCustomSongs] = useState<Song[]>(() => loadCustomSongs());
  const [results, setResults] = useState<RunResult[]>(() => loadResults());
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => loadFavorites());
  const [viewedIds, setViewedIds] = useState<string[]>(() => loadViewedSongs());

  const [route, setRoute] = useState<PageRoute>('home');
  const [activeSongId, setActiveSongId] = useState<string>(BUILTIN_SONGS[0].id);
  const [onlineSongs, setOnlineSongs] = useState<Song[]>([]);
  const [selectedArtist, setSelectedArtist] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [marathonMode, setMarathonMode] = useState<boolean>(false);
  const [guardNotice, setGuardNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const allSongs = useMemo(
    () => [...customSongs, ...onlineSongs, ...BUILTIN_SONGS],
    [customSongs, onlineSongs],
  );

  const activeSong = useMemo(
    () => allSongs.find((s) => s.id === activeSongId) ?? BUILTIN_SONGS[0],
    [allSongs, activeSongId],
  );

  useEffect(() => {
    savePreferences(prefs);
  }, [prefs]);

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
      () => {},
    );
    return () => {
      cleanup();
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const openSong = (song: Song, isMarathon = false) => {
    if (!allSongs.some((s) => s.id === song.id)) {
      setOnlineSongs((prev) => [song, ...prev.filter((s) => s.id !== song.id)]);
    }
    setActiveSongId(song.id);
    setMarathonMode(isMarathon);
    setViewedIds(recordViewedSong(song.id));
    setRoute('song');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAttachVideo = (songId: string, youtubeId: string) => {
    const patch = (list: Song[]) =>
      list.map((s) =>
        s.id === songId
          ? {
              ...s,
              youtubeId,
              coverUrl: `https://i.ytimg.com/vi/${youtubeId}/mqdefault.jpg`,
            }
          : s,
      );
    setOnlineSongs(patch);
    setCustomSongs((prev) => {
      const updated = patch(prev);
      saveCustomSongs(updated);
      return updated;
    });
  };

  const handleNavigate = (nextRoute: PageRoute) => {
    setMarathonMode(false);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRandomSong = () => {
    const pool = allSongs.filter((s) => s.id !== activeSongId);
    const list = pool.length > 0 ? pool : allSongs;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) openSong(pick, false);
  };

  const handleQuickPlay = () => {
    const pick = BUILTIN_SONGS[0];
    if (pick) openSong(pick, false);
  };

  const handleStartMarathon = () => {
    const pick = allSongs[0];
    if (pick) openSong(pick, true);
  };

  const handleNextSong = () => {
    const idx = allSongs.findIndex((s) => s.id === activeSong.id);
    const next = allSongs[(idx + 1) % allSongs.length] ?? BUILTIN_SONGS[0];
    openSong(next, marathonMode);
  };

  const handleSelectArtist = (artistName: string) => {
    setSelectedArtist(artistName);
    setRoute('artist-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSearchSubmit = (q: string) => {
    setSearchQuery(q);
    if (q.trim()) {
      setRoute('search');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCreateAndPlay = (song: Song) => {
    const updated = [song, ...customSongs];
    setCustomSongs(updated);
    saveCustomSongs(updated);
    openSong(song, false);
  };

  const handleFinishRun = (result: RunResult) => {
    setResults(saveResult(result));
  };

  const handleToggleFavorite = (songId: string) => {
    setFavoriteIds(toggleFavoriteSong(songId));
  };

  return (
    <div id="app">
      <Header
        route={route}
        searchQuery={searchQuery}
        onNavigate={handleNavigate}
        onRandomSong={handleRandomSong}
        onSearchSubmit={handleSearchSubmit}
      />

      <main id="main">
        {route === 'home' && (
          <HomeView
            songs={allSongs}
            onSelectSong={(s) => openSong(s, false)}
            onSelectArtist={handleSelectArtist}
            onNavigate={handleNavigate}
          />
        )}

        {route === 'song' && (
          <SongPlayerPage
            song={activeSong}
            allSongs={allSongs}
            isFavorite={favoriteIds.includes(activeSong.id)}
            personalBest={getBestResultForSong(results, activeSong.id)}
            options={prefs.options}
            keySound={prefs.keySound}
            marathonMode={marathonMode}
            onToggleFavorite={handleToggleFavorite}
            onAttachYouTubeVideo={handleAttachVideo}
            onSelectSong={(s) => openSong(s, false)}
            onSelectArtist={handleSelectArtist}
            onNavigate={handleNavigate}
            onNextSong={handleNextSong}
            onFinishRun={handleFinishRun}
          />
        )}

        {route === 'custom' && <CustomStudio onCreateAndPlay={handleCreateAndPlay} />}

        {route !== 'home' && route !== 'song' && route !== 'custom' && (
          <BrowseViews
            route={route}
            songs={allSongs}
            searchQuery={searchQuery}
            selectedArtist={selectedArtist}
            favoriteIds={favoriteIds}
            viewedIds={viewedIds}
            results={results}
            onSelectSong={(s) => openSong(s, false)}
            onSelectArtist={handleSelectArtist}
            onNavigate={handleNavigate}
            onRandomSong={handleRandomSong}
            onClearHistory={() => {
              clearResults();
              setResults([]);
            }}
          />
        )}
      </main>

      <Footer
        onNavigate={handleNavigate}
        onQuickPlay={handleQuickPlay}
        onRandomSong={handleRandomSong}
        onStartMarathon={handleStartMarathon}
      />

      <a
        href="https://t.me/TOXIC_ADMINN"
        target="_blank"
        rel="noopener noreferrer"
        className="corner-tg-badge"
        aria-label="Contact on Telegram @TOXIC_ADMINN"
      >
        <span className="corner-tg-icon">
          <Send size={12} />
        </span>
        <span>@TOXIC_ADMINN</span>
      </a>

      {guardNotice && (
        <div className="guard-toast" role="status" aria-live="polite">
          <Lock size={15} style={{ color: 'var(--accent2)' }} />
          <span>{guardNotice}</span>
        </div>
      )}
    </div>
  );
}

export default App;
