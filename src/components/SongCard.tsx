import { Play } from 'lucide-react';
import type { Song } from '../types';

interface SongCardProps {
  song: Song;
  onSelect: (song: Song) => void;
}

export function SongCard({ song, onSelect }: SongCardProps) {
  return (
    <button type="button" className="card" onClick={() => onSelect(song)}>
      <div className="card-img">
        {song.coverUrl ? (
          <img src={song.coverUrl} alt={song.title} loading="lazy" />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              background: `linear-gradient(135deg, ${song.accent}, ${song.accentSecondary})`,
              display: 'grid',
              placeItems: 'center',
              fontSize: '2rem',
              fontWeight: 800,
              color: '#fff',
            }}
          >
            ♫
          </div>
        )}
        <div className="card-hover">
          <div className="card-play">
            <Play size={18} fill="currentColor" />
          </div>
        </div>
      </div>
      <div className="card-body">
        <div className="card-title">{song.title}</div>
        <div className="card-artist">{song.artist}</div>
      </div>
    </button>
  );
}
