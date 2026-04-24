import React, { useMemo, useState, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useFilms } from '../lib/FilmsContext';
import { colors, fonts, spacing } from '../theme/tokens';
import {
  REGION_LABEL,
  decadeOf,
  groupBy,
  sortByYearThenTitle,
} from '../lib/films';
import {
  applyFavoritesOnlyImport,
  applyFullImport,
  buildFavoritesExportJson,
  buildFullExportCsv,
  buildFullExportJson,
  isFullExport,
  isoStamp,
  parseImportText,
} from '../lib/io';
import { pickFile, shareText } from '../lib/fileio';

import Masthead from '../components/Masthead';
import StatsStrip from '../components/StatsStrip';
import ViewSwitch from '../components/ViewSwitch';
import TabBar from '../components/TabBar';
import FilterBar from '../components/FilterBar';
import DecadeSection from '../components/DecadeSection';
import FranchiseCard from '../components/FranchiseCard';
import Footer from '../components/Footer';

// ── Tab configurations ─────────────────────────────────────────
const REGION_TABS = [
  { id: 'all', label: 'All', match: () => true },
  { id: 'usa', label: 'Hollywood', match: m => m.bucket === 'usa' },
  { id: 'bollywood', label: 'Bollywood', match: m => m.bucket === 'bollywood' },
  { id: 'uk', label: 'British', match: m => m.bucket === 'uk' },
  { id: 'intl', label: 'International', match: m => m.bucket === 'intl' },
];

const FRANCHISE_TABS = [
  { id: 'all', label: 'All Franchises', match: m => !!m.franchise },
  { id: 'solo', label: 'Standalone', match: m => !m.franchise },
];

