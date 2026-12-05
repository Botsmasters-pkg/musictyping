import { useMemo, useState } from 'react';
import type { Genre, Song } from '../types';
import type { PageRoute } from './Header';
import { SongCard } from './SongCard';

interface HomeViewProps {
  songs: Song[];
  onSelectSong: (song: Song) => void;
  onSelectArtist: (artistName: string) => void;
  onNavigate: (route: PageRoute) => void;
}

const HOME_GENRES: Array<'All' | Genre> = [
  'All',
  'Bollywood',
  'Pop',
  'Hip-Hop',
  'Rock',
  'Electronic',
  'Classic',
];

export function getArtistSummaries(songs: Song[]) {
  const map = new Map<string, { name: string; count: number; initials: string }>();
  for (const s of songs) {
    const existing = map.get(s.artist);
    if (existing) {
      existing.count++;
    } else {
      const words = s.artist.trim().split(/\s+/);
      const initials =
        words.length >= 2
          ? (words[0][0] + words[1][0]).toUpperCase()
          : s.artist.slice(0, 2).toUpperCase();
      map.set(s.artist, { name: s.artist, count: 1, initials });
    }
  }
  return Array.from(map.values()).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function HomeView({ songs, onSelectSong, onSelectArtist, onNavigate }: HomeViewProps) {
  const [genreFilter, setGenreFilter] = useState<'All' | Genre>('All');

  const filteredSongs = useMemo(
    () => (genreFilter === 'All' ? songs : songs.filter((s) => s.genre === genreFilter)),
    [songs, genreFilter],
  );

  const trending = useMemo(
    () => filteredSongs.filter((s) => s.section === 'trending'),
    [filteredSongs],
  );
  const popular = useMemo(
    () => filteredSongs.filter((s) => s.section === 'popular'),
    [filteredSongs],
  );
  const newReleases = useMemo(
    () => filteredSongs.filter((s) => s.section === 'new'),
    [filteredSongs],
  );
  const artists = useMemo(() => getArtistSummaries(songs), [songs]);

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <h1>Type Lyrics. Feel the Music. Master Your Speed.</h1>
        <p>
          Choose a song, watch and listen to the official music video, and type the synced lyrics in
          real time. Track your WPM, accuracy, and score.
        </p>
        <div className="hero-stats">
          <div>
            <div className="stat-val">{songs.length}+</div>
            <div className="stat-lbl">Playable Songs</div>
          </div>
          <div>
            <div className="stat-val">{artists.length}</div>
            <div className="stat-lbl">Artists</div>
          </div>
          <div>
            <div className="stat-val">YouTube</div>
            <div className="stat-lbl">Live Video + Audio</div>
          </div>
          <div>
            <div className="stat-val">Free</div>
            <div className="stat-lbl">Forever</div>
          </div>
        </div>
        <div className="pill-row" style={{ justifyContent: 'center', marginTop: '24px' }}>
          {HOME_GENRES.map((g) => (
            <button
              key={g}
              type="button"
              className={`pill-btn ${genreFilter === g ? 'active' : ''}`}
              onClick={() => setGenreFilter(g)}
            >
              {g}
            </button>
          ))}
        </div>
      </section>

      {genreFilter !== 'All' ? (
        <section className="section">
          <div className="section-head">
            <h2>🎵 {genreFilter} Songs ({filteredSongs.length})</h2>
            <button type="button" className="section-link" onClick={() => setGenreFilter('All')}>
              Show All Genres →
            </button>
          </div>
          <div className="grid">
            {filteredSongs.map((song) => (
              <SongCard key={song.id} song={song} onSelect={onSelectSong} />
            ))}
          </div>
        </section>
      ) : (
        <>

      {/* Trending Now */}
      <section className="section">
        <div className="section-head">
          <h2>🔥 Trending Now</h2>
          <button type="button" className="section-link" onClick={() => onNavigate('popular')}>
            View Charts →
          </button>
        </div>
        <div className="grid">
          {(trending.length > 0 ? trending : songs.slice(0, 6)).map((song) => (
            <SongCard key={song.id} song={song} onSelect={onSelectSong} />
          ))}
        </div>
      </section>

      {/* Most Popular */}
      <section className="section">
        <div className="section-head">
          <h2>🏆 Most Popular</h2>
          <button type="button" className="section-link" onClick={() => onNavigate('popular')}>
            View All →
          </button>
        </div>
        <div className="grid">
          {(popular.length > 0 ? popular : songs.slice(0, 8)).map((song) => (
            <SongCard key={song.id} song={song} onSelect={onSelectSong} />
          ))}
        </div>
      </section>

      {/* New Releases */}
      <section className="section">
        <div className="section-head">
          <h2>✨ New &amp; Featured</h2>
          <button type="button" className="section-link" onClick={() => onNavigate('browse')}>
            View All →
          </button>
        </div>
        <div className="grid">
          {(newReleases.length > 0 ? newReleases : songs.slice(0, 6)).map((song) => (
            <SongCard key={song.id} song={song} onSelect={onSelectSong} />
          ))}
        </div>
      </section>
        </>
      )}

      {/* Top Artists */}
      <section className="section">
        <div className="section-head">
          <h2>🎤 Top Artists</h2>
          <button type="button" className="section-link" onClick={() => onNavigate('artists')}>
            View All →
          </button>
        </div>
        <div className="artist-grid">
          {artists.slice(0, 12).map((artist) => (
            <button
              key={artist.name}
              type="button"
              className="artist-card"
              onClick={() => onSelectArtist(artist.name)}
            >
              <div className="artist-avatar">{artist.initials}</div>
              <div className="artist-name">{artist.name}</div>
              <div className="artist-meta">
                {artist.count} {artist.count === 1 ? 'song' : 'songs'}
              </div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
