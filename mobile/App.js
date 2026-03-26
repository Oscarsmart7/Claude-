import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { AuthProvider } from './src/context/AuthContext';
import { BetSlipProvider } from './src/context/BetSlipContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <BetSlipProvider>
        <StatusBar style="light" />
        <AppNavigator />
      </BetSlipProvider>
    </AuthProvider>
  );
}
