import { Play, Pause, Heart, Clock, Plus } from 'lucide-react';
import { formatDuration } from '../data/musicData';

export function TrackList({
  tracks,
  currentTrack,
  isPlaying,
  likedIds,
  onPlayTrack,
  onToggleLike,
  onOpenComposer,
  onAddToPlaylist,
  customPlaylists = [],
}) {
  if (!tracks.length) {
    return (
      <div style={{ padding: '32px 0', color: 'var(--text-secondary)', fontSize: 15 }}>
        Треки не найдены. Попробуйте выбрать другой жанр или изменить запрос.
      </div>
    );
  }

  return (
    <div>
      <div className="track-table-header">
        <div style={{ textAlign: 'center' }}>#</div>
        <div>Название / Композитор</div>
        <div className="track-col-album">Альбом</div>
        <div>Жанр</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <Clock size={15} />
        </div>
        <div />
      </div>

      {tracks.map((track, idx) => {
        const isCurrent = currentTrack?.id === track.id;
        const isTrackPlaying = isCurrent && isPlaying;
        const isLiked = likedIds.includes(track.id);

        return (
          <div
            key={track.id}
            className={`track-row ${isCurrent ? 'active' : ''}`}
            onClick={() => onPlayTrack(track, tracks)}
          >
            <div className="track-idx">
              {isTrackPlaying ? (
                <div className="eq-bars" aria-label="Играет">
                  <span className="eq-bar" />
                  <span className="eq-bar" />
                  <span className="eq-bar" />
                </div>
              ) : (
                <>
                  <span className="track-num" style={{ color: isCurrent ? '#1DB954' : undefined }}>
                    {idx + 1}
                  </span>
                  <span className="track-row-play-icon">
                    {isCurrent && isPlaying ? <Pause size={15} /> : <Play size={15} fill="currentColor" />}
                  </span>
                </>
              )}
            </div>

            <div className="track-main">
              <div className="track-thumb" style={{ background: track.gradient }}>
                ♪
              </div>
              <div className="track-title-wrap">
                <div className={`track-name ${isCurrent ? 'green' : ''}`}>{track.title}</div>
                <button
                  className="track-artist-link"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenComposer(track.composerId);
                  }}
                >
                  {track.composerName}
                </button>
              </div>
            </div>

            <div className="track-col-text track-col-album">{track.album}</div>

            <div>
              <span className="genre-tag">{track.genreLabel}</span>
            </div>

            <div className="track-actions-cell">
              <button
                className={`heart-btn ${isLiked ? 'liked' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleLike(track.id);
                }}
                aria-label={isLiked ? 'Убрать из любимых' : 'Добавить в любимые'}
              >
                <Heart size={16} fill={isLiked ? '#1DB954' : 'none'} />
              </button>
              <span>{formatDuration(track.duration)}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center' }}>
              {customPlaylists.length > 0 && (
                <button
                  className="icon-btn"
                  title="Добавить в первый свой плейлист"
                  onClick={(e) => {
                    e.stopPropagation();
                    onAddToPlaylist(track.id, customPlaylists[0].id);
                  }}
                >
                  <Plus size={16} />
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
