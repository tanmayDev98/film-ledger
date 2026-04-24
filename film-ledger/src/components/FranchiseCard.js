import React, { useState } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';
import FilmRow from './FilmRow';
import { REGION_SHORT, mostCommon, yearSpan } from '../lib/films';

/**
 * @param {string}   title        — franchise or genre name
 * @param {object[]} films        — films in this group (pre-sorted)
 * @param {string}   variant      — 'franchise' | 'genre'
 * @param {function} onToggleFavorite
 */
export default function FranchiseCard({ title, films, variant, onToggleFavorite }) {
  const [open, setOpen] = useState(false);

  const favs = films.filter(f => f.fav).length;
  const unwatched = films.filter(f => !f.watched).length;
  const span = yearSpan(films);

  // Tags differ by variant — mirrors the web version
  let primary = '';
  let secondary = '';
  if (variant === 'franchise') {
    const topGenre = mostCommon(films, 'genre');
    const topRegion = mostCommon(films, 'bucket');
    primary = topGenre || '';
    secondary = REGION_SHORT[topRegion] || '';
  } else {
    // genre card
    const topRegion = mostCommon(films, 'bucket');
    primary = REGION_SHORT[topRegion] || '';
    const inFranchise = films.filter(f => f.franchise).length;
    if (inFranchise) secondary = `${inFranchise} series`;
  }

  return (
    <View style={[styles.card, open && styles.cardOpen]}>
      <Pressable onPress={() => setOpen(v => !v)} style={styles.head}>
        <View style={styles.topRow}>
          <Text style={[styles.count, open && styles.countOpen]}>{films.length}</Text>
          <View style={styles.tags}>
            {!!primary && (
              <View style={styles.tag}>
                <Text style={styles.tagText}>{primary}</Text>
              </View>
            )}
            {!!secondary && (
              <View style={[styles.tag, styles.tagAlt]}>
                <Text style={[styles.tagText, styles.tagTextAlt]}>{secondary}</Text>
              </View>
            )}
          </View>
        </View>
        <Text style={styles.title}>{title}</Text>
        <View style={styles.meta}>
          <Text style={styles.years}>{span}</Text>
          <View style={styles.stats}>
            {favs > 0 && <Text style={styles.statFav}>♥ {favs}</Text>}
            {unwatched > 0 && (
              <Text style={[styles.stat, favs > 0 && styles.statSep]}>
                {favs > 0 ? ' · ' : ''}
                <Text style={styles.statUn}>{unwatched} unwatched</Text>
              </Text>
            )}
          </View>
        </View>
        <Text style={styles.expandMark}>{open ? '×' : '+'}</Text>
      </Pressable>

      {open && (
        <View style={styles.body}>
          {films.map(f => (
            <FilmRow
              key={f.uuid}
              film={f}
              compact
              onToggleFavorite={onToggleFavorite}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.paperOverlay,
    marginBottom: spacing.lg,
  },
  cardOpen: {
    backgroundColor: colors.paperOverlayStrong,
  },
  head: {
    padding: spacing.lg,
    position: 'relative',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  count: {
    fontFamily: fonts.serifBold,
    fontSize: 32,
    color: colors.rust,
    lineHeight: 32,
    letterSpacing: -1,
  },
  countOpen: { color: colors.rustDark },
  tags: {
    flexDirection: 'row',
    gap: 6,
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    flex: 1,
    marginLeft: spacing.md,
  },
  tag: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.goldTint,
  },
  tagAlt: {
    borderColor: colors.line,
    backgroundColor: colors.paperOverlayStrong,
  },
  tagText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.gold,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
  },
  tagTextAlt: { color: colors.muted },
  title: {
    fontFamily: fonts.serifItalic,
    fontSize: 20,
    color: colors.ink,
    marginBottom: spacing.sm,
    paddingRight: spacing.xl, // leave room for + / × mark
  },
  meta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  years: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.ink2,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    fontWeight: '500',
  },
  stats: { flexDirection: 'row', alignItems: 'center' },
  stat: { fontFamily: fonts.mono, fontSize: 10, color: colors.muted, letterSpacing: 1 },
  statSep: {},
  statFav: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.heart,
    letterSpacing: 1,
  },
  statUn: {
    fontFamily: fonts.serifItalic,
    fontSize: 11,
    color: colors.rust,
    textTransform: 'none',
    letterSpacing: 0,
  },
  expandMark: {
    position: 'absolute',
    top: spacing.sm,
    right: spacing.md,
    fontFamily: fonts.serif,
    fontSize: 22,
    color: colors.muted,
  },
  body: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingVertical: spacing.sm,
    backgroundColor: 'rgba(26,22,17,0.02)',
  },
});
