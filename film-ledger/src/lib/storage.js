/**
 * Persistent state layer.
 *
 * Two independent slices, both versioned in their key names:
 *   - fav overrides : uuid -> boolean (deviations from baseline data)
 *   - user-added    : array of full film records added via import
 *
 * AsyncStorage is async, so callers must await load() once at app start
 * before reading MOVIES. Writes are fire-and-forget but awaitable.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const FAV_KEY = 'film-ledger-fav-overrides-v1';
const ADDED_KEY = 'film-ledger-user-added-v1';

async function readJson(key, fallback) {
  try {
    const raw = await AsyncStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

async function writeJson(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  } catch {
    // swallow — storage may be full or unavailable; app stays functional
  }
}

export async function loadFavOverrides() {
  return readJson(FAV_KEY, {});
}

export async function saveFavOverrides(obj) {
  return writeJson(FAV_KEY, obj);
}

export async function loadUserAdded() {
  const arr = await readJson(ADDED_KEY, []);
  return Array.isArray(arr) ? arr : [];
}

export async function saveUserAdded(arr) {
  return writeJson(ADDED_KEY, arr);
}

/** Wipe everything — used by the "Reset local data" action. */
export async function resetAll() {
  await AsyncStorage.multiRemove([FAV_KEY, ADDED_KEY]);
}
