import type { PageRoute } from './Header';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
  onQuickPlay: () => void;
  onRandomSong: () => void;
  onStartMarathon: () => void;
}

export function Footer({
  onNavigate,
  onQuickPlay,
  onRandomSong,
  onStartMarathon,
}: FooterProps) {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <div className="brand" style={{ marginBottom: '10px' }}>
            <span className="brand-icon">♫</span>
            <span>LyricsTyping</span>
          </div>
          <p style={{ color: 'var(--txt3)', fontSize: '0.84rem', maxWidth: '250px' }}>
            Type synced song lyrics along with live YouTube music videos to boost your speed and
            accuracy.
          </p>
        </div>

        <div className="footer-col">
          <h4>PLAY</h4>
          <button type="button" onClick={onQuickPlay}>
            Quick Play
          </button>
          <button type="button" onClick={onStartMarathon}>
            Marathon
          </button>
          <button type="button" onClick={onRandomSong}>
            Random Song
          </button>
        </div>

        <div className="footer-col">
          <h4>BROWSE</h4>
          <button type="button" onClick={() => onNavigate('popular')}>
            Popular Songs
          </button>
          <button type="button" onClick={() => onNavigate('browse')}>
            A–Z Songs
          </button>
          <button type="button" onClick={() => onNavigate('decades')}>
            Decades
          </button>
          <button type="button" onClick={() => onNavigate('artists')}>
            Top Artists
          </button>
        </div>

        <div className="footer-col">
          <h4>MY PAGE</h4>
          <button type="button" onClick={() => onNavigate('history')}>
            Play History
          </button>
          <button type="button" onClick={() => onNavigate('favorites')}>
            Favorites
          </button>
          <button type="button" onClick={() => onNavigate('viewed')}>
            Viewed Songs
          </button>
          <button type="button" onClick={() => onNavigate('guide')}>
            Typing Guide
          </button>
        </div>

        <div className="footer-col">
          <h4>CUSTOM</h4>
          <button type="button" onClick={() => onNavigate('custom')}>
            Add YouTube Song
          </button>
          <button type="button" onClick={() => onNavigate('home')}>
            Trending Charts
          </button>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© 2026 LyricsTyping Studio.</span>
        <span>Press Space to start · Esc to stop</span>
      </div>
    </footer>
  );
}
