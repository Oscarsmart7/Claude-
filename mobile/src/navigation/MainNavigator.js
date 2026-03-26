import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text, StyleSheet } from 'react-native';
import { colors } from '../theme/colors';
import HomeScreen from '../screens/home/HomeScreen';
import SportsScreen from '../screens/sports/SportsScreen';
import BetSlipScreen from '../screens/betslip/BetSlipScreen';
import MyBetsScreen from '../screens/mybets/MyBetsScreen';
import WalletScreen from '../screens/wallet/WalletScreen';
import { useBetSlip } from '../context/BetSlipContext';

const Tab = createBottomTabNavigator();

function TabIcon({ emoji, label, focused, badge }) {
  return (
    <View style={styles.tabItem}>
      <View>
        <Text style={[styles.emoji, focused && styles.emojiFocused]}>{emoji}</Text>
        {badge > 0 && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badge}</Text>
          </View>
        )}
      </View>
      <Text style={[styles.label, focused && styles.labelFocused]}>{label}</Text>
    </View>
  );
}

export default function MainNavigator() {
  const { count } = useBetSlip();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="🏠" label="Home" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Sports"
        component={SportsScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="⚽" label="Sports" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="BetSlip"
        component={BetSlipScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="🎯" label="Slip" focused={focused} badge={count} />,
        }}
      />
      <Tab.Screen
        name="MyBets"
        component={MyBetsScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="📋" label="My Bets" focused={focused} />,
        }}
      />
      <Tab.Screen
        name="Wallet"
        component={WalletScreen}
        options={{
          tabBarIcon: ({ focused }) => <TabIcon emoji="💰" label="Wallet" focused={focused} />,
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    height: 70,
    paddingBottom: 8,
    paddingTop: 8,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emoji: {
    fontSize: 22,
    opacity: 0.5,
  },
  emojiFocused: {
    opacity: 1,
  },
  label: {
    fontSize: 10,
    color: colors.textMuted,
    marginTop: 2,
  },
  labelFocused: {
    color: colors.primary,
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -8,
    backgroundColor: colors.danger,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    color: colors.text,
    fontSize: 10,
    fontWeight: 'bold',
  },
});
