import { useState, useCallback } from 'react';
import type { Block, User, OnlineUser, ClaimResponse, CurrentUser } from '../types';
import type { IMessage } from '@stomp/stompjs';
import axios from 'axios';

const API = import.meta.env.VITE_API_URL || 'http://localhost:8080/api';

export function useGrid(currentUser: CurrentUser | null) {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [leaderboard, setLeaderboard] = useState<User[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [cooldownRemaining, setCooldownRemaining] = useState(0);
  const [flashBlockId, setFlashBlockId] = useState<number | null>(null);

  const loadGrid = useCallback(async () => {
    try {
      const [gridRes, lbRes] = await Promise.all([
        axios.get<Block[]>(`${API}/grid`),
        axios.get<User[]>(`${API}/leaderboard`),
      ]);
      setBlocks(gridRes.data);
      setLeaderboard(lbRes.data);
    } catch (err) {
      console.error('Failed to load grid:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const handleGridMessage = useCallback((msg: IMessage) => {
    const response: ClaimResponse = JSON.parse(msg.body);
    if (response.success && response.block) {
      setBlocks((prev) =>
        prev.map((b) => (b.id === response.block!.id ? response.block! : b))
      );
      setFlashBlockId(response.block.id);
      setTimeout(() => setFlashBlockId(null), 600);

      // Apply cooldown feedback for current user
      if (response.requesterId === currentUser?.id) {
        setCooldownRemaining(3000);
        const interval = setInterval(() => {
          setCooldownRemaining((prev) => {
            if (prev <= 100) {
              clearInterval(interval);
              return 0;
            }
            return prev - 100;
          });
        }, 100);
      }
    }
  }, [currentUser]);

  const handleLeaderboardMessage = useCallback((msg: IMessage) => {
    const users: User[] = JSON.parse(msg.body);
    setLeaderboard(users);
  }, []);

  const handleUsersMessage = useCallback((msg: IMessage) => {
    const users: OnlineUser[] = JSON.parse(msg.body);
    setOnlineUsers(users);
  }, []);

  const myBlockCount = blocks.filter((b) => b.ownerId === currentUser?.id).length;

  return {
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
  };
}
