import { useEffect, useMemo, useState } from 'react';
import type { RunResult, Song } from '../types';
import { searchLrclibTracks, type LrcSearchRecord } from '../utils/lrclib';
import { toHinglish } from '../utils/transliterate';
import { formatTime, parseLyricsInput } from '../utils/typingEngine';
import type { PageRoute } from './Header';
import { getArtistSummaries } from './HomeView';
import { SongCard } from './SongCard';

interface BrowseViewsProps {
  route: PageRoute;
  songs: Song[];
  searchQuery: string;
  selectedArtist: string;
  favoriteIds: string[];
  viewedIds: string[];
  results: RunResult[];
  onSelectSong: (song: Song) => void;
  onSelectArtist: (artist: string) => void;
  onNavigate: (route: PageRoute) => void;
  onRandomSong: () => void;
  onClearHistory: () => void;
}

const LETTERS = ['All', ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')];
const DECADES: Array<Song['decade']> = ['2020s', '2010s', '2000s', '1990s', '1980s', '1970s'];

export function BrowseViews({
  route,
  songs,
  searchQuery,
  selectedArtist,
  favoriteIds,
  viewedIds,
  results,
  onSelectSong,
  onSelectArtist,
  onNavigate,
  onRandomSong,
  onClearHistory,
}: BrowseViewsProps) {
  const [letter, setLetter] = useState('All');
  const [decade, setDecade] = useState<Song['decade']>('2010s');
  const [onlineMatches, setOnlineMatches] = useState<LrcSearchRecord[]>([]);
  const [searchingOnline, setSearchingOnline] = useState(false);

  const artists = useMemo(() => getArtistSummaries(songs), [songs]);

  useEffect(() => {
    if (route !== 'search' || !searchQuery.trim()) {
      setOnlineMatches([]);
      return;
    }
    let active = true;
    setSearchingOnline(true);
    void searchLrclibTracks(searchQuery)
      .then((list) => {
        if (!active) return;
        setOnlineMatches(list.filter((r) => r.syncedLyrics || r.plainLyrics));
      })
      .catch(() => {
        if (active) setOnlineMatches([]);
      })
      .finally(() => {
        if (active) setSearchingOnline(false);
      });
    return () => {
      active = false;
    };
  }, [route, searchQuery]);

  const handlePlayOnlineMatch = (rec: LrcSearchRecord) => {
    const raw = rec.syncedLyrics || rec.plainLyrics || '';
    const converted = raw
      .split(/\r?\n/)
      .map((l) => toHinglish(l))
      .join('\n');
    const lines = parseLyricsInput(converted, 110);
    if (lines.length === 0) return;

    const durSec = Math.max(30, Math.round(rec.duration || lines[lines.length - 1].endSec));
    const mins = Math.floor(durSec / 60);
    const secs = durSec % 60;

    onSelectSong({
      id: `lrclib-${rec.id}`,
      title: rec.trackName,
      artist: rec.artistName,
      genre: 'Pop',
      difficulty: 'Medium',
      bpm: 110,
      viewsLabel: 'Online',
      durationSec: durSec,
      durationLabel: `${mins}:${secs.toString().padStart(2, '0')}`,
      released: '2026',
      decade: '2020s',
      section: 'new',
      accent: '#7c5cfc',
      accentSecondary: '#2dd4bf',
      tags: ['lrclib', 'hinglish'],
      isCustom: true,
      lines,
    });
  };

  if (route === 'popular') {
    return (
      <section className="section">
        <div className="section-head">
          <h2>🏆 Popular Songs</h2>
          <span className="section-link">{songs.length} tracks</span>
        </div>
        <div className="grid">
          {songs.map((s) => (
            <SongCard key={s.id} song={s} onSelect={onSelectSong} />
          ))}
        </div>
      </section>
    );
  }

  if (route === 'browse') {
    const filtered =
      letter === 'All'
        ? songs
        : songs.filter((s) => s.title.toUpperCase().startsWith(letter));
    return (
      <section className="section">
        <div className="section-head">
          <h2>🔤 A–Z Song Directory</h2>
          <span className="section-link">{filtered.length} songs</span>
        </div>
        <div className="pill-row" style={{ marginBottom: '20px' }}>
          {LETTERS.map((l) => (
            <button
              key={l}
              type="button"
              className={`pill-btn ${letter === l ? 'active' : ''}`}
              onClick={() => setLetter(l)}
            >
              {l}
            </button>
          ))}
        </div>
        {filtered.length === 0 ? (
          <div className="panel-box">No songs starting with “{letter}” yet. Try Add Song!</div>
        ) : (
          <div className="grid">
            {filtered.map((s) => (
              <SongCard key={s.id} song={s} onSelect={onSelectSong} />
            ))}
          </div>
        )}
      </section>
    );
  }

  if (route === 'decades') {
    const filtered = songs.filter((s) => s.decade === decade);
    return (
      <section className="section">
        <div className="section-head">
          <h2>📅 Browse by Decade</h2>
        </div>
        <div className="pill-row" style={{ marginBottom: '20px' }}>
          {DECADES.map((d) => (
            <button
              key={d}
              type="button"
              className={`pill-btn ${decade === d ? 'active' : ''}`}
              onClick={() => setDecade(d)}
            >
              {d}
            </button>
          ))}
        </div>
        {filtered.length === 0 ? (
          <div className="panel-box">No songs in {decade} yet. Use Add Song to import any track!</div>
        ) : (
          <div className="grid">
            {filtered.map((s) => (
              <SongCard key={s.id} song={s} onSelect={onSelectSong} />
            ))}
          </div>
        )}
      </section>
    );
  }

  if (route === 'artists') {
    return (
      <section className="section">
        <div className="section-head">
          <h2>🎤 Top Artists</h2>
        </div>
        <div className="artist-grid">
          {artists.map((a) => (
            <button
              key={a.name}
              type="button"
              className="artist-card"
              onClick={() => onSelectArtist(a.name)}
            >
              <div className="artist-avatar">{a.initials}</div>
              <div className="artist-name">{a.name}</div>
              <div className="artist-meta">
                {a.count} {a.count === 1 ? 'song' : 'songs'}
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  }

  if (route === 'artist-detail') {
    const artistSongs = songs.filter((s) => s.artist === selectedArtist);
    return (
      <section className="section">
        <div className="breadcrumb">
          <button type="button" onClick={() => onNavigate('home')}>
            Home
          </button>
          <span>›</span>
          <button type="button" onClick={() => onNavigate('artists')}>
            Artists
          </button>
          <span>›</span>
          <span>{selectedArtist}</span>
        </div>
        <div className="section-head">
          <h2>🎤 {selectedArtist}</h2>
          <span className="section-link">{artistSongs.length} songs</span>
        </div>
        <div className="grid">
          {artistSongs.map((s) => (
            <SongCard key={s.id} song={s} onSelect={onSelectSong} />
          ))}
        </div>
      </section>
    );
  }

  if (route === 'search') {
    const q = searchQuery.trim().toLowerCase();
    const matched = songs.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.tags.some((t) => t.toLowerCase().includes(q)),
    );
    return (
      <section className="section">
        <div className="section-head">
          <h2>🔍 Search Results for “{searchQuery}”</h2>
          <button type="button" className="section-link" onClick={() => onNavigate('custom')}>
            + Add Custom YouTube Song
          </button>
        </div>

        {matched.length > 0 && (
          <div className="grid" style={{ marginBottom: '28px' }}>
            {matched.map((s) => (
              <SongCard key={s.id} song={s} onSelect={onSelectSong} />
            ))}
          </div>
        )}

        <div className="panel-box">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '10px', flexWrap: 'wrap' }}>
            <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>
              🌐 Online Synced Lyrics Matches (LRCLIB)
            </h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--txt3)' }}>
              {searchingOnline ? 'Searching millions of tracks...' : `${onlineMatches.length} songs found`}
            </span>
          </div>

          {!searchingOnline && onlineMatches.length === 0 ? (
            <p style={{ color: 'var(--txt2)', fontSize: '0.9rem' }}>
              No online lyrics matched “{searchQuery}”. Try another song or use Add Song.
            </p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {onlineMatches.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  className="btn-outline"
                  style={{ justifyContent: 'space-between', borderRadius: '12px', textAlign: 'left' }}
                  onClick={() => handlePlayOnlineMatch(rec)}
                >
                  <span>
                    <strong>{rec.trackName}</strong> — {rec.artistName}
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--teal)', fontWeight: 700 }}>
                    ▶ Play {rec.syncedLyrics ? '(Synced)' : '(Lyrics)'}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    );
  }

  if (route === 'viewed') {
    const list = viewedIds.map((id) => songs.find((s) => s.id === id)).filter(Boolean) as Song[];
    return (
      <section className="section">
        <div className="section-head">
          <h2>👁 Viewed Songs</h2>
        </div>
        {list.length === 0 ? (
          <div className="panel-box">No viewed songs yet. Click any song card to start!</div>
        ) : (
          <div className="grid">
            {list.map((s) => (
              <SongCard key={s.id} song={s} onSelect={onSelectSong} />
            ))}
          </div>
        )}
      </section>
    );
  }

  if (route === 'favorites') {
    const list = favoriteIds.map((id) => songs.find((s) => s.id === id)).filter(Boolean) as Song[];
    return (
      <section className="section">
        <div className="section-head">
          <h2>♥ Favorite Songs</h2>
        </div>
        {list.length === 0 ? (
          <div className="panel-box">
            No favorites yet. Open a song and click “Add to Favorites”!
          </div>
        ) : (
          <div className="grid">
            {list.map((s) => (
              <SongCard key={s.id} song={s} onSelect={onSelectSong} />
            ))}
          </div>
        )}
      </section>
    );
  }

  if (route === 'history') {
    return (
      <section className="section">
        <div className="section-head">
          <h2>⏱ Play History</h2>
          {results.length > 0 && (
            <button type="button" className="btn-outline" onClick={onClearHistory}>
              Clear History
            </button>
          )}
        </div>
        {results.length === 0 ? (
          <div className="panel-box">No completed runs yet. Play any track to record your WPM!</div>
        ) : (
          <div className="panel-box" style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }}>
              <thead>
                <tr style={{ textAlign: 'left', color: 'var(--txt3)', borderBottom: '1px solid var(--border2)' }}>
                  <th style={{ padding: '10px' }}>Song</th>
                  <th style={{ padding: '10px' }}>Mode</th>
                  <th style={{ padding: '10px' }}>WPM</th>
                  <th style={{ padding: '10px' }}>Accuracy</th>
                  <th style={{ padding: '10px' }}>Score</th>
                  <th style={{ padding: '10px' }}>Grade</th>
                  <th style={{ padding: '10px' }}>Time</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r) => (
                  <tr key={r.id} style={{ borderBottom: '1px solid var(--border2)' }}>
                    <td style={{ padding: '10px', fontWeight: 600 }}>
                      {r.songTitle} <span style={{ color: 'var(--txt3)', fontWeight: 400 }}>· {r.artist}</span>
                    </td>
                    <td style={{ padding: '10px', textTransform: 'capitalize' }}>{r.mode}</td>
                    <td style={{ padding: '10px', color: 'var(--teal)', fontWeight: 700 }}>{r.wpm}</td>
                    <td style={{ padding: '10px' }}>{r.accuracy}%</td>
                    <td style={{ padding: '10px' }}>{r.score}</td>
                    <td style={{ padding: '10px', fontWeight: 800 }}>{r.grade}</td>
                    <td style={{ padding: '10px', color: 'var(--txt3)' }}>{formatTime(r.elapsedSec)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    );
  }

  // Typing Guide
  return (
    <section className="section">
      <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
        <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>🚀 How to Improve Your Typing Speed</h1>
        <p style={{ color: 'var(--txt2)' }}>
          Whether you are a beginner or pushing past 100 WPM, typing synced song lyrics while
          watching the music video builds rhythm, muscle memory, and accuracy.
        </p>

        <div className="hud-5" style={{ gridTemplateColumns: 'repeat(3, minmax(0, 1fr))' }}>
          <div className="hud-box">
            <span className="hud-num">40</span>
            <span className="hud-lbl">Avg WPM (Beginner)</span>
          </div>
          <div className="hud-box">
            <span className="hud-num">80</span>
            <span className="hud-lbl">Avg WPM (Intermediate)</span>
          </div>
          <div className="hud-box">
            <span className="hud-num">120+</span>
            <span className="hud-lbl">Avg WPM (Advanced)</span>
          </div>
        </div>

        <div>
          <h3>🎯 The Basics: Home Row Position</h3>
          <p style={{ color: 'var(--txt2)', marginTop: '6px' }}>
            Place your left fingers on <span className="kbd-hint">ASDF</span> and right fingers on{' '}
            <span className="kbd-hint">JKL;</span>, with your thumbs resting on the Space bar.
          </p>
        </div>

        <div>
          <h3>🎵 Using Flow, Sprint &amp; Practice Modes</h3>
          <p style={{ color: 'var(--txt2)', marginTop: '6px' }}>
            Use <strong>Flow</strong> to type along with the live YouTube music video timestamps,{' '}
            <strong>Sprint</strong> to race at maximum speed, and <strong>Practice</strong> so the
            video automatically pauses if you fall behind.
          </p>
        </div>

        <div>
          <button type="button" className="btn-accent" onClick={onRandomSong}>
            🎲 Try a Random Song
          </button>
        </div>
      </div>
    </section>
  );
}
