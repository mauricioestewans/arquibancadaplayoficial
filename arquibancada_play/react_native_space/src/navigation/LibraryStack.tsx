import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import type { LibraryStackParamList } from '../types';
import LibraryScreen from '../screens/library/LibraryScreen';
import PlaylistDetailScreen from '../screens/library/PlaylistDetailScreen';
import CreatePlaylistScreen from '../screens/library/CreatePlaylistScreen';
import EditPlaylistScreen from '../screens/library/EditPlaylistScreen';

const Stack = createStackNavigator<LibraryStackParamList>();

const LibraryStack = () => {
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: 'transparent' },
      }}
    >
      <Stack.Screen name="LibraryScreen" component={LibraryScreen} />
      <Stack.Screen name="PlaylistDetail" component={PlaylistDetailScreen} />
      <Stack.Screen name="CreatePlaylist" component={CreatePlaylistScreen} />
      <Stack.Screen name="EditPlaylist" component={EditPlaylistScreen} />
    </Stack.Navigator>
  );
};

export default LibraryStack;
