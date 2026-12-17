import { Heart, Disc3, Music } from 'lucide-react';

export function NowPlayingPanel({
  currentTrack,
  composer,
  isPlaying,
  isLiked,
  onToggleLike,
  onOpenComposer,
  queue,
  onPlayTrack,
}) {
  if (!currentTrack) return null;

  const currentIdx = queue.findIndex((t) => t.id === currentTrack.id);
  const upNext = currentIdx >= 0 ? queue.slice(currentIdx + 1, currentIdx + 5) : queue.slice(0, 4);

  return (
    <aside className="right-panel">
      <div className="right-panel-header">
        <span>Сейчас играет</span>
        {isPlaying && (
          <div className="eq-bars" title="Воспроизведение">
            <span className="eq-bar" />
            <span className="eq-bar" />
            <span className="eq-bar" />
          </div>
        )}
      </div>

      <div className="now-playing-art" style={{ background: currentTrack.gradient }}>
        <Disc3 size={56} style={{ opacity: 0.9, marginBottom: 12 }} />
        <div style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', opacity: 0.85 }}>
          {currentTrack.genreLabel} • {currentTrack.year}
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, marginTop: 6 }}>{currentTrack.title}</div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 17, fontWeight: 700, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {currentTrack.title}
          </div>
          <button
            className="track-artist-link"
            style={{ fontSize: 14 }}
            onClick={() => onOpenComposer(currentTrack.composerId)}
          >
            {currentTrack.composerName}
          </button>
        </div>

        <button
          className={`heart-btn ${isLiked ? 'liked' : ''}`}
          onClick={() => onToggleLike(currentTrack.id)}
          aria-label="Нравится"
        >
          <Heart size={20} fill={isLiked ? '#1DB954' : 'none'} />
        </button>
      </div>

      {currentTrack.description && (
        <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.45 }}>
          {currentTrack.description}
        </div>
      )}

      {composer && (
        <div className="composer-bio-box">
          <h4>О композиторе: {composer.name}</h4>
          <p>{composer.bio}</p>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 10 }}>
            {composer.era} • {composer.country}
          </div>
          <button
            className="pill-btn"
            style={{ width: '100%', textAlign: 'center', fontWeight: 600 }}
            onClick={() => onOpenComposer(composer.id)}
          >
            Открыть страницу композитора
          </button>
        </div>
      )}

      {upNext.length > 0 && (
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', marginBottom: 8 }}>
            Далее в очереди
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            {upNext.map((t) => (
              <div
                key={t.id}
                className="queue-mini-item"
                onClick={() => onPlayTrack(t, queue)}
              >
                <div
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 4,
                    background: t.gradient,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <Music size={15} />
                </div>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {t.title}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {t.composerName}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
