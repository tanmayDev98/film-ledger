import React from 'react';
import { StyleSheet, View, Text, Pressable, Alert } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';

/**
 * Thin presentation-only footer. Parent wires up the actual handlers.
 */
export default function Footer({
  onExportFavorites,
  onImportFavorites,
  onExportJson,
  onExportCsv,
  onImportData,
  onReset,
}) {
  const confirmReset = () =>
    Alert.alert(
      'Reset local data?',
      'This clears favorites you\u2019ve toggled in this app and any films added via import. Baked-in films are unaffected.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Reset', style: 'destructive', onPress: onReset },
      ]
    );

  return (
    <View style={styles.wrap}>
      <Text style={styles.credit}>Film Ledger · Tanmay Kulkarni</Text>

      <View style={styles.group}>
        <Text style={styles.groupLabel}>Favorites:</Text>
        <Btn label="Export" onPress={onExportFavorites} />
        <Text style={styles.sep}>·</Text>
        <Btn label="Import" onPress={onImportFavorites} />
      </View>

      <View style={styles.group}>
        <Text style={styles.groupLabel}>Full library:</Text>
        <Btn label="Export JSON" onPress={onExportJson} />
        <Text style={styles.sep}>·</Text>
        <Btn label="Export CSV" onPress={onExportCsv} />
        <Text style={styles.sep}>·</Text>
        <Btn label="Import" onPress={onImportData} />
      </View>

      <Pressable onPress={confirmReset} hitSlop={8}>
        <Text style={styles.resetBtn}>Reset local data</Text>
      </Pressable>
    </View>
  );
}

function Btn({ label, onPress }) {
  return (
    <Pressable onPress={onPress} hitSlop={8}>
      <Text style={styles.btn}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: spacing.xxxl,
    paddingTop: spacing.lg,
    borderTopWidth: 3,
    borderTopColor: colors.ink,
    gap: spacing.md,
  },
  credit: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.muted,
    textTransform: 'uppercase',
    marginBottom: spacing.xs,
  },
  group: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    gap: 8,
  },
  groupLabel: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.rust,
    fontWeight: '500',
    textTransform: 'uppercase',
    marginRight: spacing.xs,
  },
  sep: { color: colors.line },
  btn: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.muted,
    textTransform: 'uppercase',
    textDecorationLine: 'underline',
    textDecorationColor: 'transparent',
  },
  resetBtn: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.rust,
    textTransform: 'uppercase',
    marginTop: spacing.sm,
    opacity: 0.7,
  },
});
