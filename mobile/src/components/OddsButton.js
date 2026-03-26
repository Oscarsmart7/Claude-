import React from 'react';
import { TouchableOpacity, Text, StyleSheet, View } from 'react-native';
import { colors } from '../theme/colors';
import { useBetSlip } from '../context/BetSlipContext';

export default function OddsButton({ eventId, market, selectionKey, label, odds, disabled }) {
  const { addSelection, isSelected } = useBetSlip();
  const selected = isSelected(eventId, market, selectionKey);

  function handlePress() {
    addSelection({ eventId, market, selectionKey, label, odds });
  }

  return (
    <TouchableOpacity
      style={[styles.button, selected && styles.selected, disabled && styles.disabled]}
      onPress={handlePress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      {label && <Text style={styles.label}>{label}</Text>}
      <Text style={[styles.odds, selected && styles.oddsSelected]}>
        {odds ? odds.toFixed(2) : '-'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginHorizontal: 3,
  },
  selected: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primary,
  },
  disabled: {
    opacity: 0.4,
  },
  label: {
    fontSize: 10,
    color: colors.textSecondary,
    marginBottom: 2,
    textAlign: 'center',
  },
  odds: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.gold,
  },
  oddsSelected: {
    color: colors.primaryLight,
  },
});
