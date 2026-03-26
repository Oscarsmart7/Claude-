import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity,
  FlatList, RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../../theme/colors';
import { eventsApi } from '../../services/api';
import EventCard from '../../components/EventCard';
import LoadingSpinner from '../../components/LoadingSpinner';

const SPORT_TABS = [
  { key: null, label: 'All', emoji: '🏆' },
  { key: 'football', label: 'Football', emoji: '⚽' },
  { key: 'basketball', label: 'Basketball', emoji: '🏀' },
  { key: 'tennis', label: 'Tennis', emoji: '🎾' },
  { key: 'baseball', label: 'Baseball', emoji: '⚾' },
  { key: 'hockey', label: 'Hockey', emoji: '🏒' },
  { key: 'boxing', label: 'Boxing', emoji: '🥊' },
];

const STATUS_TABS = [
  { key: null, label: 'All' },
  { key: 'live', label: '🔴 Live' },
  { key: 'upcoming', label: 'Upcoming' },
];

export default function SportsScreen({ navigation, route }) {
  const initialFilter = route.params?.filter;
  const [sport, setSport] = useState(null);
  const [status, setStatus] = useState(initialFilter || null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadEvents = useCallback(async () => {
    try {
      const params = {};
      if (sport) params.sport = sport;
      if (status) params.status = status;
      const res = await eventsApi.list(params);
      setEvents(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [sport, status]);

  useEffect(() => { loadEvents(); }, [loadEvents]);

  function onRefresh() { setRefreshing(true); loadEvents(); }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>Sports</Text>
      </View>

      <View style={styles.statusTabs}>
        {STATUS_TABS.map(tab => (
          <TouchableOpacity
            key={String(tab.key)}
            style={[styles.statusTab, status === tab.key && styles.statusTabActive]}
            onPress={() => setStatus(tab.key)}
          >
            <Text style={[styles.statusTabText, status === tab.key && styles.statusTabTextActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sportTabs} contentContainerStyle={styles.sportTabsContent}>
        {SPORT_TABS.map(tab => (
          <TouchableOpacity
            key={String(tab.key)}
            style={[styles.sportTab, sport === tab.key && styles.sportTabActive]}
            onPress={() => setSport(tab.key)}
          >
            <Text style={styles.sportTabEmoji}>{tab.emoji}</Text>
            <Text style={[styles.sportTabLabel, sport === tab.key && styles.sportTabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <FlatList
          data={events}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          renderItem={({ item }) => (
            <EventCard
              event={item}
              onPress={() => navigation.navigate('EventDetail', { eventId: item.id })}
            />
          )}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={styles.emptyText}>No events found</Text>
              <Text style={styles.emptySubtext}>Try a different filter</Text>
            </View>
          }
        />
      )}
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
  statusTabs: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
  },
  statusTab: {
    paddingHorizontal: 16,
    paddingVertical: 7,
    borderRadius: 20,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
  },
  statusTabActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  statusTabText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  statusTabTextActive: { color: '#fff' },
  sportTabs: {
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    maxHeight: 70,
  },
  sportTabsContent: { paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  sportTab: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: colors.surfaceAlt,
    borderWidth: 1,
    borderColor: colors.border,
    minWidth: 72,
  },
  sportTabActive: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.primary,
  },
  sportTabEmoji: { fontSize: 18, marginBottom: 2 },
  sportTabLabel: { fontSize: 10, color: colors.textSecondary, fontWeight: '600' },
  sportTabLabelActive: { color: colors.primaryLight },
  list: { padding: 16 },
  emptyState: { alignItems: 'center', paddingTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyText: { fontSize: 18, fontWeight: '700', color: colors.text, marginBottom: 4 },
  emptySubtext: { fontSize: 14, color: colors.textMuted },
});
