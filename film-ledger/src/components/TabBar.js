import React from 'react';
import { StyleSheet, View, Text, Pressable, ScrollView } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';

/**
 * @param {{ id, label, count }[]} tabs
 * @param {string} active
 * @param {(id:string)=>void} onChange
 */
export default function TabBar({ tabs, active, onChange }) {
  if (!tabs || tabs.length <= 1) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.wrap}
    >
      {tabs.map(t => {
        const isActive = t.id === active;
        return (
          <Pressable key={t.id} onPress={() => onChange(t.id)} style={styles.tab}>
            <View style={styles.tabInner}>
              <Text style={[styles.label, isActive && styles.labelActive]}>{t.label}</Text>
              {typeof t.count === 'number' && (
                <Text style={[styles.count, isActive && styles.countActive]}> {t.count}</Text>
              )}
            </View>
            <View style={[styles.underline, isActive && styles.underlineActive]} />
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  wrap: {
    borderBottomWidth: 1,
    borderBottomColor: colors.ink,
    marginBottom: spacing.sm,
  },
  row: {
    paddingRight: spacing.xl,
    gap: 24,
  },
  tab: {
    paddingVertical: spacing.md,
  },
  tabInner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  label: {
    fontFamily: fonts.serifSemi,
    fontSize: 15,
    color: colors.muted,
    letterSpacing: -0.2,
  },
  labelActive: { color: colors.ink },
  count: {
    fontFamily: fonts.mono,
    fontSize: 9,
    color: colors.muted,
    marginLeft: spacing.xs,
    position: 'relative',
    top: -4,
  },
  countActive: { color: colors.rust },
  underline: {
    position: 'absolute',
    left: 0,
    right: spacing.lg,
    bottom: -1,
    height: 2,
    backgroundColor: 'transparent',
  },
  underlineActive: {
    backgroundColor: colors.rust,
  },
});
