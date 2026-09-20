import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { CrewBattle } from '@/types/models';

/**
 * Simulates a WebSocket subscription (crew:{id} / club:{id} / region:{id}).
 * In production this opens a real socket and patches the same query cache
 * on inbound deltas — screens re-render without refetching.
 */
export function useRealtimeChannel(channel: string) {
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!channel.startsWith('crew:')) return;

    const interval = setInterval(() => {
      queryClient.setQueryData<CrewBattle | undefined>(['crewBattle'], (prev) => {
        if (!prev) return prev;
        const bump = Math.round(50 + Math.random() * 250);
        const memberIndex = Math.floor(Math.random() * prev.members.length);
        const members = prev.members.map((m, i) =>
          i === memberIndex ? { ...m, meters: m.meters + bump } : m,
        );
        return {
          ...prev,
          pooledMeters: prev.pooledMeters + bump,
          members,
        };
      });
    }, 2500);

    return () => clearInterval(interval);
  }, [channel, queryClient]);
}
