import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import OddsButton from './OddsButton';

const SPORT_EMOJI = {
  football: '⚽',
  basketball: '🏀',
  tennis: '🎾',
  baseball: '⚾',
  hockey: '🏒',
  boxing: '🥊',
  mma: '🥋',
  golf: '⛳',
};

function formatTime(isoString) {
  const date = new Date(isoString);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function formatDate(isoString) {
  const date = new Date(isoString);
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  if (date.toDateString() === today.toDateString()) return 'Today';
  if (date.toDateString() === tomorrow.toDateString()) return 'Tomorrow';
  return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
}

export default function EventCard({ event, onPress, compact = false }) {
  const emoji = SPORT_EMOJI[event.sport] || '🏆';
  const isLive = event.status === 'live';
  const moneyline = event.markets?.moneyline;

  return (
    <TouchableOpacity style={[styles.card, compact && styles.cardCompact]} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.header}>
        <View style={styles.meta}>
          <Text style={styles.emoji}>{emoji}</Text>
          <Text style={styles.league}>{event.league}</Text>
        </View>
        <View style={[styles.statusBadge, isLive ? styles.liveBadge : styles.upcomingBadge]}>
          {isLive && <View style={styles.liveDot} />}
          <Text style={styles.statusText}>{isLive ? 'LIVE' : `${formatDate(event.startTime)} ${formatTime(event.startTime)}`}</Text>
        </View>
      </View>

      <View style={styles.teams}>
        <View style={styles.teamRow}>
          <Text style={styles.teamName}>{event.homeTeam}</Text>
          {isLive && event.liveScore && (
            <Text style={styles.score}>{event.liveScore.home}</Text>
          )}
        </View>
        <View style={styles.teamRow}>
          <Text style={styles.teamName}>{event.awayTeam}</Text>
          {isLive && event.liveScore && (
            <Text style={styles.score}>{event.liveScore.away}</Text>
          )}
        </View>
      </View>

      {moneyline && !compact && (
        <View style={styles.oddsRow}>
          <OddsButton
            eventId={event.id}
            market="moneyline"
            selectionKey="home"
            label="1"
            odds={moneyline.home}
          />
          {moneyline.draw != null && (
            <OddsButton
              eventId={event.id}
              market="moneyline"
              selectionKey="draw"
              label="X"
              odds={moneyline.draw}
            />
          )}
          <OddsButton
            eventId={event.id}
            market="moneyline"
            selectionKey="away"
            label="2"
            odds={moneyline.away}
          />
        </View>
      )}
    </TouchableOpacity>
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
  cardCompact: {
    padding: 10,
    marginBottom: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  emoji: {
    fontSize: 14,
    marginRight: 6,
  },
  league: {
    fontSize: 11,
    color: colors.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  liveBadge: {
    backgroundColor: 'rgba(244, 67, 54, 0.15)',
  },
  upcomingBadge: {
    backgroundColor: colors.surfaceAlt,
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.live,
    marginRight: 4,
  },
  statusText: {
    fontSize: 10,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  teams: {
    marginBottom: 12,
  },
  teamRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  teamName: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '600',
  },
  score: {
    fontSize: 18,
    color: colors.text,
    fontWeight: 'bold',
  },
  oddsRow: {
    flexDirection: 'row',
    marginHorizontal: -3,
  },
});
