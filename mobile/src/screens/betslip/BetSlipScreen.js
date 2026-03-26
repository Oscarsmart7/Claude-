import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { useBetSlip } from '../../context/BetSlipContext';
import { betsApi, walletApi } from '../../services/api';

export default function BetSlipScreen({ navigation }) {
  const { selections, removeSelection, updateStake, clearSlip, totalStake, totalPotentialWin } = useBetSlip();
  const [loading, setLoading] = useState(false);

  async function handlePlaceBets() {
    const invalid = selections.filter(s => !s.stake || parseFloat(s.stake) < 1);
    if (invalid.length > 0) {
      Alert.alert('Missing Stakes', 'Please enter a stake of at least $1.00 for each selection.');
      return;
    }

    Alert.alert(
      'Place Bets',
      `You are about to place ${selections.length} bet${selections.length > 1 ? 's' : ''} for a total of $${totalStake.toFixed(2)}.\n\nPotential winnings: $${totalPotentialWin.toFixed(2)}`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Place Bets',
          style: 'default',
          onPress: placeBets,
        },
      ]
    );
  }

  async function placeBets() {
    setLoading(true);
    const results = [];
    const errors = [];

    for (const sel of selections) {
      try {
        const res = await betsApi.place({
          eventId: sel.eventId,
          market: sel.market,
          selection: sel.selectionKey,
          odds: sel.odds,
          stake: parseFloat(sel.stake),
        });
        results.push(res);
      } catch (err) {
        errors.push(err.message || 'Failed to place bet');
      }
    }

    setLoading(false);

    if (errors.length > 0) {
      Alert.alert(
        'Some bets failed',
        errors.join('\n'),
        [{ text: 'OK' }]
      );
    }

    if (results.length > 0) {
      clearSlip();
      Alert.alert(
        '✅ Bets Placed!',
        `${results.length} bet${results.length > 1 ? 's' : ''} placed successfully.`,
        [
          { text: 'View My Bets', onPress: () => navigation.navigate('MyBets') },
          { text: 'OK' },
        ]
      );
    }
  }

  if (selections.length === 0) {
    return (
      <SafeAreaView style={styles.container} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Bet Slip</Text>
        </View>
        <View style={styles.emptyState}>
          <Text style={styles.emptyEmoji}>🎯</Text>
          <Text style={styles.emptyTitle}>Your slip is empty</Text>
          <Text style={styles.emptyText}>Browse events and tap odds to add selections</Text>
          <TouchableOpacity style={styles.browseBtn} onPress={() => navigation.navigate('Sports')}>
            <Text style={styles.browseBtnText}>Browse Events</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Bet Slip</Text>
        <TouchableOpacity onPress={clearSlip}>
          <Text style={styles.clearText}>Clear All</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
          {selections.map((sel, idx) => (
            <View key={`${sel.eventId}-${sel.market}`} style={styles.selectionCard}>
              <View style={styles.selectionHeader}>
                <View style={styles.selectionInfo}>
                  <Text style={styles.selectionMarket}>{sel.market.toUpperCase()}</Text>
                  <Text style={styles.selectionLabel}>{sel.label}</Text>
                </View>
                <View style={styles.selectionRight}>
                  <Text style={styles.odds}>{sel.odds.toFixed(2)}</Text>
                  <TouchableOpacity onPress={() => removeSelection(sel.eventId, sel.market)} style={styles.removeBtn}>
                    <Text style={styles.removeText}>✕</Text>
                  </TouchableOpacity>
                </View>
              </View>

              <View style={styles.stakeRow}>
                <Text style={styles.stakeLabel}>Stake ($)</Text>
                <TextInput
                  style={styles.stakeInput}
                  value={sel.stake}
                  onChangeText={v => updateStake(sel.eventId, sel.market, v)}
                  placeholder="0.00"
                  placeholderTextColor={colors.textMuted}
                  keyboardType="decimal-pad"
                />
              </View>

              {sel.stake && parseFloat(sel.stake) > 0 && (
                <View style={styles.potentialRow}>
                  <Text style={styles.potentialLabel}>Potential Win</Text>
                  <Text style={styles.potentialValue}>
                    ${(parseFloat(sel.stake) * sel.odds).toFixed(2)}
                  </Text>
                </View>
              )}

              <View style={styles.quickStakes}>
                {[5, 10, 20, 50].map(amt => (
                  <TouchableOpacity
                    key={amt}
                    style={styles.quickStakeBtn}
                    onPress={() => updateStake(sel.eventId, sel.market, String(amt))}
                  >
                    <Text style={styles.quickStakeBtnText}>${amt}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          ))}

          <View style={styles.summary}>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Stake</Text>
              <Text style={styles.summaryValue}>${totalStake.toFixed(2)}</Text>
            </View>
            <View style={styles.summaryRow}>
              <Text style={styles.summaryLabel}>Total Potential Win</Text>
              <Text style={[styles.summaryValue, { color: colors.primary }]}>
                ${totalPotentialWin.toFixed(2)}
              </Text>
            </View>
          </View>

          <View style={{ height: 20 }} />
        </ScrollView>

        <View style={styles.footer}>
          <TouchableOpacity
            style={[styles.placeBtn, loading && styles.placeBtnDisabled]}
            onPress={handlePlaceBets}
            disabled={loading}
          >
            <Text style={styles.placeBtnText}>
              {loading ? 'Placing Bets...' : `Place ${selections.length} Bet${selections.length > 1 ? 's' : ''} — $${totalStake.toFixed(2)}`}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  clearText: { fontSize: 14, color: colors.danger, fontWeight: '600' },
  scroll: { flex: 1, padding: 16 },
  selectionCard: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  selectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  selectionInfo: { flex: 1 },
  selectionMarket: { fontSize: 10, color: colors.textMuted, fontWeight: '700', letterSpacing: 1, marginBottom: 2 },
  selectionLabel: { fontSize: 16, fontWeight: '700', color: colors.text },
  selectionRight: { alignItems: 'flex-end' },
  odds: { fontSize: 20, fontWeight: '900', color: colors.gold, marginBottom: 4 },
  removeBtn: { padding: 4 },
  removeText: { color: colors.textMuted, fontSize: 14 },
  stakeRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  stakeLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '600', width: 70 },
  stakeInput: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    color: colors.text,
    fontWeight: '700',
  },
  potentialRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
    paddingHorizontal: 4,
  },
  potentialLabel: { fontSize: 12, color: colors.textMuted },
  potentialValue: { fontSize: 14, color: colors.primary, fontWeight: '700' },
  quickStakes: { flexDirection: 'row', gap: 8 },
  quickStakeBtn: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 6,
    paddingVertical: 6,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickStakeBtnText: { color: colors.textSecondary, fontSize: 12, fontWeight: '600' },
  summary: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginTop: 4,
  },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  summaryLabel: { fontSize: 14, color: colors.textSecondary },
  summaryValue: { fontSize: 14, fontWeight: '700', color: colors.text },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingBottom: 24,
  },
  placeBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  placeBtnDisabled: { opacity: 0.6 },
  placeBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  emptyEmoji: { fontSize: 64, marginBottom: 16 },
  emptyTitle: { fontSize: 22, fontWeight: '800', color: colors.text, marginBottom: 8 },
  emptyText: { fontSize: 14, color: colors.textSecondary, textAlign: 'center', marginBottom: 28 },
  browseBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
  },
  browseBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
