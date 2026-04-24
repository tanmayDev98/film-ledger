import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';

export default function StatsStrip({ total, watched, favorites, unwatched }) {
  return (
    <View style={styles.row}>
      <Stat num={total} label="Films Cataloged" />
      <Stat num={watched} label="Watched" />
      <Stat num={favorites} label="Favorites" em />
      <Stat num={unwatched} label="Unwatched" last />
    </View>
  );
}

function Stat({ num, label, em, last }) {
  return (
    <View style={[styles.cell, last && styles.last]}>
      <Text style={[styles.num, em && styles.numEm]}>{num}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.paperOverlay,
    marginBottom: spacing.xxl,
  },
  cell: {
    flex: 1,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: colors.line,
  },
  last: { borderRightWidth: 0 },
  num: {
    fontFamily: fonts.serifBold,
    fontSize: 28,
    color: colors.ink,
    letterSpacing: -0.5,
    lineHeight: 30,
  },
  numEm: { color: colors.rust, fontFamily: fonts.serifItalic, fontWeight: '400' },
  label: {
    fontFamily: fonts.mono,
    fontSize: 9,
    letterSpacing: 1.8,
    color: colors.muted,
    textTransform: 'uppercase',
    marginTop: spacing.xs,
  },
});
