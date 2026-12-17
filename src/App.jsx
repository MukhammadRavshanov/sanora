import { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import {
  Play,
  Pause,
  BadgeCheck,
  Heart,
  Shuffle,
  Disc3,
  Music2,
  Sparkles,
} from 'lucide-react';
import {
  GENRES,
  COMPOSERS,
  TRACKS,
  FEATURED_PLAYLISTS,
} from './data/musicData';
import { audioEngine } from './utils/audioEngine';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { TrackList } from './components/TrackList';
import { NowPlayingPanel } from './components/NowPlayingPanel';
import { PlayerBar } from './components/PlayerBar';
import './App.css';

const STORAGE_LIKED_KEY = 'spotify_react_liked_v1';
const STORAGE_PLAYLISTS_KEY = 'spotify_react_custom_playlists_v1';

export default function App() {
  // Navigation history
  const [history, setHistory] = useState([{ type: 'home' }]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const activeView = history[historyIdx];

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('all');

  // Persisted likes & custom playlists
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_LIKED_KEY);
      return saved ? JSON.parse(saved) : ['t1', 't5', 't7', 't13'];
    } catch {
      return ['t1', 't5', 't7', 't13'];
    }
  });

  const [customPlaylists, setCustomPlaylists] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_PLAYLISTS_KEY);
      return saved
        ? JSON.parse(saved)
        : [
            {
              id: 'custom-1',
              title: 'Вечернее вдохновение',
              description: 'Мой личный микс для спокойных вечеров',
              gradient: 'linear-gradient(135deg, #1db954, #0f766e)',
              trackIds: ['t1', 't7', 't13'],
              isCustom: true,
            },
          ];
    } catch {
      return [];
    }
  });

  // Playback state
  const [currentTrack, setCurrentTrack] = useState(TRACKS[0]);
  const [queue, setQueue] = useState(TRACKS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  // UI state
  const [showRightPanel, setShowRightPanel] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [toast, setToast] = useState(null);
  const toastTimerRef = useRef(null);

  const allPlaylists = useMemo(
    () => [...FEATURED_PLAYLISTS, ...customPlaylists],
    [customPlaylists]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIKED_KEY, JSON.stringify(likedIds));
    } catch {
      // ignore storage errors
    }
  }, [likedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PLAYLISTS_KEY, JSON.stringify(customPlaylists));
    } catch {
      // ignore storage errors
    }
  }, [customPlaylists]);

  const showToast = useCallback((message) => {
    setToast(message);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const navigate = useCallback(
    (view) => {
      setHistory((prev) => {
        const current = prev[historyIdx];
        if (current && current.type === view.type && current.id === view.id) {
          return prev;
        }
        const nextHistory = [...prev.slice(0, historyIdx + 1), view];
        setHistoryIdx(nextHistory.length - 1);
        return nextHistory;
      });
    },
    [historyIdx]
  );

  const goBack = () => {
    if (historyIdx > 0) setHistoryIdx((i) => i - 1);
  };

  const goForward = () => {
    if (historyIdx < history.length - 1) setHistoryIdx((i) => i + 1);
  };

  // Audio playback synchronization
  const startTrackAudio = useCallback((track) => {
    if (!track) return;
    audioEngine.start(track.synth);
  }, []);

  const handlePlayTrack = useCallback(
    (track, sourceList = TRACKS) => {
      if (currentTrack?.id === track.id) {
        if (isPlaying) {
          audioEngine.stop();
          setIsPlaying(false);
        } else {
          startTrackAudio(track);
          setIsPlaying(true);
        }
        return;
      }
      setCurrentTrack(track);
      setQueue(sourceList.length ? sourceList : TRACKS);
      setProgress(0);
      setIsPlaying(true);
      startTrackAudio(track);
    },
    [currentTrack, isPlaying, startTrackAudio]
  );

  const handleTogglePlay = useCallback(() => {
    if (!currentTrack) return;
    if (isPlaying) {
      audioEngine.stop();
      setIsPlaying(false);
    } else {
      startTrackAudio(currentTrack);
      setIsPlaying(true);
    }
  }, [currentTrack, isPlaying, startTrackAudio]);

  const handleNext = useCallback(() => {
    if (!queue.length) return;
    let nextTrack;
    if (isShuffle && queue.length > 1) {
      const candidates = queue.filter((t) => t.id !== currentTrack?.id);
      nextTrack = candidates[Math.floor(Math.random() * candidates.length)];
    } else {
      const idx = queue.findIndex((t) => t.id === currentTrack?.id);
      nextTrack = queue[(idx + 1) % queue.length];
    }
    setCurrentTrack(nextTrack);
    setProgress(0);
    setIsPlaying(true);
    startTrackAudio(nextTrack);
  }, [queue, isShuffle, currentTrack, startTrackAudio]);

  const handlePrev = useCallback(() => {
    if (!queue.length) return;
    if (progress > 4) {
      setProgress(0);
      if (isPlaying) startTrackAudio(currentTrack);
      return;
    }
    const idx = queue.findIndex((t) => t.id === currentTrack?.id);
    const prevIdx = (idx - 1 + queue.length) % queue.length;
    const prevTrack = queue[prevIdx];
    setCurrentTrack(prevTrack);
    setProgress(0);
    setIsPlaying(true);
    startTrackAudio(prevTrack);
  }, [queue, progress, isPlaying, currentTrack, startTrackAudio]);

  // Progress ticker
  useEffect(() => {
    if (!isPlaying || !currentTrack) return;
    const timer = setInterval(() => {
      setProgress((prev) => {
        if (prev + 1 >= currentTrack.duration) {
          if (isRepeat) {
            return 0;
          }
          handleNext();
          return 0;
        }
        return prev + 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isPlaying, currentTrack, isRepeat, handleNext]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => audioEngine.stop();
  }, []);

  const handleVolumeChange = (val) => {
    setVolume(val);
    setIsMuted(val === 0);
    audioEngine.setVolume(val);
    audioEngine.setMuted(val === 0);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    audioEngine.setMuted(nextMuted);
  };

  const handleToggleLike = (trackId) => {
    setLikedIds((prev) => {
      const exists = prev.includes(trackId);
      const next = exists ? prev.filter((id) => id !== trackId) : [...prev, trackId];
      showToast(exists ? 'Удалено из любимых треков' : 'Добавлено в любимые треки');
      return next;
    });
  };

  const handleCreatePlaylist = (e) => {
    e.preventDefault();
    const trimmed = newPlaylistName.trim();
    if (!trimmed) return;
    const gradients = [
      'linear-gradient(135deg, #1db954, #047857)',
      'linear-gradient(135deg, #7c3aed, #db2777)',
      'linear-gradient(135deg, #2563eb, #06b6d4)',
      'linear-gradient(135deg, #d97706, #dc2626)',
    ];
    const newPl = {
      id: `custom-${Date.now()}`,
      title: trimmed,
      description: 'Пользовательский плейлист',
      gradient: gradients[customPlaylists.length % gradients.length],
      trackIds: [],
      isCustom: true,
    };
    setCustomPlaylists((prev) => [...prev, newPl]);
    setNewPlaylistName('');
    setShowCreateModal(false);
    navigate({ type: 'playlist', id: newPl.id });
    showToast(`Плейлист «${trimmed}» создан`);
  };

  const handleAddToPlaylist = (trackId, playlistId) => {
    setCustomPlaylists((prev) =>
      prev.map((pl) => {
        if (pl.id !== playlistId) return pl;
        if (pl.trackIds.includes(trackId)) {
          showToast(`Трек уже есть в «${pl.title}»`);
          return pl;
        }
        showToast(`Добавлено в «${pl.title}»`);
        return { ...pl, trackIds: [...pl.trackIds, trackId] };
      })
    );
  };

  const currentComposer = useMemo(
    () => COMPOSERS.find((c) => c.id === currentTrack?.composerId),
    [currentTrack]
  );

  // Filtered tracks for Home genre pills
  const genreFilteredTracks = useMemo(() => {
    if (selectedGenre === 'all') return TRACKS;
    return TRACKS.filter((t) => t.genre === selectedGenre);
  }, [selectedGenre]);

  // Search results
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { tracks: [], composers: [] };
    return {
      tracks: TRACKS.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.composerName.toLowerCase().includes(q) ||
          t.genreLabel.toLowerCase().includes(q) ||
          t.album.toLowerCase().includes(q) ||
          t.mood.toLowerCase().includes(q)
      ),
      composers: COMPOSERS.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.originalName.toLowerCase().includes(q) ||
          c.genreLabel.toLowerCase().includes(q) ||
          c.era.toLowerCase().includes(q)
      ),
    };
  }, [searchQuery]);

  const renderHomeView = () => (
    <>
      <div className="genre-pills-row">
        {GENRES.map((g) => (
          <button
            key={g.id}
            className={`pill-btn ${selectedGenre === g.id ? 'active' : ''}`}
            onClick={() => setSelectedGenre(g.id)}
          >
            {g.name}
          </button>
        ))}
      </div>

      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 18, letterSpacing: '-0.5px' }}>
        Добрый день! Музыка и композиторы
      </h1>

      {/* Quick Picks */}
      <div className="quick-picks-grid">
        {FEATURED_PLAYLISTS.map((pl) => {
          const firstTrack = TRACKS.find((t) => t.id === pl.trackIds[0]);
          const isPlPlaying = isPlaying && pl.trackIds.includes(currentTrack?.id);
          return (
            <div
              key={pl.id}
              className="quick-pick-card"
              onClick={() => navigate({ type: 'playlist', id: pl.id })}
            >
              <div className="quick-pick-art" style={{ background: pl.gradient }}>
                <Disc3 size={24} />
              </div>
              <div className="quick-pick-title">{pl.title}</div>
              <button
                className={`quick-pick-play ${isPlPlaying ? 'visible' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  const plTracks = TRACKS.filter((t) => pl.trackIds.includes(t.id));
                  if (firstTrack) handlePlayTrack(firstTrack, plTracks);
                }}
                aria-label={`Воспроизвести ${pl.title}`}
              >
                {isPlPlaying ? <Pause size={16} fill="#000" /> : <Play size={16} fill="#000" style={{ marginLeft: 2 }} />}
              </button>
            </div>
          );
        })}

        <div className="quick-pick-card" onClick={() => navigate({ type: 'liked' })}>
          <div
            className="quick-pick-art"
            style={{ background: 'linear-gradient(135deg, #450af5, #c4efd9)' }}
          >
            <Heart size={22} fill="#fff" color="#fff" />
          </div>
          <div className="quick-pick-title">Любимые треки ({likedIds.length})</div>
          <button
            className="quick-pick-play"
            onClick={(e) => {
              e.stopPropagation();
              const likedTracks = TRACKS.filter((t) => likedIds.includes(t.id));
              if (likedTracks.length) handlePlayTrack(likedTracks[0], likedTracks);
            }}
            aria-label="Воспроизвести любимые треки"
          >
            <Play size={16} fill="#000" style={{ marginLeft: 2 }} />
          </button>
        </div>

        <div className="quick-pick-card" onClick={() => navigate({ type: 'composers' })}>
          <div
            className="quick-pick-art"
            style={{ background: 'linear-gradient(135deg, #1DB954, #064E3B)' }}
          >
            <Sparkles size={22} />
          </div>
          <div className="quick-pick-title">Все композиторы ({COMPOSERS.length})</div>
        </div>
      </div>

      {/* Composers Carousel Grid */}
      <div className="section-header">
        <h2 className="section-title">Популярные композиторы</h2>
        <button className="section-link" onClick={() => navigate({ type: 'composers' })}>
          Показать всех
        </button>
      </div>

      <div className="cards-grid" style={{ marginBottom: 30 }}>
        {COMPOSERS.slice(0, 6).map((comp) => {
          const compTracks = TRACKS.filter((t) => t.composerId === comp.id);
          const isCompPlaying = isPlaying && currentTrack?.composerId === comp.id;
          return (
            <div
              key={comp.id}
              className="media-card"
              onClick={() => navigate({ type: 'composer', id: comp.id })}
            >
              <div className="media-card-art circle" style={{ background: comp.gradient }}>
                <span style={{ fontSize: 32, fontWeight: 800 }}>{comp.initials}</span>
                <button
                  className={`card-play-fab ${isCompPlaying ? 'visible' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (compTracks.length) handlePlayTrack(compTracks[0], compTracks);
                  }}
                  aria-label={`Слушать ${comp.name}`}
                >
                  {isCompPlaying ? (
                    <Pause size={20} fill="#000" />
                  ) : (
                    <Play size={20} fill="#000" style={{ marginLeft: 2 }} />
                  )}
                </button>
              </div>
              <div className="media-card-title">{comp.name}</div>
              <div className="media-card-sub">
                {comp.genreLabel} • {comp.years}
              </div>
            </div>
          );
        })}
      </div>

      {/* Diverse Music Tracklist */}
      <div className="section-header">
        <h2 className="section-title">
          {selectedGenre === 'all'
            ? 'Разнообразная музыка'
            : `Жанр: ${GENRES.find((g) => g.id === selectedGenre)?.name}`}
        </h2>
        <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
          {genreFilteredTracks.length} треков
        </span>
      </div>

      <TrackList
        tracks={genreFilteredTracks}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        likedIds={likedIds}
        onPlayTrack={handlePlayTrack}
        onToggleLike={handleToggleLike}
        onOpenComposer={(id) => navigate({ type: 'composer', id })}
        onAddToPlaylist={handleAddToPlaylist}
        customPlaylists={customPlaylists}
      />
    </>
  );

  const renderSearchView = () => {
    const hasQuery = searchQuery.trim().length > 0;
    return (
      <>
        {!hasQuery ? (
          <>
            <h2 className="section-title" style={{ marginBottom: 18 }}>
              Все жанры и направления
            </h2>
            <div className="genres-grid" style={{ marginBottom: 32 }}>
              {GENRES.filter((g) => g.id !== 'all').map((g) => {
                const count = TRACKS.filter((t) => t.genre === g.id).length;
                return (
                  <div
                    key={g.id}
                    className="genre-browse-card"
                    style={{ background: g.gradient }}
                    onClick={() => {
                      setSelectedGenre(g.id);
                      navigate({ type: 'home' });
                    }}
                  >
                    <div className="genre-browse-title">{g.name}</div>
                    <div className="genre-browse-count">{count} композиций</div>
                  </div>
                );
              })}
            </div>

            <h2 className="section-title" style={{ marginBottom: 16 }}>
              Вся коллекция треков
            </h2>
            <TrackList
              tracks={TRACKS}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              likedIds={likedIds}
              onPlayTrack={handlePlayTrack}
              onToggleLike={handleToggleLike}
              onOpenComposer={(id) => navigate({ type: 'composer', id })}
              onAddToPlaylist={handleAddToPlaylist}
              customPlaylists={customPlaylists}
            />
          </>
        ) : (
          <>
            <h2 className="section-title" style={{ marginBottom: 16 }}>
              Результаты поиска: «{searchQuery}»
            </h2>

            {searchResults.composers.length > 0 && (
              <>
                <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: 'var(--text-secondary)' }}>
                  Композиторы
                </h3>
                <div className="cards-grid" style={{ marginBottom: 28 }}>
                  {searchResults.composers.map((comp) => (
                    <div
                      key={comp.id}
                      className="media-card"
                      onClick={() => navigate({ type: 'composer', id: comp.id })}
                    >
                      <div className="media-card-art circle" style={{ background: comp.gradient }}>
                        <span style={{ fontSize: 30, fontWeight: 800 }}>{comp.initials}</span>
                      </div>
                      <div className="media-card-title">{comp.name}</div>
                      <div className="media-card-sub">{comp.genreLabel}</div>
                    </div>
                  ))}
                </div>
              </>
            )}

            <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 12, color: 'var(--text-secondary)' }}>
              Треки ({searchResults.tracks.length})
            </h3>
            <TrackList
              tracks={searchResults.tracks}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              likedIds={likedIds}
              onPlayTrack={handlePlayTrack}
              onToggleLike={handleToggleLike}
              onOpenComposer={(id) => navigate({ type: 'composer', id })}
              onAddToPlaylist={handleAddToPlaylist}
              customPlaylists={customPlaylists}
            />
          </>
        )}
      </>
    );
  };

  const renderComposersDirectory = () => (
    <>
      <h1 style={{ fontSize: 28, fontWeight: 800, marginBottom: 8 }}>Композиторы</h1>
      <p style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 24 }}>
        От эпохи барокко и классики до саундтреков, джаза, лоу-фай и электроники.
      </p>

      <div className="cards-grid">
        {COMPOSERS.map((comp) => {
          const compTracks = TRACKS.filter((t) => t.composerId === comp.id);
          const isCompPlaying = isPlaying && currentTrack?.composerId === comp.id;
          return (
            <div
              key={comp.id}
              className="media-card"
              onClick={() => navigate({ type: 'composer', id: comp.id })}
            >
              <div className="media-card-art circle" style={{ background: comp.gradient }}>
                <span style={{ fontSize: 34, fontWeight: 800 }}>{comp.initials}</span>
                <button
                  className={`card-play-fab ${isCompPlaying ? 'visible' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (compTracks.length) handlePlayTrack(compTracks[0], compTracks);
                  }}
                  aria-label={`Слушать ${comp.name}`}
                >
                  {isCompPlaying ? (
                    <Pause size={20} fill="#000" />
                  ) : (
                    <Play size={20} fill="#000" style={{ marginLeft: 2 }} />
                  )}
                </button>
              </div>
              <div className="media-card-title">{comp.name}</div>
              <div className="media-card-sub">
                {comp.era} • {comp.country}
              </div>
            </div>
          );
        })}
      </div>
    </>
  );

  const renderComposerDetail = (composerId) => {
    const comp = COMPOSERS.find((c) => c.id === composerId);
    if (!comp) return null;
    const compTracks = TRACKS.filter((t) => t.composerId === comp.id);
    const isCompPlaying = isPlaying && currentTrack?.composerId === comp.id;

    return (
      <>
        <div
          className="hero-banner"
          style={{
            background: `linear-gradient(180deg, ${comp.accent}55 0%, rgba(18,18,18,0.95) 100%)`,
          }}
        >
          <div className="hero-art round" style={{ background: comp.gradient }}>
            {comp.initials}
          </div>
          <div className="hero-meta">
            <div className="hero-badge">
              <BadgeCheck size={18} color="#3b82f6" fill="#3b82f6" stroke="#fff" />
              <span>Подтверждённый композитор • {comp.genreLabel}</span>
            </div>
            <h1 className="hero-title">{comp.name}</h1>
            <p className="hero-desc">{comp.bio}</p>
            <div className="hero-stats">
              <span>{comp.monthlyListeners} слушателей за месяц</span>
              <span>•</span>
              <span>{comp.years}</span>
              <span>•</span>
              <span>{comp.country}</span>
              <span>•</span>
              <span>Инструмент: {comp.signatureInstrument}</span>
            </div>
          </div>
        </div>

        <div className="action-bar">
          <button
            className="play-big-btn"
            onClick={() => {
              if (!compTracks.length) return;
              if (isCompPlaying) {
                handleTogglePlay();
              } else {
                handlePlayTrack(compTracks[0], compTracks);
              }
            }}
            aria-label="Слушать композитора"
          >
            {isCompPlaying ? (
              <Pause size={24} fill="#000" />
            ) : (
              <Play size={24} fill="#000" style={{ marginLeft: 3 }} />
            )}
          </button>

          <button
            className={`control-btn ${isShuffle ? 'active' : ''}`}
            onClick={() => setIsShuffle((s) => !s)}
            title="Перемешать"
          >
            <Shuffle size={22} />
          </button>
        </div>

        <h2 className="section-title" style={{ marginBottom: 14 }}>
          Популярные произведения
        </h2>

        <TrackList
          tracks={compTracks}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          likedIds={likedIds}
          onPlayTrack={handlePlayTrack}
          onToggleLike={handleToggleLike}
          onOpenComposer={(id) => navigate({ type: 'composer', id })}
          onAddToPlaylist={handleAddToPlaylist}
          customPlaylists={customPlaylists}
        />
      </>
    );
  };

  const renderPlaylistDetail = (playlistId) => {
    const pl = allPlaylists.find((p) => p.id === playlistId);
    if (!pl) return null;
    const plTracks = TRACKS.filter((t) => pl.trackIds.includes(t.id));
    const isPlPlaying = isPlaying && pl.trackIds.includes(currentTrack?.id);

    return (
      <>
        <div
          className="hero-banner"
          style={{
            background: `linear-gradient(180deg, rgba(29,185,84,0.28) 0%, rgba(18,18,18,0.95) 100%)`,
          }}
        >
          <div className="hero-art" style={{ background: pl.gradient }}>
            {pl.isCustom ? <Music2 size={64} /> : <Disc3 size={64} />}
          </div>
          <div className="hero-meta">
            <div className="hero-badge">{pl.isCustom ? 'Мой плейлист' : 'Подборка редакции'}</div>
            <h1 className="hero-title">{pl.title}</h1>
            <p className="hero-desc">{pl.description}</p>
            <div className="hero-stats">
              <span>{plTracks.length} треков</span>
            </div>
          </div>
        </div>

        {plTracks.length > 0 && (
          <div className="action-bar">
            <button
              className="play-big-btn"
              onClick={() => {
                if (isPlPlaying) {
                  handleTogglePlay();
                } else {
                  handlePlayTrack(plTracks[0], plTracks);
                }
              }}
              aria-label="Воспроизвести плейлист"
            >
              {isPlPlaying ? (
                <Pause size={24} fill="#000" />
              ) : (
                <Play size={24} fill="#000" style={{ marginLeft: 3 }} />
              )}
            </button>
          </div>
        )}

        <TrackList
          tracks={plTracks}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          likedIds={likedIds}
          onPlayTrack={handlePlayTrack}
          onToggleLike={handleToggleLike}
          onOpenComposer={(id) => navigate({ type: 'composer', id })}
          onAddToPlaylist={handleAddToPlaylist}
          customPlaylists={customPlaylists}
        />
      </>
    );
  };

  const renderLikedView = () => {
    const likedTracks = TRACKS.filter((t) => likedIds.includes(t.id));
    const isLikedPlaying = isPlaying && likedIds.includes(currentTrack?.id);

    return (
      <>
        <div
          className="hero-banner"
          style={{
            background: 'linear-gradient(180deg, rgba(80,56,160,0.65) 0%, rgba(18,18,18,0.95) 100%)',
          }}
        >
          <div
            className="hero-art"
            style={{ background: 'linear-gradient(135deg, #450af5, #c4efd9)' }}
          >
            <Heart size={64} fill="#fff" color="#fff" />
          </div>
          <div className="hero-meta">
            <div className="hero-badge">Плейлист</div>
            <h1 className="hero-title">Любимые треки</h1>
            <div className="hero-stats">
              <span>Меломан • {likedTracks.length} треков</span>
            </div>
          </div>
        </div>

        {likedTracks.length > 0 && (
          <div className="action-bar">
            <button
              className="play-big-btn"
              onClick={() => {
                if (isLikedPlaying) handleTogglePlay();
                else handlePlayTrack(likedTracks[0], likedTracks);
              }}
              aria-label="Воспроизвести любимые"
            >
              {isLikedPlaying ? (
                <Pause size={24} fill="#000" />
              ) : (
                <Play size={24} fill="#000" style={{ marginLeft: 3 }} />
              )}
            </button>
          </div>
        )}

        <TrackList
          tracks={likedTracks}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          likedIds={likedIds}
          onPlayTrack={handlePlayTrack}
          onToggleLike={handleToggleLike}
          onOpenComposer={(id) => navigate({ type: 'composer', id })}
          onAddToPlaylist={handleAddToPlaylist}
          customPlaylists={customPlaylists}
        />
      </>
    );
  };

  return (
    <div className="spotify-app">
      <div className="spotify-body">
        <Sidebar
          activeView={activeView}
          onNavigate={navigate}
          likedCount={likedIds.length}
          playlists={allPlaylists}
          composers={COMPOSERS}
          onCreatePlaylist={() => setShowCreateModal(true)}
          currentTrack={currentTrack}
        />

        <main className="main-panel">
          <TopBar
            canGoBack={historyIdx > 0}
            canGoForward={historyIdx < history.length - 1}
            onBack={goBack}
            onForward={goForward}
            searchQuery={searchQuery}
            onSearchChange={(val) => {
              setSearchQuery(val);
              if (activeView.type !== 'search') {
                navigate({ type: 'search' });
              }
            }}
            onFocusSearch={() => {
              if (activeView.type !== 'search') {
                navigate({ type: 'search' });
              }
            }}
            showRightPanel={showRightPanel}
            onToggleRightPanel={() => setShowRightPanel((v) => !v)}
          />

          <div className="main-scroll">
            {activeView.type === 'home' && renderHomeView()}
            {activeView.type === 'search' && renderSearchView()}
            {activeView.type === 'composers' && renderComposersDirectory()}
            {activeView.type === 'composer' && renderComposerDetail(activeView.id)}
            {activeView.type === 'playlist' && renderPlaylistDetail(activeView.id)}
            {activeView.type === 'liked' && renderLikedView()}
          </div>
        </main>

        {showRightPanel && (
          <NowPlayingPanel
            currentTrack={currentTrack}
            composer={currentComposer}
            isPlaying={isPlaying}
            isLiked={likedIds.includes(currentTrack?.id)}
            onToggleLike={handleToggleLike}
            onOpenComposer={(id) => navigate({ type: 'composer', id })}
            queue={queue}
            onPlayTrack={handlePlayTrack}
          />
        )}
      </div>

      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        progress={progress}
        volume={volume}
        isMuted={isMuted}
        isShuffle={isShuffle}
        isRepeat={isRepeat}
        isLiked={likedIds.includes(currentTrack?.id)}
        onTogglePlay={handleTogglePlay}
        onPrev={handlePrev}
        onNext={handleNext}
        onSeek={(sec) => setProgress(sec)}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        onToggleShuffle={() => setIsShuffle((s) => !s)}
        onToggleRepeat={() => setIsRepeat((r) => !r)}
        onToggleLike={handleToggleLike}
        onOpenComposer={(id) => navigate({ type: 'composer', id })}
        onToggleRightPanel={() => setShowRightPanel((v) => !v)}
      />

      {/* Create Playlist Modal */}
      {showCreateModal && (
        <div className="modal-backdrop" onClick={() => setShowCreateModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">Создать новый плейлист</h3>
            <form onSubmit={handleCreatePlaylist}>
              <input
                type="text"
                className="modal-input"
                placeholder="Название плейлиста (например: Классика для кода)"
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                autoFocus
              />
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setShowCreateModal(false)}
                >
                  Отмена
                </button>
                <button type="submit" className="btn-primary">
                  Создать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div
          style={{
            position: 'fixed',
            bottom: 100,
            left: '50%',
            transform: 'translateX(-50%)',
            backgroundColor: '#2e77d0',
            color: '#fff',
            padding: '10px 20px',
            borderRadius: 8,
            fontSize: 13,
            fontWeight: 600,
            boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
            zIndex: 200,
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