export default function LedgerScreen() {
  const filmsCtx = useFilms();
  const { ready, movies, toggleFavorite, persistAfterImport, resetLocalState } = filmsCtx;

  // ── UI state ────────────────────────────────────────────────
  const [viewMode, setViewMode] = useState('region'); // region | genre | franchise
  const [activeRegion, setActiveRegion] = useState('all');
  const [activeFranchise, setActiveFranchise] = useState('all');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  // ── Derived: filtered list ──────────────────────────────────
  const filteredFilms = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filterFn = m => {
      if (filter === 'fav' && !m.fav) return false;
      if (filter === 'unwatched' && m.watched) return false;
      if (q && !m.title.toLowerCase().includes(q)) return false;
      return true;
    };

    if (viewMode === 'region') {
      const tab = REGION_TABS.find(t => t.id === activeRegion) || REGION_TABS[0];
      return movies.filter(tab.match).filter(filterFn);
    }
    if (viewMode === 'franchise') {
      const tab = FRANCHISE_TABS.find(t => t.id === activeFranchise) || FRANCHISE_TABS[0];
      return movies.filter(tab.match).filter(filterFn);
    }
    // genre view: show all
    return movies.filter(filterFn);
  }, [movies, viewMode, activeRegion, activeFranchise, filter, query]);

  // ── Stats ───────────────────────────────────────────────────
  const stats = useMemo(() => {
    const total = movies.length;
    const watched = movies.filter(m => m.watched).length;
    const favorites = movies.filter(m => m.fav).length;
    return { total, watched, favorites, unwatched: total - watched };
  }, [movies]);

  // ── Tab bar config ──────────────────────────────────────────
  const tabsToShow = useMemo(() => {
    if (viewMode === 'region') {
      return REGION_TABS.map(t => ({
        ...t,
        count: movies.filter(t.match).length,
      }));
    }
    if (viewMode === 'franchise') {
      return FRANCHISE_TABS.map(t => ({
        ...t,
        count: movies.filter(t.match).length,
      }));
    }
    return []; // genre view has no tabs — always the card grid
  }, [movies, viewMode]);

  const activeTab = viewMode === 'region' ? activeRegion : activeFranchise;
  const onTabChange = id => {
    if (viewMode === 'region') setActiveRegion(id);
    else if (viewMode === 'franchise') setActiveFranchise(id);
  };

  // ── Import / export handlers ────────────────────────────────
  const handleExportJson = useCallback(async () => {
    try {
      const payload = buildFullExportJson(movies);
      await shareText(`film-ledger-${isoStamp()}.json`, 'application/json', JSON.stringify(payload, null, 2));
    } catch (e) {
      Alert.alert('Export failed', String(e.message || e));
    }
  }, [movies]);

  const handleExportCsv = useCallback(async () => {
    try {
      const csv = buildFullExportCsv(movies);
      await shareText(`film-ledger-${isoStamp()}.csv`, 'text/csv', csv);
    } catch (e) {
      Alert.alert('Export failed', String(e.message || e));
    }
  }, [movies]);

  const handleExportFavorites = useCallback(async () => {
    try {
      const payload = buildFavoritesExportJson(movies);
      await shareText(
        `film-ledger-favorites-${isoStamp()}.json`,
        'application/json',
        JSON.stringify(payload, null, 2)
      );
    } catch (e) {
      Alert.alert('Export failed', String(e.message || e));
    }
  }, [movies]);

  const runFullImport = useCallback(
    (list, mode) => {
      const result = applyFullImport({
        movies: filmsCtx.movies,
        list,
        mode,
        favOverrides: filmsCtx.favOverrides,
        userAdded: filmsCtx.userAdded,
      });
      persistAfterImport();
      const parts = [];
      if (result.added) parts.push(`${result.added} new film${result.added === 1 ? '' : 's'} added`);
      if (result.favOn) parts.push(`${result.favOn} favorite${result.favOn === 1 ? '' : 's'} set`);
      if (result.favOff) parts.push(`${result.favOff} favorite${result.favOff === 1 ? '' : 's'} cleared`);
      Alert.alert(
        `Import complete (${mode})`,
        parts.length ? parts.join(', ') + '.' : 'No changes.'
      );
    },
    [filmsCtx, persistAfterImport]
  );

  const runFavoritesImport = useCallback(
    list => {
      const result = applyFavoritesOnlyImport({
        movies: filmsCtx.movies,
        list,
        favOverrides: filmsCtx.favOverrides,
      });
      persistAfterImport();
      Alert.alert(
        'Import complete',
        `${result.favOn} favorites set, ${result.favOff} cleared.`
      );
    },
    [filmsCtx, persistAfterImport]
  );

  const doImport = useCallback(
    async ({ csvAllowed }) => {
      try {
        const picked = await pickFile({ csvAllowed });
        if (!picked) return;

        const list = parseImportText(picked.filename, picked.text);
        if (!list.length) {
          Alert.alert('Import', 'File contains no films.');
          return;
        }

        const full = isFullExport(list);
        if (!full) {
          Alert.alert(
            'Import favorites',
            `Found ${list.length} entries. This will replace your current favorite state.`,
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Replace',
                style: 'destructive',
                onPress: () => runFavoritesImport(list),
              },
            ]
          );
          return;
        }

        Alert.alert(
          'Import library',
          `Found ${list.length} films.\n\nMERGE adds new films and turns on favorites from the file — never off.\n\nREPLACE exactly matches the file.`,
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Replace', style: 'destructive', onPress: () => runFullImport(list, 'replace') },
            { text: 'Merge', onPress: () => runFullImport(list, 'merge') },
          ]
        );
      } catch (e) {
        Alert.alert('Import failed', String(e.message || e));
      }
    },
    [runFullImport, runFavoritesImport]
  );

  if (!ready) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator color={colors.rust} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Masthead />
        <StatsStrip {...stats} />
        <ViewSwitch value={viewMode} onChange={setViewMode} />
        <TabBar tabs={tabsToShow} active={activeTab} onChange={onTabChange} />
        <FilterBar
          query={query}
          onQueryChange={setQuery}
          filter={filter}
          onFilterChange={setFilter}
        />

        <ResultsMeta
          count={filteredFilms.length}
          viewMode={viewMode}
          tabLabel={
            (viewMode === 'region'
              ? REGION_TABS.find(t => t.id === activeRegion)
              : viewMode === 'franchise'
              ? FRANCHISE_TABS.find(t => t.id === activeFranchise)
              : null
            )?.label
          }
          query={query}
        />

        <FilmList
          films={filteredFilms}
          viewMode={viewMode}
          activeRegion={activeRegion}
          activeFranchise={activeFranchise}
          onToggleFavorite={toggleFavorite}
        />

        <Footer
          onExportJson={handleExportJson}
          onExportCsv={handleExportCsv}
          onExportFavorites={handleExportFavorites}
          onImportFavorites={() => doImport({ csvAllowed: false })}
          onImportData={() => doImport({ csvAllowed: true })}
          onReset={resetLocalState}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function ResultsMeta({ count, viewMode, tabLabel, query }) {
  const modeLabel = viewMode === 'region' ? 'Region' : viewMode === 'genre' ? 'Genre' : 'Franchise';
  const parts = [`Showing ${count} ${count === 1 ? 'film' : 'films'}`];
  if (tabLabel && tabLabel !== 'All') parts.push(`${modeLabel}: ${tabLabel}`);
  if (query) parts.push(`matching "${query}"`);
  return <Text style={styles.meta}>{parts.join(' · ')}</Text>;
}

