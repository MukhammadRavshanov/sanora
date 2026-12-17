import { ChevronLeft, ChevronRight, Search, X, PanelRight } from 'lucide-react';

export function TopBar({
  canGoBack,
  canGoForward,
  onBack,
  onForward,
  searchQuery,
  onSearchChange,
  onFocusSearch,
  showRightPanel,
  onToggleRightPanel,
}) {
  return (
    <header className="topbar">
      <div className="topbar-left">
        <div className="nav-arrows">
          <button
            className="circle-nav-btn"
            disabled={!canGoBack}
            onClick={onBack}
            aria-label="Назад"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            className="circle-nav-btn"
            disabled={!canGoForward}
            onClick={onForward}
            aria-label="Вперёд"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="search-box">
          <Search size={18} className="search-box-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Что хочешь послушать? Трек, композитор, жанр..."
            value={searchQuery}
            onFocus={onFocusSearch}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          {searchQuery && (
            <button
              className="search-clear"
              onClick={() => onSearchChange('')}
              aria-label="Очистить поиск"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="topbar-right">
        <button
          className={`icon-btn ${showRightPanel ? 'active' : ''}`}
          onClick={onToggleRightPanel}
          title="Панель «Сейчас играет»"
          aria-label="Переключить панель Сейчас играет"
          style={{ color: showRightPanel ? '#1DB954' : undefined }}
        >
          <PanelRight size={20} />
        </button>

        <div className="user-pill">
          <div className="user-avatar">М</div>
          <span>Меломан</span>
        </div>
      </div>
    </header>
  );
}
