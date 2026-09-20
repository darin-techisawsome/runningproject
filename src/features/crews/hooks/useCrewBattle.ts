import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';

export function useCrewBattle() {
  return useQuery({ queryKey: ['crewBattle'], queryFn: api.getCrewBattle });
}
