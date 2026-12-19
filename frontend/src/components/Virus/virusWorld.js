import { useSyncExternalStore } from 'react';

export const world = { alert: false, armed: false };

let snapshot = { alert: false };
const subs = new Set();
const emit = () => {
  snapshot = { alert: world.alert };
  subs.forEach((f) => f());
};

export const useVirusState = () =>
  useSyncExternalStore(
    (f) => { subs.add(f); return () => subs.delete(f); },
    () => snapshot
  );

// Called when the malicious tab opens. Nothing visible happens until the timer fires.
export function armInfection(delay = 5000 + Math.random() * 3000) {
  if (world.armed) return;
  world.armed = true;
  setTimeout(() => {
    world.alert = true; // Step 2 will show the popup when this turns true
    emit();
  }, delay);
}