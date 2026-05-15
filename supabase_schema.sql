-- =============================================
-- GridWars — Supabase SQL Schema
-- Run this in your Supabase SQL editor
-- =============================================

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    color TEXT NOT NULL,
    blocks_claimed INTEGER NOT NULL DEFAULT 0,
    last_active TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Blocks table (30x30 = 900 tiles)
CREATE TABLE IF NOT EXISTS blocks (
    id INTEGER PRIMARY KEY,
    row_index INTEGER NOT NULL,
    col_index INTEGER NOT NULL,
    owner_id TEXT REFERENCES users(id) ON DELETE SET NULL,
    owner_name TEXT,
    owner_color TEXT,
    claimed_at TIMESTAMPTZ,
    UNIQUE (row_index, col_index)
);

-- Index for fast leaderboard queries
CREATE INDEX IF NOT EXISTS idx_users_blocks_claimed ON users(blocks_claimed DESC);

-- Index for block lookup by owner
CREATE INDEX IF NOT EXISTS idx_blocks_owner ON blocks(owner_id);
