import React from 'react';
import { StyleSheet, View, Text, Pressable, Linking } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';
import { REGION_SHORT } from '../lib/films';

/**
 * @param {object}   film
 * @param {boolean}  showGenreTag    — add a genre chip in the meta line
 * @param {boolean}  showRegionTag   — add a region chip in the meta line
 * @param {boolean}  showCountryTag  — add country tag (for International)
 * @param {function} onToggleFavorite
 * @param {boolean}  compact         — smaller row used inside cards
 */
function FilmRow({
  film,
  showGenreTag,
  showRegionTag,
  showCountryTag,
  onToggleFavorite,
  compact = false,
}) {
  const openImdb = () => {
    if (film.imdb) Linking.openURL(`https://www.imdb.com/title/${film.imdb}`);
  };

  const unwatched = !film.watched;

  return (
    <View style={[styles.row, compact && styles.rowCompact]}>
      <Text style={[styles.year, compact && styles.yearCompact]}>{film.year}</Text>

      <Pressable style={styles.titleWrap} onPress={openImdb}>
        <Text
          style={[
            styles.title,
            compact && styles.titleCompact,
            unwatched && styles.titleUnwatched,
          ]}
          numberOfLines={2}
        >
          {film.title}
        </Text>

        {(showGenreTag || showRegionTag || showCountryTag || unwatched) && (
          <View style={styles.metaRow}>
            {showGenreTag && film.genre && (
              <View style={styles.tagchip}>
                <Text style={styles.tagchipText}>{film.genre}</Text>
              </View>
            )}
            {showRegionTag && (
              <View style={styles.tagchip}>
                <Text style={styles.tagchipText}>{REGION_SHORT[film.bucket] || ''}</Text>
              </View>
            )}
            {showCountryTag && film.country && (
              <View style={styles.country}>
                <Text style={styles.countryText}>{film.country}</Text>
              </View>
            )}
            {unwatched && <Text style={styles.unwatched}>unwatched</Text>}
          </View>
        )}
      </Pressable>

      <Pressable
        onPress={() => onToggleFavorite(film.uuid)}
        hitSlop={10}
        style={styles.favBtn}
        accessibilityLabel={film.fav ? 'Remove from favorites' : 'Add to favorites'}
      >
        <Text style={[styles.heart, film.fav ? styles.heartOn : styles.heartOff]}>
          {film.fav ? '\u2665' : '\u2661'}
        </Text>
      </Pressable>
    </View>
  );
}

// Memo: avoids re-rendering 330+ rows when only one film's fav changes.
export default React.memo(FilmRow, (prev, next) => {
  return (
    prev.film === next.film &&
    prev.film.fav === next.film.fav &&
    prev.showGenreTag === next.showGenreTag &&
    prev.showRegionTag === next.showRegionTag &&
    prev.showCountryTag === next.showCountryTag &&
    prev.compact === next.compact
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.dottedLine,
  },
  rowCompact: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  year: {
    fontFamily: fonts.mono,
    fontSize: 12,
    color: colors.muted,
    width: 50,
    paddingTop: 3,
  },
  yearCompact: { fontSize: 11 },
  titleWrap: { flex: 1, marginHorizontal: spacing.md },
  title: {
    fontFamily: fonts.serif,
    fontSize: 17,
    color: colors.ink,
    lineHeight: 22,
  },
  titleCompact: { fontSize: 15 },
  titleUnwatched: {
    color: colors.muted,
    fontFamily: fonts.serifItalic,
  },
  metaRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    marginTop: 6,
    gap: 6,
  },
  tagchip: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.gold,
    backgroundColor: colors.goldTint,
  },
  tagchipText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.gold,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  country: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.paperOverlayStrong,
  },
  countryText: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  unwatched: {
    fontFamily: fonts.serifItalic,
    fontSize: 12,
    color: colors.rust,
  },
  favBtn: {
    width: 32,
    paddingTop: 2,
    alignItems: 'center',
  },
  heart: { fontSize: 20 },
  heartOn: { color: colors.heart },
  heartOff: { color: colors.line },
});
