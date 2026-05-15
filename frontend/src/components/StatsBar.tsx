import type { CurrentUser } from '../types';
import './StatsBar.css';

interface Props {
  currentUser: CurrentUser;
  myBlockCount: number;
  totalBlocks: number;
  rank: number;
}

export function StatsBar({ currentUser, myBlockCount, totalBlocks, rank }: Props) {
  const pct = totalBlocks > 0 ? ((myBlockCount / totalBlocks) * 100).toFixed(1) : '0.0';

  return (
    <header className="stats-bar">
      <div className="stats-brand">
        <span className="brand-icon">🗺️</span>
        <span className="brand-name">GridWars</span>
      </div>

      <div className="stats-pills">
        <div className="stat-pill">
          <span
            className="stat-avatar"
            style={{ backgroundColor: currentUser.color }}
          >
            {currentUser.name[0].toUpperCase()}
          </span>
          <span className="stat-text">{currentUser.name}</span>
        </div>

        <div className="stat-pill">
          <span className="stat-label">My Tiles</span>
          <span className="stat-value" style={{ color: currentUser.color }}>
            {myBlockCount}
          </span>
        </div>

        <div className="stat-pill">
          <span className="stat-label">Territory</span>
          <span className="stat-value">{pct}%</span>
        </div>

        {rank > 0 && (
          <div className="stat-pill">
            <span className="stat-label">Rank</span>
            <span className="stat-value">#{rank}</span>
          </div>
        )}
      </div>

      <div className="stats-hint">Click any tile to claim it</div>
    </header>
  );
}
