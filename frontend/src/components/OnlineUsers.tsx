import type { OnlineUser } from '../types';
import './OnlineUsers.css';

interface Props {
  users: OnlineUser[];
  currentUserId: string;
}

export function OnlineUsers({ users, currentUserId }: Props) {
  return (
    <div className="online-users">
      <div className="ou-header">
        <span className="ou-pulse" />
        <h2>Online ({users.length})</h2>
      </div>
      <div className="ou-list">
        {users.map((user) => (
          <div key={user.id} className={`ou-item ${user.id === currentUserId ? 'ou-me' : ''}`}>
            <span className="ou-dot" style={{ backgroundColor: user.color }} />
            <span className="ou-name">{user.id === currentUserId ? `${user.name} (you)` : user.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
