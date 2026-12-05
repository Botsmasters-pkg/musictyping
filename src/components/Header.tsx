import { Clock, Dices, Eye, Heart, Plus, Search } from 'lucide-react';
import { useState } from 'react';

export type PageRoute =
  | 'home'
  | 'popular'
  | 'browse'
  | 'decades'
  | 'artists'
  | 'artist-detail'
  | 'song'
  | 'custom'
  | 'viewed'
  | 'favorites'
  | 'history'
  | 'guide'
  | 'search';

interface HeaderProps {
  route: PageRoute;
  searchQuery: string;
  onNavigate: (route: PageRoute) => void;
  onRandomSong: () => void;
  onSearchSubmit: (q: string) => void;
}

export function Header({
  route,
  searchQuery,
  onNavigate,
  onRandomSong,
  onSearchSubmit,
}: HeaderProps) {
  const [draft, setDraft] = useState(searchQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSearchSubmit(draft);
  };

  return (
    <>
      <header id="nav">
        <div className="nav-bar">
          <button type="button" className="brand" onClick={() => onNavigate('home')}>
            <span className="brand-icon">♫</span>
            <span>LyricsTyping</span>
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-link ${route === 'home' ? 'active' : ''}`}
              onClick={() => onNavigate('home')}
            >
              Home
            </button>
            <button
              type="button"
              className={`nav-link ${route === 'popular' ? 'active' : ''}`}
              onClick={() => onNavigate('popular')}
            >
              Popular
            </button>
            <button
              type="button"
              className={`nav-link ${route === 'browse' ? 'active' : ''}`}
              onClick={() => onNavigate('browse')}
            >
              A–Z
            </button>
            <button
              type="button"
              className={`nav-link ${route === 'decades' ? 'active' : ''}`}
              onClick={() => onNavigate('decades')}
            >
              Decades
            </button>
            <button
              type="button"
              className="nav-link"
              onClick={onRandomSong}
              title="Random Song"
              aria-label="Random Song"
            >
              <Dices size={16} />
            </button>
            <button
              type="button"
              className={`nav-link ${route === 'custom' ? 'active' : ''}`}
              onClick={() => onNavigate('custom')}
            >
              <Plus size={15} />
              Add Song
            </button>
          </nav>

          <div className="nav-right">
            <button
              type="button"
              className={`nav-icon ${route === 'viewed' ? 'active' : ''}`}
              onClick={() => onNavigate('viewed')}
              title="Viewed Songs"
              aria-label="Viewed Songs"
            >
              <Eye size={17} />
            </button>
            <button
              type="button"
              className={`nav-icon ${route === 'favorites' ? 'active' : ''}`}
              onClick={() => onNavigate('favorites')}
              title="Favorites"
              aria-label="Favorites"
            >
              <Heart size={17} />
            </button>
            <button
              type="button"
              className={`nav-icon ${route === 'history' ? 'active' : ''}`}
              onClick={() => onNavigate('history')}
              title="Play History"
              aria-label="Play History"
            >
              <Clock size={17} />
            </button>
          </div>
        </div>
      </header>

      <div className="search-bar">
        <form className="search-form" onSubmit={handleSubmit}>
          <input
            type="text"
            className="search-input"
            placeholder="Search songs by title or artist..."
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button type="submit" className="search-btn">
            <Search size={15} style={{ verticalAlign: 'middle', marginRight: '6px' }} />
            Search
          </button>
        </form>
      </div>
    </>
  );
}
