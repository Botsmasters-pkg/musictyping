import { Disc3, Play, Plus, Search, Shuffle, Trash2, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Difficulty, Genre, RunResult, Song } from '../types';
import { getBestResultForSong } from '../utils/storage';
import { formatTime } from '../utils/typingEngine';

interface SongBrowserProps {
  songs: Song[];
  selectedSongId: string;
  results: RunResult[];
  onSelectAndPlay: (song: Song) => void;
  onOpenStudio: () => void;
  onDeleteCustomSong: (songId: string) => void;
}

const GENRES: Array<'All' | Genre> = [
  'All',
  'Synthwave',
  'Pop',
  'Hip-Hop',
  'Lo-Fi',
  'Bollywood',
  'Rock',
  'Acoustic',
  'Custom',
];

const DIFFICULTIES: Array<'All' | Difficulty> = ['All', 'Easy', 'Medium', 'Hard', 'Expert'];

export function SongBrowser({
  songs,
  selectedSongId,
  results,
  onSelectAndPlay,
  onOpenStudio,
  onDeleteCustomSong,
}: SongBrowserProps) {
  const [query, setQuery] = useState('');
  const [genre, setGenre] = useState<'All' | Genre>('All');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');

  const filteredSongs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return songs.filter((song) => {
      if (genre !== 'All' && song.genre !== genre) return false;
      if (difficulty !== 'All' && song.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        song.title.toLowerCase().includes(q) ||
        song.artist.toLowerCase().includes(q) ||
        song.genre.toLowerCase().includes(q) ||
        song.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [songs, query, genre, difficulty]);

  const handleShufflePlay = () => {
    const pool = filteredSongs.length > 0 ? filteredSongs : songs;
    if (pool.length === 0) return;
    const pick = pool[Math.floor(Math.random() * pool.length)];
    onSelectAndPlay(pick);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <section className="glass-panel hero-banner">
        <div>
          <div className="hero-kicker">
            <Disc3 size={14} />
            Rhythm Lyrics Library
          </div>
          <h1 className="hero-title">Type to the Beat of Every Verse</h1>
          <p className="hero-desc">
            Pick a track across Synthwave, Pop, Hip-Hop, Lo-Fi, Bollywood, or Acoustic — or import
            your own lyrics &amp; <code>.lrc</code> files in Custom Studio.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <button type="button" className="btn-primary" onClick={handleShufflePlay}>
            <Shuffle size={16} />
            Shuffle &amp; Play
          </button>
          <button type="button" className="btn-secondary" onClick={onOpenStudio}>
            <Plus size={16} />
            Add Custom Song
          </button>
        </div>
      </section>

      <section className="filter-toolbar">
        <div className="search-row">
          <div className="search-box">
            <Search size={17} style={{ color: 'var(--text-muted)' }} />
            <input
              type="text"
              placeholder="Search songs, artists, tags (e.g. synth, hinglish, fast flow)..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by difficulty"
            className="theme-select"
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value as 'All' | Difficulty)}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                Difficulty: {d}
              </option>
            ))}
          </select>
        </div>

        <div className="pill-row">
          {GENRES.map((g) => (
            <button
              key={g}
              type="button"
              className={`filter-pill ${genre === g ? 'active' : ''}`}
              onClick={() => setGenre(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </section>

      {filteredSongs.length === 0 ? (
        <div className="glass-panel" style={{ padding: '42px', textAlign: 'center' }}>
          <p style={{ margin: '0 0 12px', color: 'var(--text-secondary)' }}>
            No tracks matched your filters.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setQuery('');
              setGenre('All');
              setDifficulty('All');
            }}
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="song-grid">
          {filteredSongs.map((song) => {
            const best = getBestResultForSong(results, song.id);
            const isSelected = song.id === selectedSongId;
            return (
              <div
                key={song.id}
                role="button"
                tabIndex={0}
                className={`song-card ${isSelected ? 'selected' : ''}`}
                onClick={() => onSelectAndPlay(song)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectAndPlay(song);
                  }
                }}
              >
                <div
                  className="song-cover"
                  style={{
                    background: `linear-gradient(135deg, ${song.accent}, ${song.accentSecondary})`,
                  }}
                >
                  <span className="song-cover-badge">{song.genre}</span>
                  <span className="song-cover-badge">{song.bpm} BPM</span>
                </div>

                <div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
                    }}
                  >
                    <h3 style={{ margin: 0, fontSize: '1.04rem', fontWeight: 700 }}>
                      {song.title}
                    </h3>
                    <span className={`diff-badge diff-${song.difficulty}`}>{song.difficulty}</span>
                  </div>
                  <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                    {song.artist}
                  </p>
                </div>

                <div className="song-meta-row">
                  <span>
                    {song.lines.length} lines · {formatTime(song.durationSec)}
                  </span>
                  {best ? (
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        color: 'var(--good)',
                        fontWeight: 700,
                      }}
                    >
                      <Trophy size={13} />
                      {best.wpm} WPM ({best.grade})
                    </span>
                  ) : (
                    <span style={{ color: 'var(--text-muted)' }}>Not played yet</span>
                  )}
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '8px',
                    marginTop: 'auto',
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--accent-2)',
                    }}
                  >
                    <Play size={14} fill="currentColor" />
                    Play Track
                  </span>

                  {song.isCustom && (
                    <button
                      type="button"
                      className="icon-chip"
                      title="Delete custom track"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteCustomSong(song.id);
                      }}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
