import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api/client';

export function useHomeFeed() {
  const user = useQuery({ queryKey: ['currentUser'], queryFn: api.getCurrentUser });
  const milestones = useQuery({ queryKey: ['milestoneFeed'], queryFn: api.getMilestoneFeed });
  const tips = useQuery({ queryKey: ['gettingStartedTips'], queryFn: api.getGettingStartedTips });
  const crewBattle = useQuery({ queryKey: ['crewBattle'], queryFn: api.getCrewBattle });

  return {
    user: user.data,
    milestones: milestones.data ?? [],
    tips: tips.data ?? [],
    crewBattle: crewBattle.data,
    isLoading: user.isLoading || milestones.isLoading || crewBattle.isLoading,
  };
}
