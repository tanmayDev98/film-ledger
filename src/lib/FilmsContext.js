/**
 * Single source of truth for the library.
 *
 * Loads baseline movies from bundled JSON, merges user-added films from
 * AsyncStorage, applies favorite overrides, exposes actions.
 *
 * Why one big context instead of Redux/Zustand?
 *   The UI reads a flat list plus three filter strings. A ref + useState
 *   tick is plenty, and has no build-time overhead.
 */

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import baselineMovies from '../data/movies.json';
import {
  loadFavOverrides,
  loadUserAdded,
  saveFavOverrides,
  saveUserAdded,
  resetAll as resetStorage,
} from './storage';

const FilmsContext = createContext(null);

/**
 * We keep movies in a ref so mutations (toggle favorite, merge import) don't
 * churn the entire list re-creation. We bump `version` to force re-render.
 */
export function FilmsProvider({ children }) {
  const moviesRef = useRef([]);
  const favOverridesRef = useRef({});
  const userAddedRef = useRef([]);
  const [version, setVersion] = useState(0);
  const [ready, setReady] = useState(false);

  const bump = useCallback(() => setVersion(v => v + 1), []);

  // ── Bootstrap ───────────────────────────────────────────────
  useEffect(() => {
    (async () => {
      const [overrides, added] = await Promise.all([loadFavOverrides(), loadUserAdded()]);
      favOverridesRef.current = overrides || {};
      userAddedRef.current = added || [];

      // Clone baseline (we mutate .fav etc.)
      const movies = baselineMovies.map(m => ({ ...m }));

      // Merge user-added
      const have = new Set(movies.map(m => m.uuid));
      for (const f of userAddedRef.current) {
        if (f && f.uuid && !have.has(f.uuid)) {
          movies.push({ ...f });
          have.add(f.uuid);
        }
      }

      // Apply favorite overrides
      for (const m of movies) {
        if (Object.prototype.hasOwnProperty.call(favOverridesRef.current, m.uuid)) {
          m.fav = !!favOverridesRef.current[m.uuid];
        }
      }

      moviesRef.current = movies;
      setReady(true);
      bump();
    })();
  }, [bump]);

  // ── Actions ─────────────────────────────────────────────────
  const toggleFavorite = useCallback(
    uuid => {
      const m = moviesRef.current.find(x => x.uuid === uuid);
      if (!m) return;
      m.fav = !m.fav;
      favOverridesRef.current[m.uuid] = m.fav;
      saveFavOverrides(favOverridesRef.current);
      bump();
    },
    [bump]
  );

  const persistAfterImport = useCallback(() => {
    saveFavOverrides(favOverridesRef.current);
    saveUserAdded(userAddedRef.current);
    bump();
  }, [bump]);

  const resetLocalState = useCallback(async () => {
    await resetStorage();
    favOverridesRef.current = {};
    userAddedRef.current = [];
    // Reload baseline fresh
    moviesRef.current = baselineMovies.map(m => ({ ...m }));
    bump();
  }, [bump]);

  // ── Context value ───────────────────────────────────────────
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(
    () => ({
      ready,
      movies: moviesRef.current,
      favOverrides: favOverridesRef.current,
      userAdded: userAddedRef.current,
      toggleFavorite,
      persistAfterImport,
      resetLocalState,
      _version: version,
    }),
    [ready, version, toggleFavorite, persistAfterImport, resetLocalState]
  );

  return <FilmsContext.Provider value={value}>{children}</FilmsContext.Provider>;
}

export function useFilms() {
  const ctx = useContext(FilmsContext);
  if (!ctx) throw new Error('useFilms must be used inside <FilmsProvider>');
  return ctx;
}
