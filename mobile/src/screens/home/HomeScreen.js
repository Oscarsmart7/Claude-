import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  RefreshControl, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { eventsApi } from '../../services/api';
import EventCard from '../../components/EventCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import { useAuth } from '../../context/AuthContext';
import { useBetSlip } from '../../context/BetSlipContext';

export default function HomeScreen({ navigation }) {
  const { user } = useAuth();
  const { count } = useBetSlip();
  const [featured, setFeatured] = useState([]);
  const [live, setLive] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [featuredRes, liveRes] = await Promise.all([
        eventsApi.featured(),
        eventsApi.live(),
      ]);
      setFeatured(featuredRes.data);
      setLive(liveRes.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  function onRefresh() {
    setRefreshing(true);
    loadData();
  }

  if (loading) return <LoadingSpinner />;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>Welcome back,</Text>
          <Text style={styles.userName}>{user?.name || 'Player'} 👋</Text>
        </View>
        {count > 0 && (
          <TouchableOpacity
            style={styles.slipButton}
            onPress={() => navigation.navigate('BetSlip')}
          >
            <Text style={styles.slipButtonText}>🎯 {count} Slip</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        {live.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <View style={styles.liveIndicator}>
                <View style={styles.liveDot} />
                <Text style={styles.sectionTitle}>Live Now</Text>
              </View>
              <TouchableOpacity onPress={() => navigation.navigate('Sports', { filter: 'live' })}>
                <Text style={styles.seeAll}>See All</Text>
              </TouchableOpacity>
            </View>
            {live.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onPress={() => navigation.navigate('EventDetail', { eventId: event.id })}
              />
            ))}
          </View>
        )}

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Events</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Sports')}>
              <Text style={styles.seeAll}>See All</Text>
            </TouchableOpacity>
          </View>
          {featured.length === 0 ? (
            <Text style={styles.empty}>No events available</Text>
          ) : (
            featured.map(event => (
              <EventCard
                key={event.id}
                event={event}
                onPress={() => navigation.navigate('EventDetail', { eventId: event.id })}
              />
            ))
          )}
        </View>

        <View style={styles.banner}>
          <Text style={styles.bannerTitle}>🎁 Welcome Bonus</Text>
          <Text style={styles.bannerText}>Get $50 free when you deposit $20 or more!</Text>
          <TouchableOpacity style={styles.bannerBtn} onPress={() => navigation.navigate('Wallet')}>
            <Text style={styles.bannerBtnText}>Deposit Now</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.footer} />
      </ScrollView>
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
  greeting: { fontSize: 12, color: colors.textSecondary },
  userName: { fontSize: 20, fontWeight: '800', color: colors.text },
  slipButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  slipButtonText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  scroll: { flex: 1 },
  section: { padding: 16 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  liveIndicator: { flexDirection: 'row', alignItems: 'center' },
  liveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.live,
    marginRight: 6,
  },
  sectionTitle: { fontSize: 18, fontWeight: '800', color: colors.text },
  seeAll: { fontSize: 13, color: colors.primary, fontWeight: '600' },
  empty: { color: colors.textMuted, textAlign: 'center', paddingVertical: 20 },
  banner: {
    margin: 16,
    backgroundColor: colors.primaryDark,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  bannerTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 6 },
  bannerText: { fontSize: 13, color: colors.primaryLight, marginBottom: 14 },
  bannerBtn: {
    backgroundColor: colors.text,
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
  },
  bannerBtnText: { color: colors.primaryDark, fontWeight: '800', fontSize: 14 },
  footer: { height: 20 },
});
