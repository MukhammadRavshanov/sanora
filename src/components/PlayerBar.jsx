import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Shuffle,
  Repeat,
  Heart,
  Volume2,
  VolumeX,
  PanelRight,
} from 'lucide-react';
import { formatDuration } from '../data/musicData';

export function PlayerBar({
  currentTrack,
  isPlaying,
  progress,
  volume,
  isMuted,
  isShuffle,
  isRepeat,
  isLiked,
  onTogglePlay,
  onPrev,
  onNext,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onToggleShuffle,
  onToggleRepeat,
  onToggleLike,
  onOpenComposer,
  onToggleRightPanel,
}) {
  const duration = currentTrack?.duration || 0;
  const pct = duration > 0 ? Math.min(100, (progress / duration) * 100) : 0;
  const volPct = isMuted ? 0 : Math.round(volume * 100);

  return (
    <footer className="player-bar">
      {/* Left: Current Track */}
      <div className="player-left">
        {currentTrack ? (
          <>
            <div className="player-art" style={{ background: currentTrack.gradient }}>
              ♪
            </div>
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 14,
                  fontWeight: 600,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {currentTrack.title}
              </div>
              <button
                className="track-artist-link"
                style={{ fontSize: 12 }}
                onClick={() => onOpenComposer(currentTrack.composerId)}
              >
                {currentTrack.composerName}
              </button>
            </div>
            <button
              className={`heart-btn ${isLiked ? 'liked' : ''}`}
              onClick={() => onToggleLike(currentTrack.id)}
              aria-label="Нравится"
              style={{ marginLeft: 4 }}
            >
              <Heart size={17} fill={isLiked ? '#1DB954' : 'none'} />
            </button>
          </>
        ) : (
          <div style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Выберите трек для прослушивания</div>
        )}
      </div>

      {/* Center: Playback Controls & Progress */}
      <div className="player-center">
        <div className="player-controls">
          <button
            className={`control-btn ${isShuffle ? 'active' : ''}`}
            onClick={onToggleShuffle}
            title="Перемешать"
            aria-label="Перемешать"
          >
            <Shuffle size={18} />
          </button>

          <button className="control-btn" onClick={onPrev} title="Предыдущий трек" aria-label="Предыдущий трек">
            <SkipBack size={20} fill="currentColor" />
          </button>

          <button
            className="play-pause-circle"
            onClick={onTogglePlay}
            title={isPlaying ? 'Пауза' : 'Воспроизвести'}
            aria-label={isPlaying ? 'Пауза' : 'Воспроизвести'}
          >
            {isPlaying ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" style={{ marginLeft: 2 }} />}
          </button>

          <button className="control-btn" onClick={onNext} title="Следующий трек" aria-label="Следующий трек">
            <SkipForward size={20} fill="currentColor" />
          </button>

          <button
            className={`control-btn ${isRepeat ? 'active' : ''}`}
            onClick={onToggleRepeat}
            title="Повтор трека"
            aria-label="Повтор трека"
          >
            <Repeat size={18} />
          </button>
        </div>

        <div className="progress-row">
          <span className="time-label">{formatDuration(progress)}</span>
          <input
            type="range"
            className="spotify-range"
            style={{
              flex: 1,
              background: `linear-gradient(to right, #1DB954 ${pct}%, rgba(255,255,255,0.22) ${pct}%)`,
            }}
            min={0}
            max={duration || 100}
            value={progress}
            onChange={(e) => onSeek(Number(e.target.value))}
            aria-label="Прогресс воспроизведения"
          />
          <span className="time-label">{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Right: Volume & Panel Toggle */}
      <div className="player-right">
        <button
          className="control-btn"
          onClick={onToggleRightPanel}
          title="Панель Сейчас играет"
          aria-label="Панель Сейчас играет"
        >
          <PanelRight size={18} />
        </button>

        <div className="volume-wrap">
          <button
            className="control-btn"
            onClick={onToggleMute}
            title={isMuted ? 'Включить звук' : 'Выключить звук'}
            aria-label={isMuted ? 'Включить звук' : 'Выключить звук'}
          >
            {isMuted || volume === 0 ? <VolumeX size={18} /> : <Volume2 size={18} />}
          </button>
          <input
            type="range"
            className="spotify-range"
            style={{
              width: '100%',
              background: `linear-gradient(to right, #ffffff ${volPct}%, rgba(255,255,255,0.22) ${volPct}%)`,
            }}
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(e) => onVolumeChange(Number(e.target.value))}
            aria-label="Громкость"
          />
        </div>
      </div>
    </footer>
  );
}
