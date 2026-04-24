import React from 'react';
import { StyleSheet, View, Text, TextInput, Pressable } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'fav', label: '\u2665 Favorites' },
  { id: 'unwatched', label: 'Unwatched' },
];

export default function FilterBar({ query, onQueryChange, filter, onFilterChange }) {
  return (
    <View style={styles.wrap}>
      <View style={styles.searchRow}>
        <Text style={styles.searchIcon}>⌕</Text>
        <TextInput
          style={styles.input}
          placeholder="Search by title…"
          placeholderTextColor={colors.muted}
          value={query}
          onChangeText={onQueryChange}
          autoCorrect={false}
          autoCapitalize="none"
          returnKeyType="search"
        />
      </View>
      <View style={styles.chipRow}>
        {FILTERS.map((f, idx) => {
          const active = f.id === filter;
          return (
            <Pressable
              key={f.id}
              onPress={() => onFilterChange(f.id)}
              style={[
                styles.chip,
                idx < FILTERS.length - 1 && styles.chipDivider,
                active && styles.chipActive,
              ]}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>{f.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingBottom: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.line,
    marginBottom: spacing.xl,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  searchIcon: {
    fontSize: 18,
    color: colors.muted,
    marginRight: spacing.sm,
  },
  input: {
    flex: 1,
    fontFamily: fonts.serif,
    fontSize: 16,
    color: colors.ink,
    paddingVertical: 0,
  },
  chipRow: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.ink,
  },
  chip: {
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  chipDivider: {
    borderRightWidth: 1,
    borderRightColor: colors.ink,
  },
  chipActive: { backgroundColor: colors.ink },
  chipText: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 1.6,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  chipTextActive: { color: colors.paper },
});
