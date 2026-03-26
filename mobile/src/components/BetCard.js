import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';

const STATUS_CONFIG = {
  pending: { color: colors.pending, label: 'Pending', emoji: '⏳' },
  won: { color: colors.win, label: 'Won', emoji: '✅' },
  lost: { color: colors.loss, label: 'Lost', emoji: '❌' },
  void: { color: colors.void, label: 'Void', emoji: '↩️' },
};

export default function BetCard({ bet }) {
  const config = STATUS_CONFIG[bet.status] || STATUS_CONFIG.pending;
  const snap = bet.eventSnapshot;

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View style={styles.matchInfo}>
          <Text style={styles.teams}>{snap.homeTeam} vs {snap.awayTeam}</Text>
          <Text style={styles.league}>{snap.league} · {snap.sport}</Text>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: config.color + '22' }]}>
          <Text style={styles.statusEmoji}>{config.emoji}</Text>
          <Text style={[styles.statusLabel, { color: config.color }]}>{config.label}</Text>
        </View>
      </View>

      <View style={styles.selectionRow}>
        <View style={styles.selectionInfo}>
          <Text style={styles.selectionLabel}>Selection</Text>
          <Text style={styles.selection}>{bet.selection} ({bet.market})</Text>
        </View>
        <View style={styles.oddsInfo}>
          <Text style={styles.selectionLabel}>Odds</Text>
          <Text style={styles.odds}>{bet.odds.toFixed(2)}</Text>
        </View>
      </View>

      <View style={styles.financials}>
        <View style={styles.financialItem}>
          <Text style={styles.financialLabel}>Stake</Text>
          <Text style={styles.financialValue}>${bet.stake.toFixed(2)}</Text>
        </View>
        <View style={styles.financialItem}>
          <Text style={styles.financialLabel}>
            {bet.status === 'won' ? 'Won' : 'Potential Win'}
          </Text>
          <Text style={[
            styles.financialValue,
            bet.status === 'won' && { color: colors.win },
            bet.status === 'lost' && { color: colors.loss },
          ]}>
            ${bet.potentialWin.toFixed(2)}
          </Text>
        </View>
      </View>

      <Text style={styles.date}>
        Placed: {new Date(bet.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  matchInfo: { flex: 1, marginRight: 10 },
  teams: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 2,
  },
  league: {
    fontSize: 11,
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusEmoji: { fontSize: 12, marginRight: 4 },
  statusLabel: { fontSize: 11, fontWeight: '700' },
  selectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  selectionInfo: { flex: 1 },
  oddsInfo: { alignItems: 'flex-end' },
  selectionLabel: {
    fontSize: 10,
    color: colors.textMuted,
    marginBottom: 2,
  },
  selection: {
    fontSize: 13,
    color: colors.text,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  odds: {
    fontSize: 16,
    color: colors.gold,
    fontWeight: 'bold',
  },
  financials: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  financialItem: {},
  financialLabel: {
    fontSize: 10,
    color: colors.textMuted,
    marginBottom: 2,
  },
  financialValue: {
    fontSize: 14,
    color: colors.text,
    fontWeight: '700',
  },
  date: {
    fontSize: 10,
    color: colors.textMuted,
  },
});
