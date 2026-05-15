# GridWars 🗺️

A real-time multiplayer tile-claiming game. Capture tiles, conquer the grid, dominate the leaderboard.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React + Vite + TypeScript |
| Backend | Spring Boot (Java 17) |
| Real-time | STOMP over WebSocket (SockJS) |
| Database | Supabase (PostgreSQL) |

## Setup

### 1. Supabase
1. Create a project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** and run `supabase_schema.sql`
3. Get your connection string from **Settings → Database**

### 2. Backend
1. Open `backend/src/main/resources/application.properties`
2. Fill in your Supabase credentials:
   ```
   spring.datasource.url=jdbc:postgresql://db.YOUR_REF.supabase.co:5432/postgres
   spring.datasource.username=postgres
   spring.datasource.password=YOUR_PASSWORD
   ```
3. Run:
   ```powershell
   cd backend
   mvn spring-boot:run
   ```

### 3. Frontend
```powershell
cd frontend
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

## How It Works

- **Real-time**: STOMP WebSocket — when you claim a tile, Spring Boot broadcasts the update to all connected clients via `/topic/grid`
- **Conflict resolution**: First write wins. Cooldown (3s) prevents spam
- **Tile rules**: Anyone can reclaim any tile — creates territory warfare!
- **Leaderboard**: Live top-10, updates after every claim
- **Online users**: See who's active in real time

## Architecture

```
Browser (React) ──STOMP WS──► Spring Boot ──JDBC──► Supabase (PostgreSQL)
                              │
                              └──broadcast──► All connected clients
```
