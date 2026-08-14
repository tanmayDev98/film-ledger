import React, { useState } from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';
import FilmRow from './FilmRow';

export default function DecadeSection({
  decade,
  films,
  expanded: controlledExpanded,
  onToggleFavorite,
  showGenreTag,
  showRegionTag,
  showCountryTag,
  first,
}) {
  const [localOpen, setLocalOpen] = useState(true);
  // If parent passes expanded prop, use it; else local state
  const open = controlledExpanded !== undefined ? controlledExpanded : localOpen;

  return (
    <View style={[styles.section, !first && styles.sectionBorder]}>
      <Pressable
        onPress={() => setLocalOpen(v => !v)}
        style={styles.header}
        accessibilityRole="button"
      >
        <Text style={[styles.chevron, !open && styles.chevronClosed]}>▾</Text>
        <Text style={styles.label}>
          <Text style={styles.labelNum}>{decade}</Text>
          <Text style={styles.labelS}>s</Text>
        </Text>
        <View style={styles.rule} />
        <Text style={styles.count}>
          {films.length} {films.length === 1 ? 'film' : 'films'}
        </Text>
      </Pressable>

      {open && (
        <View>
          {films.map(f => (
            <FilmRow
              key={f.uuid}
              film={f}
              onToggleFavorite={onToggleFavorite}
              showGenreTag={showGenreTag}
              showRegionTag={showRegionTag}
              showCountryTag={showCountryTag}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: {
    marginTop: spacing.sm,
  },
  sectionBorder: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.line,
    paddingTop: spacing.lg,
    marginTop: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  chevron: {
    fontFamily: fonts.mono,
    fontSize: 14,
    color: colors.muted,
    width: 16,
  },
  chevronClosed: {
    transform: [{ rotate: '-90deg' }],
  },
  label: {
    fontFamily: fonts.serifBold,
    color: colors.ink,
    letterSpacing: -1,
  },
  labelNum: {
    fontFamily: fonts.serifItalic,
    fontSize: 36,
    color: colors.rust,
  },
  labelS: {
    fontFamily: fonts.serifBold,
    fontSize: 36,
    color: colors.ink,
  },
  rule: {
    flex: 1,
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.line,
    marginHorizontal: spacing.md,
  },
  count: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 2,
    color: colors.muted,
    textTransform: 'uppercase',
  },
});
