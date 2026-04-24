import React from 'react';
import { StyleSheet, View, Text, Pressable } from 'react-native';
import { colors, fonts, spacing } from '../theme/tokens';

const OPTIONS = [
  { id: 'region', label: 'By Region' },
  { id: 'genre', label: 'By Genre' },
  { id: 'franchise', label: 'By Franchise' },
];

export default function ViewSwitch({ value, onChange }) {
  return (
    <View style={styles.row}>
      {OPTIONS.map((o, idx) => {
        const active = o.id === value;
        return (
          <Pressable
            key={o.id}
            onPress={() => onChange(o.id)}
            style={[
              styles.btn,
              idx < OPTIONS.length - 1 && styles.btnDivider,
              active && styles.btnActive,
            ]}
          >
            <Text style={[styles.text, active && styles.textActive]}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: colors.ink,
    backgroundColor: colors.paperOverlay,
    marginBottom: spacing.sm,
  },
  btn: {
    paddingVertical: 9,
    paddingHorizontal: spacing.lg,
  },
  btnDivider: {
    borderRightWidth: 1,
    borderRightColor: colors.ink,
  },
  btnActive: {
    backgroundColor: colors.ink,
  },
  text: {
    fontFamily: fonts.mono,
    fontSize: 10,
    letterSpacing: 2,
    color: colors.muted,
    textTransform: 'uppercase',
  },
  textActive: { color: colors.paper },
});