/**
 * Renders the right view:
 *   - region view                : decade groups
 *   - franchise 'all'            : cards by franchise
 *   - franchise solo             : decade groups (no franchise)
 *   - genre view                 : cards by genre
 */
function FilmList({ films, viewMode, activeRegion, activeFranchise, onToggleFavorite }) {
  if (!films.length) {
    return (
      <View style={styles.empty}>
        <Text style={styles.emptyText}>No films match the current filter.</Text>
      </View>
    );
  }

  // Card grids
  if (viewMode === 'genre' || (viewMode === 'franchise' && activeFranchise === 'all')) {
    const groupKey = viewMode === 'genre' ? 'genre' : 'franchise';
    const groups = groupBy(films, m => m[groupKey]);

    // Order groups by full-corpus size (stable across filters)
    const allGroups = groupBy(films, m => m[groupKey]);
    const ordered = Object.keys(groups).sort((a, b) => {
      const sizeA = (allGroups[a] || []).length;
      const sizeB = (allGroups[b] || []).length;
      return sizeB - sizeA || a.localeCompare(b);
    });

    return (
      <View>
        {ordered.map(key => {
          const list = groups[key].slice().sort(sortByYearThenTitle);
          return (
            <FranchiseCard
              key={key}
              title={key}
              films={list}
              variant={groupKey}
              onToggleFavorite={onToggleFavorite}
            />
          );
        })}
      </View>
    );
  }

  // Decade-grouped list view
  const decades = groupBy(films, m => decadeOf(m.year));
  const decadeKeys = Object.keys(decades).map(Number).sort((a, b) => a - b);

  const showRegionTag = viewMode === 'genre' || (viewMode === 'franchise' && activeFranchise !== 'all');
  const showGenreTag =
    viewMode === 'region' || (viewMode === 'franchise' && activeFranchise !== 'all');
  const showCountryTag = viewMode === 'region' && activeRegion === 'intl';

  return (
    <View>
      {decadeKeys.map((d, idx) => {
        const list = decades[d].slice().sort(sortByYearThenTitle);
        return (
          <DecadeSection
            key={d}
            decade={d}
            films={list}
            onToggleFavorite={onToggleFavorite}
            showRegionTag={showRegionTag && !showGenreTag}
            showGenreTag={showGenreTag}
            showCountryTag={showCountryTag}
            first={idx === 0}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.paper },
  loading: { flex: 1, backgroundColor: colors.paper, alignItems: 'center', justifyContent: 'center' },
  scroll: {
    paddingHorizontal: spacing.xxl,
    paddingBottom: spacing.xxxl * 2,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.muted,
    textTransform: 'uppercase',
    marginBottom: spacing.lg,
  },
  empty: {
    paddingVertical: spacing.xxxl * 2,
    alignItems: 'center',
  },
  emptyText: {
    fontFamily: fonts.serifItalic,
    fontSize: 18,
    color: colors.muted,
  },
});
