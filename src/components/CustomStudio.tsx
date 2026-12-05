import { Music, Play, Sparkles, Upload } from 'lucide-react';
import { useState } from 'react';
import type { Difficulty, Genre, Song } from '../types';
import { parseLyricsInput } from '../utils/typingEngine';

interface CustomStudioProps {
  onCreateAndPlay: (song: Song) => void;
}

const SAMPLE_LRC = `[00:00.00]Turn the studio lights down low tonight,
[00:04.20]Fingers moving steady on the keys so bright.
[00:08.50]Every rhythm carries us across the sound,
[00:12.80]Custom lyrics playing when the beat comes round!`;

const ACCENT_PRESETS = [
  { label: 'Violet / Cyan', a: '#8b5cf6', b: '#06b6d4' },
  { label: 'Pink / Orange', a: '#ec4899', b: '#f97316' },
  { label: 'Emerald / Lime', a: '#10b981', b: '#84cc16' },
  { label: 'Crimson / Gold', a: '#f43f5e', b: '#eab308' },
];

export function CustomStudio({ onCreateAndPlay }: CustomStudioProps) {
  const [title, setTitle] = useState('');
  const [artist, setArtist] = useState('');
  const [genre, setGenre] = useState<Genre>('Custom');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [bpm, setBpm] = useState(110);
  const [accentIdx, setAccentIdx] = useState(0);
  const [lyricsText, setLyricsText] = useState('');
  const [audioUrl, setAudioUrl] = useState<string | undefined>(undefined);
  const [audioFileName, setAudioFileName] = useState<string>('');
  const [error, setError] = useState('');

  const handleAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (audioUrl && audioUrl.startsWith('blob:')) {
      URL.revokeObjectURL(audioUrl);
    }
    const url = URL.createObjectURL(file);
    setAudioUrl(url);
    setAudioFileName(file.name);
  };

  const handleLrcFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setLyricsText(text);
    if (!title.trim()) {
      setTitle(file.name.replace(/\.(lrc|txt)$/i, ''));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const lines = parseLyricsInput(lyricsText, bpm);
    if (lines.length === 0) {
      setError('Please enter at least one lyric line (plain text or .lrc format).');
      return;
    }

    const palette = ACCENT_PRESETS[accentIdx] ?? ACCENT_PRESETS[0];
    const lastLine = lines[lines.length - 1];
    const newSong: Song = {
      id: `custom-${Date.now()}`,
      title: title.trim() || 'Untitled Custom Track',
      artist: artist.trim() || 'Custom Studio',
      genre,
      difficulty,
      bpm: Math.max(60, Math.min(200, Number(bpm) || 110)),
      keySignature: 'Am',
      accent: palette.a,
      accentSecondary: palette.b,
      durationSec: Math.ceil(lastLine.endSec),
      tags: ['custom', audioFileName ? 'local-audio' : 'synth-beat'],
      isCustom: true,
      audioUrl,
      lines,
    };

    setError('');
    onCreateAndPlay(newSong);
  };

  const previewLines = parseLyricsInput(lyricsText, bpm);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
      <section className="glass-panel hero-banner">
        <div>
          <div className="hero-kicker">
            <Sparkles size={14} />
            Custom Lyrics Studio
          </div>
          <h1 className="hero-title">Import Any Song, Lyrics, or .LRC File</h1>
          <p className="hero-desc">
            Paste plain lyrics line-by-line or synced <code>[mm:ss.xx]</code> LRC timestamps. You
            can even attach a local <code>.mp3</code> / <code>.wav</code> file from your device!
          </p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            setTitle('Midnight Studio Session');
            setArtist('My Playlist');
            setLyricsText(SAMPLE_LRC);
            setError('');
          }}
        >
          Load Sample .LRC
        </button>
      </section>

      <form
        className="glass-panel"
        style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}
        onSubmit={handleSubmit}
      >
        <div className="form-grid">
          <div className="field-group">
            <label className="field-label" htmlFor="custom-title">
              Song Title
            </label>
            <input
              id="custom-title"
              className="field-input"
              placeholder="e.g. Blinding Synth"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="custom-artist">
              Artist Name
            </label>
            <input
              id="custom-artist"
              className="field-input"
              placeholder="e.g. Weekend Vibes"
              value={artist}
              onChange={(e) => setArtist(e.target.value)}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="custom-bpm">
              Tempo (BPM)
            </label>
            <input
              id="custom-bpm"
              type="number"
              min={60}
              max={200}
              className="field-input"
              value={bpm}
              onChange={(e) => setBpm(Number(e.target.value))}
            />
          </div>

          <div className="field-group">
            <label className="field-label" htmlFor="custom-diff">
              Difficulty &amp; Genre
            </label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select
                id="custom-diff"
                className="field-select"
                style={{ flex: 1 }}
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
              >
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Expert">Expert</option>
              </select>
              <select
                aria-label="Genre"
                className="field-select"
                style={{ flex: 1 }}
                value={genre}
                onChange={(e) => setGenre(e.target.value as Genre)}
              >
                <option value="Custom">Custom</option>
                <option value="Pop">Pop</option>
                <option value="Hip-Hop">Hip-Hop</option>
                <option value="Synthwave">Synthwave</option>
                <option value="Lo-Fi">Lo-Fi</option>
                <option value="Bollywood">Bollywood</option>
                <option value="Rock">Rock</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-grid">
          <div className="field-group">
            <span className="field-label">Cover Color Theme</span>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {ACCENT_PRESETS.map((p, idx) => (
                <button
                  key={p.label}
                  type="button"
                  className={`filter-pill ${accentIdx === idx ? 'active' : ''}`}
                  onClick={() => setAccentIdx(idx)}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="field-group">
            <span className="field-label">Optional Local Audio / Lyrics Import</span>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <label className="btn-secondary" style={{ cursor: 'pointer' }}>
                <Music size={15} />
                {audioFileName ? audioFileName : 'Attach Audio (.mp3/.wav)'}
                <input
                  type="file"
                  accept="audio/*"
                  style={{ display: 'none' }}
                  onChange={handleAudioUpload}
                />
              </label>

              <label className="btn-secondary" style={{ cursor: 'pointer' }}>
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
          </div>
        </div>

        <div className="field-group">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label className="field-label" htmlFor="custom-lyrics">
              Lyrics (one line per verse, or [mm:ss.xx] LRC format)
            </label>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Detected: <strong>{previewLines.length}</strong> playable lines
            </span>
          </div>
          <textarea
            id="custom-lyrics"
            className="field-textarea"
            placeholder="Paste song lyrics here..."
            value={lyricsText}
            onChange={(e) => setLyricsText(e.target.value)}
          />
        </div>

        {error && <p style={{ margin: 0, color: 'var(--error)', fontWeight: 600 }}>{error}</p>}

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="btn-primary">
            <Play size={16} />
            Save &amp; Play Track
          </button>
        </div>
      </form>
    </div>
  );
}
