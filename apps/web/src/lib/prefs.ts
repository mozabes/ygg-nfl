import { useSyncExternalStore } from 'react';
import type { ServiceId, WatchPrefs } from '@ygg-nfl/shared';

/** Followed teams, TV market and services. Kept in this browser only: no accounts. */
export interface Prefs extends WatchPrefs {
  teams: string[];
}

const KEY = 'ygg-nfl:prefs';
// No services by default: until you say what you have, games show their real broadcast listings.
const DEFAULTS: Prefs = { teams: [], market: null, services: [] };

let cache: Prefs | null = null;
const listeners = new Set<() => void>();

function read(): Prefs {
  if (cache) return cache;
  try {
    cache = { ...DEFAULTS, ...(JSON.parse(localStorage.getItem(KEY) ?? '{}') as Partial<Prefs>) };
  } catch {
    cache = DEFAULTS;
  }
  return cache;
}

export function setPrefs(update: Partial<Prefs>) {
  cache = { ...read(), ...update };
  localStorage.setItem(KEY, JSON.stringify(cache));
  listeners.forEach((l) => l());
}

export const toggleTeam = (abbr: string) => {
  const teams = read().teams;
  setPrefs({ teams: teams.includes(abbr) ? teams.filter((t) => t !== abbr) : [...teams, abbr] });
};

export const toggleService = (id: ServiceId) => {
  const services = read().services;
  setPrefs({ services: services.includes(id) ? services.filter((s) => s !== id) : [...services, id] });
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener('storage', onStorage);
  };
};

export const usePrefs = (): Prefs => useSyncExternalStore(subscribe, read);
