import { useEffect, useState } from 'react';
import type { CurrentUser } from './types';
import { useGrid } from './hooks/useGrid';
import { useStompSocket } from './hooks/useStompSocket';
import { UsernameModal } from './components/UsernameModal';
import { StatsBar } from './components/StatsBar';
import { Grid } from './components/Grid';
import { Leaderboard } from './components/Leaderboard';
import { OnlineUsers } from './components/OnlineUsers';
import './index.css';

function App() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  const {
    blocks,
    leaderboard,
    onlineUsers,
    loading,
    cooldownRemaining,
    flashBlockId,
    loadGrid,
    handleGridMessage,
    handleLeaderboardMessage,
    handleUsersMessage,
    myBlockCount,
  } = useGrid(currentUser);

  const { sendClaim } = useStompSocket({
    user: currentUser,
    onGridUpdate: handleGridMessage,
    onLeaderboardUpdate: handleLeaderboardMessage,
    onUsersUpdate: handleUsersMessage,
  });

  useEffect(() => {
    if (currentUser) loadGrid();
  }, [currentUser, loadGrid]);

  const myRank = currentUser
    ? leaderboard.findIndex((u) => u.id === currentUser.id) + 1
    : 0;

  if (!currentUser) {
    return <UsernameModal onJoin={setCurrentUser} />;
  }

  return (
    <div className="app">
      <StatsBar
        currentUser={currentUser}
        myBlockCount={myBlockCount}
        totalBlocks={blocks.length}
        rank={myRank}
      />

      <main className="app-main">
        <aside className="sidebar-left">
          <Leaderboard leaderboard={leaderboard} currentUserId={currentUser.id} />
          <OnlineUsers users={onlineUsers} currentUserId={currentUser.id} />
        </aside>

        <section className="grid-section">
          {loading ? (
            <div className="loading-state">
              <div className="spinner" />
              <p>Loading grid...</p>
            </div>
          ) : (
            <Grid
              blocks={blocks}
              currentUser={currentUser}
              flashBlockId={flashBlockId}
              cooldownRemaining={cooldownRemaining}
              onClaim={sendClaim}
            />
          )}
        </section>
      </main>
    </div>
  );
}

export default App;
