import { useEffect, useRef, useCallback } from 'react';
import { Client } from '@stomp/stompjs';
import type { IMessage, StompSubscription } from '@stomp/stompjs';
import SockJS from 'sockjs-client';
import type { CurrentUser } from '../types';

interface UseStompOptions {
  user: CurrentUser | null;
  onGridUpdate: (msg: IMessage) => void;
  onLeaderboardUpdate: (msg: IMessage) => void;
  onUsersUpdate: (msg: IMessage) => void;
}

export function useStompSocket({
  user,
  onGridUpdate,
  onLeaderboardUpdate,
  onUsersUpdate,
}: UseStompOptions) {
  const clientRef = useRef<Client | null>(null);
  const subscriptionsRef = useRef<StompSubscription[]>([]);

  const sendClaim = useCallback((blockId: number) => {
    if (!clientRef.current?.connected || !user) return;
    clientRef.current.publish({
      destination: '/app/claim',
      body: JSON.stringify({ userId: user.id, blockId }),
    });
  }, [user]);

  useEffect(() => {
    if (!user) return;

    const client = new Client({
      webSocketFactory: () => new SockJS(import.meta.env.VITE_WS_URL || 'http://localhost:8080/ws'),
      reconnectDelay: 3000,
      onConnect: () => {
        console.log('[WS] Connected');

        // Announce presence
        client.publish({
          destination: '/app/join',
          body: JSON.stringify({ id: user.id, name: user.name, color: user.color }),
        });

        // Subscribe to grid updates
        subscriptionsRef.current.push(
          client.subscribe('/topic/grid', onGridUpdate)
        );
        // Subscribe to leaderboard
        subscriptionsRef.current.push(
          client.subscribe('/topic/leaderboard', onLeaderboardUpdate)
        );
        // Subscribe to online users
        subscriptionsRef.current.push(
          client.subscribe('/topic/users', onUsersUpdate)
        );
      },
      onDisconnect: () => console.log('[WS] Disconnected'),
      onStompError: (frame) => console.error('[WS] STOMP error', frame),
    });

    clientRef.current = client;
    client.activate();

    return () => {
      subscriptionsRef.current.forEach((s) => s.unsubscribe());
      subscriptionsRef.current = [];
      client.deactivate();
    };
  }, [user, onGridUpdate, onLeaderboardUpdate, onUsersUpdate]);

  return { sendClaim };
}
