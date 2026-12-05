import { BarChart3, Disc3, Headphones, Keyboard, Music2, Sparkles, Volume2, VolumeX } from 'lucide-react';
import type { KeySound, ThemeId } from '../types';

export type AppTab = 'play' | 'songs' | 'studio' | 'stats';

interface HeaderProps {
  activeTab: AppTab;
  onTabChange: (tab: AppTab) => void;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  musicEnabled: boolean;
  onToggleMusic: () => void;
  keySound: KeySound;
  onCycleKeySound: () => void;
}

const THEMES: Array<{ id: ThemeId; label: string }> = [
  { id: 'midnight', label: 'Midnight Studio' },
  { id: 'neon', label: 'Neon Synth' },
  { id: 'lofi', label: 'Lo-Fi Paper' },
  { id: 'emerald', label: 'Emerald Terminal' },
  { id: 'sunset', label: 'Sunset Vinyl' },
];

const SOUND_LABELS: Record<KeySound, string> = {
  thock: 'Thock',
  mechanical: 'Clicky',
  typewriter: 'Typewriter',
  synth: 'Synth Keys',
  off: 'SFX Off',
};

export function Header({
  activeTab,
  onTabChange,
  theme,
  onThemeChange,
  musicEnabled,
  onToggleMusic,
  keySound,
  onCycleKeySound,
}: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-inner">
        <button type="button" className="brand-btn" onClick={() => onTabChange('play')}>
          <div className="brand-logo">
            <Music2 size={20} />
          </div>
          <div className="brand-text">
            <span className="brand-title">LyricsTyping</span>
            <span className="brand-sub">Music Rhythm Typing Studio</span>
          </div>
        </button>

        <nav className="nav-pills" aria-label="Main navigation">
          <button
            type="button"
            className={`nav-pill ${activeTab === 'play' ? 'active' : ''}`}
            onClick={() => onTabChange('play')}
          >
            <Keyboard size={15} />
            Play
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'songs' ? 'active' : ''}`}
            onClick={() => onTabChange('songs')}
          >
            <Disc3 size={15} />
            Songs
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'studio' ? 'active' : ''}`}
            onClick={() => onTabChange('studio')}
          >
            <Sparkles size={15} />
            Custom Studio
          </button>
          <button
            type="button"
            className={`nav-pill ${activeTab === 'stats' ? 'active' : ''}`}
            onClick={() => onTabChange('stats')}
          >
            <BarChart3 size={15} />
            Stats & Ranks
          </button>
        </nav>

        <div className="header-controls">
          <button
            type="button"
            className={`icon-chip ${musicEnabled ? 'active' : ''}`}
            onClick={onToggleMusic}
            title="Toggle synthesized rhythm beat"
          >
            {musicEnabled ? <Headphones size={15} /> : <VolumeX size={15} />}
            <span>{musicEnabled ? 'Beat On' : 'Beat Muted'}</span>
          </button>

          <button
            type="button"
            className={`icon-chip ${keySound !== 'off' ? 'active' : ''}`}
            onClick={onCycleKeySound}
            title="Cycle keystroke sound profile"
          >
            <Volume2 size={15} />
            <span>{SOUND_LABELS[keySound]}</span>
          </button>

          <select
            aria-label="Theme selector"
            className="theme-select"
            value={theme}
            onChange={(e) => onThemeChange(e.target.value as ThemeId)}
          >
            {THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
