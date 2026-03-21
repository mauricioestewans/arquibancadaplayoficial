import React from 'react';
import { StatusBar } from 'react-native';
import 'react-native-gesture-handler';
import { AuthProvider } from './src/contexts/AuthContext';
import { PlayerProvider } from './src/contexts/PlayerContext';
import { FavoritesProvider } from './src/contexts/FavoritesContext';
import RootNavigator from './src/navigation/RootNavigator';

export default function App() {
  return (
    <AuthProvider>
      <PlayerProvider>
        <FavoritesProvider>
          <StatusBar barStyle="light-content" backgroundColor="#0A0A0A" />
          <RootNavigator />
        </FavoritesProvider>
      </PlayerProvider>
    </AuthProvider>
  );
}
