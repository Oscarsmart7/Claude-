import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  TextInput, Alert, RefreshControl, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { walletApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';

function TxnRow({ txn }) {
  const isCredit = txn.amount > 0;
  return (
    <View style={styles.txnRow}>
      <View style={styles.txnLeft}>
        <Text style={styles.txnEmoji}>
          {txn.type === 'deposit' ? '⬆️' : txn.type === 'withdrawal' ? '⬇️' : txn.type === 'winnings' ? '🏆' : '🎯'}
        </Text>
        <View>
          <Text style={styles.txnType}>{txn.type.replace(/_/g, ' ')}</Text>
          <Text style={styles.txnDate}>
            {new Date(txn.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
          </Text>
        </View>
      </View>
      <View style={styles.txnRight}>
        <Text style={[styles.txnAmount, { color: isCredit ? colors.win : colors.loss }]}>
          {isCredit ? '+' : ''}{txn.amount.toFixed(2)}
        </Text>
        <Text style={styles.txnBalance}>Bal: ${txn.balance.toFixed(2)}</Text>
      </View>
    </View>
  );
}

function AmountModal({ visible, title, onClose, onConfirm, loading }) {
  const [amount, setAmount] = useState('');

  function handleConfirm() {
    const num = parseFloat(amount);
    if (!num || num <= 0) {
      Alert.alert('Invalid', 'Enter a valid amount');
      return;
    }
    onConfirm(num);
    setAmount('');
  }

  const quickAmounts = [20, 50, 100, 200, 500];

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.modalOverlay}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{title}</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.modalClose}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.modalLabel}>Amount (USD)</Text>
            <TextInput
              style={styles.modalInput}
              value={amount}
              onChangeText={setAmount}
              placeholder="0.00"
              placeholderTextColor={colors.textMuted}
              keyboardType="decimal-pad"
              autoFocus
            />

            <View style={styles.quickRow}>
              {quickAmounts.map(a => (
                <TouchableOpacity key={a} style={styles.quickBtn} onPress={() => setAmount(String(a))}>
                  <Text style={styles.quickBtnText}>${a}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={[styles.confirmBtn, loading && styles.confirmBtnDisabled]}
              onPress={handleConfirm}
              disabled={loading}
            >
              <Text style={styles.confirmBtnText}>{loading ? 'Processing...' : 'Confirm'}</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export default function WalletScreen() {
  const { user, logout } = useAuth();
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [depositVisible, setDepositVisible] = useState(false);
  const [withdrawVisible, setWithdrawVisible] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [walletRes, txnRes] = await Promise.all([
        walletApi.get(),
        walletApi.transactions(),
      ]);
      setWallet(walletRes.data);
      setTransactions(txnRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);
  function onRefresh() { setRefreshing(true); loadData(); }

  async function handleDeposit(amount) {
    setActionLoading(true);
    try {
      await walletApi.deposit(amount);
      setDepositVisible(false);
      await loadData();
      Alert.alert('✅ Deposit Successful', `$${amount.toFixed(2)} added to your wallet.`);
    } catch (err) {
      Alert.alert('Deposit Failed', err.message);
    } finally {
      setActionLoading(false);
    }
  }

  async function handleWithdraw(amount) {
    setActionLoading(true);
    try {
      await walletApi.withdraw(amount);
      setWithdrawVisible(false);
      await loadData();
      Alert.alert('✅ Withdrawal Successful', `$${amount.toFixed(2)} withdrawn.`);
    } catch (err) {
      Alert.alert('Withdrawal Failed', err.message);
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Wallet & Account</Text>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <View style={styles.balanceCard}>
          <Text style={styles.balanceLabel}>Total Balance</Text>
          <Text style={styles.balanceAmount}>
            ${loading ? '---' : wallet?.balance?.toFixed(2) ?? '0.00'}
          </Text>
          <Text style={styles.balanceCurrency}>USD</Text>

          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.actionBtn} onPress={() => setDepositVisible(true)}>
              <Text style={styles.actionEmoji}>⬆️</Text>
              <Text style={styles.actionLabel}>Deposit</Text>
            </TouchableOpacity>
            <View style={styles.actionDivider} />
            <TouchableOpacity style={styles.actionBtn} onPress={() => setWithdrawVisible(true)}>
              <Text style={styles.actionEmoji}>⬇️</Text>
              <Text style={styles.actionLabel}>Withdraw</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() || '?'}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <Text style={styles.profileRole}>{user?.role}</Text>
          </View>
        </View>

        <View style={styles.txnSection}>
          <Text style={styles.txnTitle}>Transaction History</Text>
          {transactions.length === 0 ? (
            <View style={styles.emptyTxn}>
              <Text style={styles.emptyTxnText}>No transactions yet</Text>
            </View>
          ) : (
            transactions.slice(0, 20).map(txn => <TxnRow key={txn.id} txn={txn} />)
          )}
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout}>
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>

        <Text style={styles.disclaimer}>
          🔒 Your funds are protected. Please gamble responsibly. 18+
        </Text>
        <View style={{ height: 30 }} />
      </ScrollView>

      <AmountModal
        visible={depositVisible}
        title="Deposit Funds"
        onClose={() => setDepositVisible(false)}
        onConfirm={handleDeposit}
        loading={actionLoading}
      />
      <AmountModal
        visible={withdrawVisible}
        title="Withdraw Funds"
        onClose={() => setWithdrawVisible(false)}
        onConfirm={handleWithdraw}
        loading={actionLoading}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: { fontSize: 24, fontWeight: '800', color: colors.text },
  balanceCard: {
    margin: 16,
    backgroundColor: colors.primaryDark,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.primary,
  },
  balanceLabel: { fontSize: 13, color: colors.primaryLight, fontWeight: '600', marginBottom: 8 },
  balanceAmount: { fontSize: 44, fontWeight: '900', color: '#fff', letterSpacing: -1 },
  balanceCurrency: { fontSize: 13, color: colors.primaryLight, marginTop: 4, marginBottom: 24 },
  actionRow: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.2)',
    borderRadius: 14,
    width: '100%',
  },
  actionBtn: { flex: 1, alignItems: 'center', paddingVertical: 14 },
  actionDivider: { width: 1, backgroundColor: 'rgba(255,255,255,0.15)', marginVertical: 10 },
  actionEmoji: { fontSize: 22, marginBottom: 4 },
  actionLabel: { fontSize: 12, color: '#fff', fontWeight: '700' },
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 16,
    marginBottom: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  avatarText: { fontSize: 20, fontWeight: '800', color: '#fff' },
  profileInfo: {},
  profileName: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 2 },
  profileEmail: { fontSize: 12, color: colors.textSecondary, marginBottom: 2 },
  profileRole: { fontSize: 10, color: colors.textMuted, textTransform: 'uppercase', letterSpacing: 1 },
  txnSection: {
    marginHorizontal: 16,
    backgroundColor: colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 16,
  },
  txnTitle: { fontSize: 16, fontWeight: '700', color: colors.text, marginBottom: 14 },
  txnRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  txnLeft: { flexDirection: 'row', alignItems: 'center' },
  txnEmoji: { fontSize: 20, marginRight: 12 },
  txnType: { fontSize: 13, color: colors.text, fontWeight: '600', textTransform: 'capitalize', marginBottom: 2 },
  txnDate: { fontSize: 10, color: colors.textMuted },
  txnRight: { alignItems: 'flex-end' },
  txnAmount: { fontSize: 14, fontWeight: '800', marginBottom: 2 },
  txnBalance: { fontSize: 10, color: colors.textMuted },
  emptyTxn: { paddingVertical: 20, alignItems: 'center' },
  emptyTxnText: { color: colors.textMuted, fontSize: 14 },
  logoutBtn: {
    marginHorizontal: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: 12,
    padding: 14,
    alignItems: 'center',
  },
  logoutText: { color: colors.danger, fontWeight: '700', fontSize: 14 },
  disclaimer: { textAlign: 'center', fontSize: 11, color: colors.textMuted, paddingHorizontal: 24 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  modalTitle: { fontSize: 20, fontWeight: '800', color: colors.text },
  modalClose: { fontSize: 18, color: colors.textMuted, padding: 4 },
  modalLabel: { fontSize: 13, color: colors.textSecondary, fontWeight: '600', marginBottom: 8 },
  modalInput: {
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 24,
    color: colors.text,
    fontWeight: '700',
    marginBottom: 14,
    textAlign: 'center',
  },
  quickRow: { flexDirection: 'row', gap: 8, marginBottom: 20 },
  quickBtn: {
    flex: 1,
    backgroundColor: colors.surfaceAlt,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  quickBtnText: { color: colors.textSecondary, fontSize: 13, fontWeight: '700' },
  confirmBtn: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 10,
  },
  confirmBtnDisabled: { opacity: 0.6 },
  confirmBtnText: { color: '#fff', fontSize: 16, fontWeight: '800' },
});
