import React, { useState } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Screen } from '@/components/ui/Screen';
import { theme } from '@/components/ui/theme';
import { api, type LeaderboardTier } from '@/lib/api/client';
import { TierSwitcher } from '../components/TierSwitcher';
import { LeaderboardRow } from '../components/LeaderboardRow';

export function LeaderboardScreen() {
  const [tier, setTier] = useState<LeaderboardTier>('CREW');
  const { data, isLoading } = useQuery({
    queryKey: ['leaderboard', tier],
    queryFn: () => api.getLeaderboard(tier),
  });

  return (
    <Screen>
      <Text style={styles.heading}>Leaderboards</Text>
      <TierSwitcher value={tier} onChange={setTier} />

      {isLoading || !data ? (
        <View style={styles.center}>
          <ActivityIndicator color={theme.colors.accent} />
        </View>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(e) => e.id}
          renderItem={({ item }) => <LeaderboardRow entry={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  heading: { color: theme.colors.text, fontSize: theme.font.size.hero, fontFamily: theme.font.family.display, letterSpacing: 0.5, marginTop: theme.spacing(4), marginBottom: theme.spacing(4) },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingBottom: theme.spacing(8) },
});
