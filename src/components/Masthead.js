import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { colors, fonts, fontSize, spacing } from '../theme/tokens';

export default function Masthead() {
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <View style={styles.root}>
      <View style={styles.topRow}>
        <View style={styles.mark}>
          <Text style={styles.markText}>No. 01</Text>
        </View>
        <Text style={styles.meta}>{dateStr.toUpperCase()}</Text>
      </View>
      <Text style={styles.title}>
        The Film <Text style={styles.titleEm}>Ledger</Text>
      </Text>
      <Text style={styles.subtitle}>
        A chronological archive of watched &amp; unwatched motion pictures
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingTop: spacing.xxl,
    paddingBottom: spacing.xl,
    borderTopWidth: 3,
    borderTopColor: colors.ink,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    marginBottom: spacing.xl,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  mark: {
    borderWidth: 1,
    borderColor: colors.rust,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  markText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.rust,
    letterSpacing: 3,
  },
  meta: {
    fontFamily: fonts.mono,
    fontSize: 10,
    color: colors.muted,
    letterSpacing: 1.5,
  },
  title: {
    fontFamily: fonts.serifBold,
    fontSize: 64,
    color: colors.ink,
    letterSpacing: -1.5,
    lineHeight: 64,
    marginTop: spacing.sm,
  },
  titleEm: {
    fontFamily: fonts.serifItalic,
    color: colors.rust,
  },
  subtitle: {
    fontFamily: fonts.mono,
    fontSize: fontSize.small,
    color: colors.muted,
    letterSpacing: 2,
    marginTop: spacing.sm,
    textTransform: 'uppercase',
  },
});
