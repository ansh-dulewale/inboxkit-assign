-- =============================================
-- GridWars — MySQL Schema
-- Run this manually OR let Hibernate auto-create
-- with spring.jpa.hibernate.ddl-auto=update
-- =============================================

CREATE DATABASE IF NOT EXISTS gridgame;
USE gridgame;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    color VARCHAR(10) NOT NULL,
    blocks_claimed INT NOT NULL DEFAULT 0,
    last_active DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Blocks table (900 tiles, seeded on app startup)
CREATE TABLE IF NOT EXISTS blocks (
    id INT PRIMARY KEY,
    row_index INT NOT NULL,
    col_index INT NOT NULL,
    owner_id VARCHAR(36),
    owner_name VARCHAR(50),
    owner_color VARCHAR(10),
    claimed_at DATETIME,
    UNIQUE KEY uk_row_col (row_index, col_index),
    FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_blocks_claimed ON users(blocks_claimed DESC);
CREATE INDEX IF NOT EXISTS idx_blocks_owner ON blocks(owner_id);
