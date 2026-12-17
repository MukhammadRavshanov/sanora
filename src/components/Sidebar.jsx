import { useState } from 'react';
import { Home, Search, Users, Library, Plus, Heart, Music2, Disc3 } from 'lucide-react';

export function Sidebar({
  activeView,
  onNavigate,
  likedCount,
  playlists,
  composers,
  onCreatePlaylist,
  currentTrack,
}) {
  const [libraryFilter, setLibraryFilter] = useState('playlists');

  return (
    <aside className="sidebar">
      <div className="sidebar-nav-card">
        <div className="sidebar-logo">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="#1DB954" aria-hidden="true">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
          </svg>
          <span>Spotify</span>
        </div>

        <button
          className={`nav-item ${activeView.type === 'home' ? 'active' : ''}`}
          onClick={() => onNavigate({ type: 'home' })}
        >
          <Home size={22} />
          <span>Главная</span>
        </button>

        <button
          className={`nav-item ${activeView.type === 'search' ? 'active' : ''}`}
          onClick={() => onNavigate({ type: 'search' })}
        >
          <Search size={22} />
          <span>Поиск и жанры</span>
        </button>

        <button
          className={`nav-item ${activeView.type === 'composers' ? 'active' : ''}`}
          onClick={() => onNavigate({ type: 'composers' })}
        >
          <Users size={22} />
          <span>Композиторы</span>
        </button>
      </div>

      <div className="sidebar-library-card">
        <div className="library-header">
          <div className="library-title">
            <Library size={22} />
            <span>Моя медиатека</span>
          </div>
          <button
            className="icon-btn"
            onClick={onCreatePlaylist}
            title="Создать плейлист"
            aria-label="Создать плейлист"
          >
            <Plus size={18} />
          </button>
        </div>

        <div className="library-tabs">
          <button
            className={`pill-btn ${libraryFilter === 'playlists' ? 'active' : ''}`}
            onClick={() => setLibraryFilter('playlists')}
          >
            Плейлисты
          </button>
          <button
            className={`pill-btn ${libraryFilter === 'composers' ? 'active' : ''}`}
            onClick={() => setLibraryFilter('composers')}
          >
            Композиторы
          </button>
        </div>

        <div className="library-list">
          {libraryFilter === 'playlists' ? (
            <>
              <button
                className={`library-item ${activeView.type === 'liked' ? 'active' : ''}`}
                onClick={() => onNavigate({ type: 'liked' })}
              >
                <div
                  className="library-thumb"
                  style={{ background: 'linear-gradient(135deg, #450af5, #c4efd9)' }}
                >
                  <Heart size={20} fill="#fff" color="#fff" />
                </div>
                <div className="library-item-info">
                  <div className="library-item-title">Любимые треки</div>
                  <div className="library-item-sub">Плейлист • {likedCount} треков</div>
                </div>
              </button>

              {playlists.map((pl) => {
                const isSelected = activeView.type === 'playlist' && activeView.id === pl.id;
                return (
                  <button
                    key={pl.id}
                    className={`library-item ${isSelected ? 'active' : ''}`}
                    onClick={() => onNavigate({ type: 'playlist', id: pl.id })}
                  >
                    <div
                      className="library-thumb"
                      style={{ background: pl.gradient }}
                    >
                      {pl.isCustom ? <Music2 size={18} /> : <Disc3 size={18} />}
                    </div>
                    <div className="library-item-info">
                      <div className="library-item-title">{pl.title}</div>
                      <div className="library-item-sub">
                        {pl.isCustom ? 'Мой плейлист' : 'Подборка'} • {pl.trackIds.length} треков
                      </div>
                    </div>
                  </button>
                );
              })}
            </>
          ) : (
            composers.map((c) => {
              const isSelected = activeView.type === 'composer' && activeView.id === c.id;
              const isPlayingComposer = currentTrack?.composerId === c.id;
              return (
                <button
                  key={c.id}
                  className={`library-item ${isSelected ? 'active' : ''}`}
                  onClick={() => onNavigate({ type: 'composer', id: c.id })}
                >
                  <div
                    className="library-thumb round"
                    style={{ background: c.gradient }}
                  >
                    {c.initials}
                  </div>
                  <div className="library-item-info">
                    <div className={`library-item-title ${isPlayingComposer ? 'green' : ''}`}>
                      {c.name}
                    </div>
                    <div className="library-item-sub">Композитор • {c.genreLabel}</div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </aside>
  );
}
