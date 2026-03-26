import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, StyleSheet, TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { colors } from '../../theme/colors';
import { eventsApi } from '../../services/api';
import OddsButton from '../../components/OddsButton';
import { useBetSlip } from '../../context/BetSlipContext';

const SPORT_EMOJI = {
  football: '⚽', basketball: '🏀', tennis: '🎾',
  baseball: '⚾', hockey: '🏒', boxing: '🥊', mma: '🥋', golf: '⛳',
};

function MarketSection({ title, children }) {
  return (
    <View style={styles.market}>
      <Text style={styles.marketTitle}>{title}</Text>
      {children}
    </View>
  );
}

export default function EventDetailScreen({ route, navigation }) {
  const { eventId } = route.params;
  const { count } = useBetSlip();
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    eventsApi.getById(eventId)
      .then(res => {
        setEvent(res.data);
        navigation.setOptions({ headerTitle: res.data.league });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [eventId]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!event) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Event not found</Text>
      </View>
    );
  }

  const isLive = event.status === 'live';
  const emoji = SPORT_EMOJI[event.sport] || '🏆';
  const ml = event.markets?.moneyline;
  const spread = event.markets?.spread;
  const total = event.markets?.total;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroMeta}>
            <Text style={styles.heroEmoji}>{emoji}</Text>
            <Text style={styles.heroLeague}>{event.league}</Text>
            <View style={[styles.statusBadge, isLive ? styles.liveBadge : styles.upcomingBadge]}>
              {isLive && <View style={styles.liveDot} />}
              <Text style={[styles.statusText, isLive && { color: colors.live }]}>
                {isLive ? 'LIVE' : 'Upcoming'}
              </Text>
            </View>
          </View>

          <View style={styles.matchup}>
            <View style={styles.teamCol}>
              <Text style={styles.teamName}>{event.homeTeam}</Text>
              <Text style={styles.teamLabel}>Home</Text>
              {isLive && event.liveScore && (
                <Text style={styles.liveScore}>{event.liveScore.home}</Text>
              )}
            </View>
            <View style={styles.vsCol}>
              <Text style={styles.vs}>VS</Text>
              {isLive && event.liveScore?.currentSet && (
                <Text style={styles.setInfo}>{event.liveScore.currentSet}</Text>
              )}
            </View>
            <View style={[styles.teamCol, styles.teamColRight]}>
              <Text style={[styles.teamName, styles.teamNameRight]}>{event.awayTeam}</Text>
              <Text style={[styles.teamLabel, { textAlign: 'right' }]}>Away</Text>
              {isLive && event.liveScore && (
                <Text style={[styles.liveScore, { textAlign: 'right' }]}>{event.liveScore.away}</Text>
              )}
            </View>
          </View>

          <Text style={styles.startTime}>
            {new Date(event.startTime).toLocaleString([], {
              weekday: 'short', month: 'short', day: 'numeric',
              hour: '2-digit', minute: '2-digit',
            })}
          </Text>
        </View>

        <View style={styles.markets}>
          <Text style={styles.marketsTitle}>Markets</Text>

          {ml && (
            <MarketSection title="Match Winner">
              <View style={styles.oddsRow}>
                <OddsButton eventId={event.id} market="moneyline" selectionKey="home" label={event.homeTeam} odds={ml.home} />
                {ml.draw != null && <OddsButton eventId={event.id} market="moneyline" selectionKey="draw" label="Draw" odds={ml.draw} />}
                <OddsButton eventId={event.id} market="moneyline" selectionKey="away" label={event.awayTeam} odds={ml.away} />
              </View>
            </MarketSection>
          )}

          {spread && (
            <MarketSection title="Handicap">
              <View style={styles.oddsRow}>
                <OddsButton
                  eventId={event.id} market="spread" selectionKey="home"
                  label={`${event.homeTeam} ${spread.homeSpread > 0 ? '+' : ''}${spread.homeSpread}`}
                  odds={spread.homeOdds}
                />
                <OddsButton
                  eventId={event.id} market="spread" selectionKey="away"
                  label={`${event.awayTeam} ${spread.homeSpread < 0 ? '+' : ''}${-spread.homeSpread}`}
                  odds={spread.awayOdds}
                />
              </View>
            </MarketSection>
          )}

          {total && (
            <MarketSection title={`Total (${total.line})`}>
              <View style={styles.oddsRow}>
                <OddsButton eventId={event.id} market="total" selectionKey="over" label={`Over ${total.line}`} odds={total.over} />
                <OddsButton eventId={event.id} market="total" selectionKey="under" label={`Under ${total.line}`} odds={total.under} />
              </View>
            </MarketSection>
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {count > 0 && (
        <View style={styles.slipBar}>
          <Text style={styles.slipBarText}>{count} selection{count > 1 ? 's' : ''} in bet slip</Text>
          <TouchableOpacity
            style={styles.slipBarBtn}
            onPress={() => navigation.navigate('BetSlip')}
          >
            <Text style={styles.slipBarBtnText}>View Slip →</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  errorText: { color: colors.textSecondary, fontSize: 16 },
  heroCard: {
    backgroundColor: colors.surface,
    margin: 16,
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroMeta: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  heroEmoji: { fontSize: 16, marginRight: 6 },
  heroLeague: { flex: 1, fontSize: 13, color: colors.textSecondary, fontWeight: '600', textTransform: 'uppercase' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: colors.surfaceAlt },
  liveBadge: { backgroundColor: 'rgba(244,67,54,0.12)' },
  upcomingBadge: {},
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.live, marginRight: 4 },
  statusText: { fontSize: 11, color: colors.textSecondary, fontWeight: '700' },
  matchup: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  teamCol: { flex: 2 },
  teamColRight: { alignItems: 'flex-end' },
  teamName: { fontSize: 17, fontWeight: '800', color: colors.text, marginBottom: 2 },
  teamNameRight: { textAlign: 'right' },
  teamLabel: { fontSize: 11, color: colors.textMuted },
  liveScore: { fontSize: 32, fontWeight: '900', color: colors.primary, marginTop: 6 },
  vsCol: { flex: 1, alignItems: 'center' },
  vs: { fontSize: 12, color: colors.textMuted, fontWeight: '700', letterSpacing: 2 },
  setInfo: { fontSize: 12, color: colors.gold, fontWeight: '700', marginTop: 4 },
  startTime: { fontSize: 12, color: colors.textMuted, textAlign: 'center' },
  markets: { paddingHorizontal: 16 },
  marketsTitle: { fontSize: 18, fontWeight: '800', color: colors.text, marginBottom: 14 },
  market: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  marketTitle: { fontSize: 12, color: colors.textSecondary, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 0.5, marginBottom: 10 },
  oddsRow: { flexDirection: 'row', marginHorizontal: -3 },
  slipBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 14,
    paddingBottom: 28,
  },
  slipBarText: { color: '#fff', fontWeight: '600', fontSize: 14 },
  slipBarBtn: {
    backgroundColor: 'rgba(0,0,0,0.2)',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  slipBarBtnText: { color: '#fff', fontWeight: '800', fontSize: 13 },
});
