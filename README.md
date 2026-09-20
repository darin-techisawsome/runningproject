# CrewRun 🏃‍♂️⚔️

Gamified social running app — crew battles, GPS loot drops, and hierarchical region-vs-region leaderboards. This repo is the **cross-platform mobile app** (Expo / React Native + TypeScript) from the CrewRun technical blueprint.

It runs **end-to-end today** against an in-memory mock data layer, so you can demo every screen without a backend.

## Quick start

```bash
npm install
npm start          # opens Expo Dev Tools — scan the QR with Expo Go
# or target a platform directly:
npm run ios
npm run android
npm run web
```

Requires Node 18+ and the [Expo](https://docs.expo.dev/get-started/installation/) toolchain. On a physical device, install **Expo Go**.

## What's implemented

| Area | Screen / module | Notes |
|---|---|---|
| **Onboarding** | `features/onboarding` | Welcome + goal selection (Competitive / Social / Re-starting) → routes the home feed per persona |
| **Home feed** | `features/home` | Milestone, loot, challenge, and "getting started" tip cards |
| **Run + Loot** | `features/map` | Live GPS run tracker (`expo-location`) with distance/pace/time + nearby loot radar with proximity-gated claim buttons |
| **Crew Battle Live Leaderboard** | `features/crews` | ⭐ Centerpiece. Pooled weekly-km progress bar, distinct Captain/Pacer/Wildcard visuals, **live-updating** member contributions |
| **Leaderboards** | `features/leaderboard` | Hierarchical tier switcher: Crew → Club vs Club → City → Metro |
| **Profile** | `features/profile` | Level/XP, lifetime stats, achievement engine (Social / Distance / Consistency / Club) |

## Architecture

```
src/
├─ components/ui/      Design system: theme tokens + primitives (Card, Button, Avatar,
│                      ProgressBar, RoleBadge, Screen)
├─ features/           Vertical slices — each owns its screens/components/hooks
│  ├─ onboarding/  home/  map/  crews/  leaderboard/  profile/
├─ navigation/         RootNavigator (auth → onboarding → tabs) + MainTabs
├─ lib/
│  ├─ api/client.ts    API facade — swap mock bodies for fetch() to go live
│  ├─ mock/data.ts     In-memory dataset
│  ├─ realtime/        useRealtimeChannel — patches the Query cache with live deltas
│  ├─ geo.ts           Haversine distance
│  └─ format.ts        Display formatters (km, points, countdowns)
├─ state/              Zustand stores (auth/onboarding)
└─ types/models.ts     Shared domain models (mirror the backend Prisma schema)
```

**State & data:** [Zustand](https://github.com/pmndrs/zustand) for client/UI state, [TanStack Query](https://tanstack.com/query) for server cache. The realtime layer patches the same Query cache so screens update without refetching — the Crew Battle screen demonstrates this with simulated live point deltas every ~2.5s.

## Going to production

The app is structured so the backend swap is localized:

1. **API** — replace each method body in `src/lib/api/client.ts` with `fetch(\`${API_BASE}/...\`)`. Signatures and return types are unchanged.
2. **Realtime** — point `src/lib/realtime/useRealtimeChannel.ts` at a real WebSocket (Soketi / Ably / Pusher) on `crew:{id}` / `club:{id}` / `region:{id}` channels.
3. **GPS** — background tracking is implemented via `expo-location` + `expo-task-manager` (see `src/lib/runLocationTask.ts`): runs keep recording with the screen off, behind an Android foreground-service notification. It needs the always-on location grant — when the runner declines, `useRunTracker` degrades to a foreground-only watcher and says so on screen. If battery drain or motion-aware throttling becomes a problem, `react-native-background-geolocation` is the drop-in upgrade; the hook's public surface stays the same.
4. **Maps** — drop in `@rnmapbox/maps` where the loot radar currently renders a list.

Backend target (per the blueprint): **NestJS + PostgreSQL/PostGIS + Redis** (sorted sets for hierarchical leaderboards, `ST_DWithin` for loot proximity). Loot claims and run submissions are **server-authoritative** — the client is treated as a hostile sensor (proximity proof + speed gate + device attestation).

## Type checking

```bash
npm run typecheck
```
