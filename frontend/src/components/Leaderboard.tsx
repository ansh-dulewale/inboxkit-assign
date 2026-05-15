import type { User } from '../types';
import './Leaderboard.css';

interface Props {
  leaderboard: User[];
  currentUserId: string;
}

const RANK_MEDALS = ['🥇', '🥈', '🥉'];

export function Leaderboard({ leaderboard, currentUserId }: Props) {
  return (
    <div className="leaderboard">
      <div className="leaderboard-header">
        <span className="lb-icon">🏆</span>
        <h2>Leaderboard</h2>
      </div>

      {leaderboard.length === 0 ? (
        <p className="lb-empty">No claims yet — be first!</p>
      ) : (
        <ol className="lb-list">
          {leaderboard.map((user, i) => (
            <li
              key={user.id}
              className={`lb-item ${user.id === currentUserId ? 'lb-me' : ''}`}
            >
              <span className="lb-rank">
                {i < 3 ? RANK_MEDALS[i] : `#${i + 1}`}
              </span>
              <span
                className="lb-dot"
                style={{ backgroundColor: user.color }}
              />
              <span className="lb-name">{user.name}</span>
              <span className="lb-count">{user.blocksClaimed}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
