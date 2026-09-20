import * as Location from 'expo-location';
import * as TaskManager from 'expo-task-manager';
import { theme } from '@/components/ui/theme';

export const RUN_LOCATION_TASK = 'crewrun-run-location';

type RunLocationTaskData = { locations: Location.LocationObject[] };
type Listener = (locations: Location.LocationObject[]) => void;

const listeners = new Set<Listener>();

/**
 * Fixes that land while nothing is listening — the OS relaunched us headless to deliver a batch
 * before any component mounted — queue here, so the run keeps that segment instead of losing it.
 */
let pending: Location.LocationObject[] = [];

/**
 * Registered at module scope on purpose: when the OS spins the app up in the background to hand
 * over locations, no React tree exists yet, so this cannot live inside a component or a hook.
 */
TaskManager.defineTask<RunLocationTaskData>(RUN_LOCATION_TASK, async ({ data, error }) => {
  if (error || !data?.locations?.length) return;

  if (listeners.size === 0) {
    pending.push(...data.locations);
    return;
  }
  for (const listener of listeners) listener(data.locations);
});

/** Delivers any fixes buffered while the app was away, then streams new ones. */
export function subscribeToRunLocations(listener: Listener): () => void {
  listeners.add(listener);

  if (pending.length > 0) {
    const queued = pending;
    pending = [];
    listener(queued);
  }

  return () => {
    listeners.delete(listener);
  };
}

/** Drop buffered fixes so a finished run's tail can't leak into the next one. */
export function clearPendingRunLocations() {
  pending = [];
}

const TASK_OPTIONS: Location.LocationTaskOptions = {
  accuracy: Location.Accuracy.BestForNavigation,
  timeInterval: 2000,
  distanceInterval: 5,

  // Android throttles a backgrounded app to a handful of fixes per hour unless it owns a
  // foreground service — which reads to the runner as tracking having silently stopped.
  foregroundService: {
    notificationTitle: 'CrewRun is tracking your run',
    notificationBody: 'Distance and pace keep recording while your screen is off.',
    notificationColor: theme.colors.accent,
    killServiceOnDestroy: false,
  },

  // iOS pauses updates on its own when it decides the user has stopped moving, which costs the
  // end of a run at every traffic light. The indicator keeps background use visible.
  pausesUpdatesAutomatically: false,
  activityType: Location.ActivityType.Fitness,
  showsBackgroundLocationIndicator: true,
};

export async function startRunLocationTask() {
  if (await Location.hasStartedLocationUpdatesAsync(RUN_LOCATION_TASK)) return;
  await Location.startLocationUpdatesAsync(RUN_LOCATION_TASK, TASK_OPTIONS);
}

export async function stopRunLocationTask() {
  // Guarded: stopping a task that was never started throws.
  if (!(await Location.hasStartedLocationUpdatesAsync(RUN_LOCATION_TASK))) return;
  await Location.stopLocationUpdatesAsync(RUN_LOCATION_TASK);
}
