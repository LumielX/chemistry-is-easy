'use client';

import { useSyncExternalStore } from 'react';
import { DEFAULT_SETTINGS, SETTINGS_KEY, readSettings, writeSettings, type Settings } from './preferences';

/**
 * Settings as an external store (localStorage + cross-tab `storage` events).
 * useSyncExternalStore avoids setState-in-effect and hydration mismatches: the
 * server snapshot is the defaults, the client snapshot is what is stored.
 */
const listeners = new Set<() => void>();
let cache: Settings | null = null;

function snapshot(): Settings {
  if (!cache) cache = readSettings();
  return cache;
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  const onStorage = (e: StorageEvent) => {
    if (e.key === SETTINGS_KEY) {
      cache = readSettings();
      writeSettings(cache);
      cb();
    }
  };
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  const onScheme = () => {
    if (snapshot().theme === 'system') writeSettings(snapshot());
  };
  window.addEventListener('storage', onStorage);
  mq.addEventListener('change', onScheme);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('storage', onStorage);
    mq.removeEventListener('change', onScheme);
  };
}

export function updateSettings(patch: Partial<Settings>) {
  cache = { ...snapshot(), ...patch };
  writeSettings(cache);
  listeners.forEach((l) => l());
}

export function useSettings(): Settings {
  return useSyncExternalStore(subscribe, snapshot, () => DEFAULT_SETTINGS);
}
