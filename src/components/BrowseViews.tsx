import { useMemo, useState } from 'react';
import type { RunResult, Song } from '../types';
import { formatTime } from '../utils/typingEngine';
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
const DECADES: Array<Song['decade']> = ['2020s', '2010s', '2000s', '1990s', '1980s'];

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

  const artists = useMemo(() => getArtistSummaries(songs), [songs]);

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
            + Import any song via YouTube &amp; LRCLIB
          </button>
        </div>
        {matched.length === 0 ? (
          <div className="panel-box" style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <p>No local track matched “{searchQuery}”.</p>
            <div>
              <button type="button" className="btn-accent" onClick={() => onNavigate('custom')}>
                Search LRCLIB &amp; Add YouTube Song
              </button>
            </div>
          </div>
        ) : (
          <div className="grid">
            {matched.map((s) => (
              <SongCard key={s.id} song={s} onSelect={onSelectSong} />
            ))}
          </div>
        )}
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
