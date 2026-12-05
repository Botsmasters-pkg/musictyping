import { Music, Play, Search, Upload } from 'lucide-react';
import { useState } from 'react';
import type { Difficulty, Genre, Song } from '../types';
import { searchLrclibTracks, type LrcSearchRecord } from '../utils/lrclib';
import { toHinglish } from '../utils/transliterate';
import { parseLyricsInput } from '../utils/typingEngine';
import { extractYouTubeId, getYouTubeThumbnail } from '../utils/youtube';

interface CustomStudioProps {
  onCreateAndPlay: (song: Song) => void;
}

export function CustomStudio({ onCreateAndPlay }: CustomStudioProps) {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [youtubeInput, setYoutubeInput] = useState('');
  const [genre, setGenre] = useState<Genre>('Pop');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [bpm, setBpm] = useState(110);
  const [lyricsText, setLyricsText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | undefined>(undefined);
  const [audioFileName, setAudioFileName] = useState('');
  const [error, setError] = useState('');

  const [lrcQuery, setLrcQuery] = useState('');
  const [lrcResults, setLrcResults] = useState<LrcSearchRecord[]>([]);
  const [searchingLrc, setSearchingLrc] = useState(false);

  const handleSearchLrc = async () => {
    if (!lrcQuery.trim()) return;
    setSearchingLrc(true);
    try {
      const list = await searchLrclibTracks(lrcQuery);
      setLrcResults(list);
    } finally {
      setSearchingLrc(false);
    }
  };

  const handlePickLrc = (rec: LrcSearchRecord) => {
    setTitle(rec.trackName);
    setArtist(rec.artistName);
    const lrc = rec.syncedLyrics || rec.plainLyrics || '';
    const converted = lrc
      .split(/\r?\n/)
      .map((line) => toHinglish(line))
      .join('\n');
    setLyricsText(converted);
    setLrcResults([]);
  };

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioUrl && audioUrl.startsWith('blob:')) {
      URL.revokeObjectURL(audioUrl);
    }
    setAudioUrl(URL.createObjectURL(file));
    setAudioFileName(file.name);
  };

  const handleLrcFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLyricsText(await file.text());
    if (!title.trim()) {
      setTitle(file.name.replace(/\.(lrc|txt)$/i, ''));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = parseLyricsInput(lyricsText, bpm);
    if (lines.length === 0) {
      setError('Please enter lyrics or pick a synced result from LRCLIB above.');
      return;
    }

    const ytId = extractYouTubeId(youtubeInput);
    const lastLine = lines[lines.length - 1];
    const durationSec = Math.max(30, Math.ceil(lastLine.endSec));
    const mins = Math.floor(durationSec / 60);
    const secs = durationSec % 60;

    const newSong: Song = {
      id: `custom-${Date.now()}`,
      title: title.trim() || 'Custom Track',
      artist: artist.trim() || 'Custom Artist',
      genre,
      difficulty,
      bpm: Math.max(60, Math.min(200, Number(bpm) || 110)),
      youtubeId: ytId ?? undefined,
      coverUrl: ytId ? getYouTubeThumbnail(ytId) : undefined,
      viewsLabel: 'Custom',
      durationSec,
      durationLabel: `${mins}:${secs.toString().padStart(2, '0')}`,
      released: '2026',
      decade: '2020s',
      section: 'new',
      accent: '#7c5cfc',
      accentSecondary: '#2dd4bf',
      tags: ['custom', ytId ? 'youtube' : 'audio'],
      isCustom: true,
      audioUrl,
      lines,
    };

    setError('');
    onCreateAndPlay(newSong);
  };

  const detectedLines = parseLyricsInput(lyricsText, bpm);

  return (
    <section className="section">
      <div className="panel-box" style={{ marginBottom: '20px' }}>
        <h1 style={{ fontSize: '1.6rem', fontWeight: 800, marginBottom: '6px' }}>
          🎬 Add Any Song (YouTube + Synced Lyrics)
        </h1>
        <p style={{ color: 'var(--txt2)', fontSize: '0.92rem', marginBottom: '16px' }}>
          Search real timestamped lyrics from LRCLIB, paste any YouTube music video link, or attach a
          local MP3/WAV file.
        </p>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <input
            type="text"
            className="field-input"
            style={{ flex: 1, minWidth: '220px' }}
            placeholder="Search any song lyrics on LRCLIB (e.g. Arijit Singh Chaleya)..."
            value={lrcQuery}
            onChange={(e) => setLrcQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                void handleSearchLrc();
              }
            }}
          />
          <button
            type="button"
            className="btn-accent"
            disabled={searchingLrc}
            onClick={() => void handleSearchLrc()}
          >
            <Search size={15} />
            {searchingLrc ? 'Searching...' : 'Find Synced Lyrics'}
          </button>
        </div>

        {lrcResults.length > 0 && (
          <div style={{ marginTop: '14px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {lrcResults.map((rec) => (
              <button
                key={rec.id}
                type="button"
                className="btn-outline"
                style={{ justifyContent: 'space-between', borderRadius: '12px', textAlign: 'left' }}
                onClick={() => handlePickLrc(rec)}
              >
                <span>
                  <strong>{rec.trackName}</strong> — {rec.artistName}
                </span>
                <span style={{ fontSize: '0.78rem', color: rec.syncedLyrics ? 'var(--teal)' : 'var(--txt3)' }}>
                  {rec.syncedLyrics ? 'Synced LRC ✓' : 'Plain Lyrics'}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <form
        className="panel-box"
        style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}
        onSubmit={handleSubmit}
      >
        <div className="form-grid">
          <div className="field-group">
            <label className="field-label" htmlFor="c-title">
              Song Title
            </label>
            <input
              id="c-title"
              className="field-input"
              placeholder="e.g. Shape of You"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="c-artist">
              Artist Name
            </label>
            <input
              id="c-artist"
              className="field-input"
              placeholder="e.g. Ed Sheeran"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="c-yt">
              YouTube Video URL or ID (for Video + Audio)
            </label>
            <input
              id="c-yt"
              className="field-input"
              placeholder="https://www.youtube.com/watch?v=JGwWNGJdvx8"
              value={youtubeInput}
              onChange={(e) => setYoutubeInput(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="c-diff">
              Difficulty / Genre / BPM
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                id="c-diff"
                className="field-select"
                style={{ flex: 1 }}
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Extreme">Extreme</option>
              </select>
              <select
                aria-label="Genre"
                className="field-select"
                style={{ flex: 1 }}
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre)}
              >
                <option value="Pop">Pop</option>
                <option value="Bollywood">Bollywood</option>
                <option value="Hip-Hop">Hip-Hop</option>
                <option value="Rock">Rock</option>
                <option value="Electronic">Electronic</option>
                <option value="Custom">Custom</option>
              </select>
              <input
                aria-label="BPM"
                type="number"
                min={60}
                max={200}
                className="field-input"
                style={{ width: '80px' }}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
              />
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <label className="btn-outline" style={{ cursor: 'pointer' }}>
            <Music size={15} />
            {audioFileName ? audioFileName : 'Or Attach Local MP3 / WAV'}
            <input type="file" accept="audio/*" style={{ display: 'none' }} onChange={handleAudioUpload} />
          </label>
          <label className="btn-outline" style={{ cursor: 'pointer' }}>
            <Upload size={15} />
            Import .LRC / .TXT
            <input
              type="file"
              accept=".lrc,.txt,text/plain"
              style={{ display: 'none' }}
              onChange={handleLrcFileUpload}
            />
          </label>
        </div>

        <div className="field-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="field-label" htmlFor="c-lyrics">
              Lyrics ([mm:ss.xx] LRC or plain lines)
            </label>
            <span style={{ fontSize: '0.78rem', color: 'var(--txt3)' }}>
              {detectedLines.length} lines ready
            </span>
          </div>
          <textarea
            id="c-lyrics"
            className="field-textarea"
            placeholder="Paste lyrics or search LRCLIB above..."
            value={lyricsText}
            onChange={(e) => setLyricsText(e.target.value)}
          />
        </div>

        {error && <p style={{ color: 'var(--coral)', fontWeight: 600 }}>{error}</p>}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-accent">
            <Play size={16} fill="currentColor" />
            Save &amp; Play Song
          </button>
        </div>
      </form>
    </section>
  );
}
