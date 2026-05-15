import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import type { CurrentUser } from '../types';
import './UsernameModal.css';

const PRESET_COLORS = [
  '#f43f5e', '#ec4899', '#a855f7', '#8b5cf6',
  '#6366f1', '#3b82f6', '#06b6d4', '#10b981',
  '#f59e0b', '#ef4444', '#84cc16', '#14b8a6',
];

interface Props {
  onJoin: (user: CurrentUser) => void;
}

export function UsernameModal({ onJoin }: Props) {
  const [name, setName] = useState('');
  const [color, setColor] = useState(PRESET_COLORS[Math.floor(Math.random() * PRESET_COLORS.length)]);
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter a username');
      return;
    }
    if (trimmed.length > 20) {
      setError('Username must be 20 characters or less');
      return;
    }
    onJoin({ id: uuidv4(), name: trimmed, color });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-card">
        <div className="modal-header">
          <div className="modal-icon">🗺️</div>
          <h1>GridWars</h1>
          <p>Claim tiles. Conquer the grid. Dominate the leaderboard.</p>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label htmlFor="username-input">Your Name</label>
            <input
              id="username-input"
              type="text"
              value={name}
              onChange={(e) => { setName(e.target.value); setError(''); }}
              placeholder="Enter your username..."
              maxLength={20}
              autoFocus
            />
            {error && <span className="form-error">{error}</span>}
          </div>

          <div className="form-group">
            <label>Your Color</label>
            <div className="color-grid">
              {PRESET_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-swatch ${c === color ? 'selected' : ''}`}
                  style={{ backgroundColor: c }}
                  onClick={() => setColor(c)}
                  aria-label={`Select color ${c}`}
                />
              ))}
            </div>
            <div className="color-preview">
              <span className="preview-dot" style={{ backgroundColor: color }} />
              <span className="preview-name">{name || 'Your name'}</span>
            </div>
          </div>

          <button type="submit" className="join-btn" id="join-game-btn">
            Join the Battle →
          </button>
        </form>
      </div>
    </div>
  );
}
