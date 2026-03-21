import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, View, Platform } from 'react-native';
import { colors } from '../constants/colors';
import type { MainTabParamList } from '../types';
import HomeStack from './HomeStack';
import SearchScreen from '../screens/search/SearchScreen';
import LibraryStack from './LibraryStack';
import ProfileStack from './ProfileStack';
import MiniPlayer from '../components/MiniPlayer';

const Tab = createBottomTabNavigator<MainTabParamList>();

const MainNavigator = () => {
  return (
    <>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: styles.tabBar,
          tabBarActiveTintColor: colors.accent.secondary,
          tabBarInactiveTintColor: colors.text.muted,
          tabBarLabelStyle: styles.tabBarLabel,
          tabBarHideOnKeyboard: true,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={{
            tabBarIcon: ({ color, size, focused }) => (
              <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
                <Ionicons name="home" size={size} color={color} />
              </View>
            ),
            tabBarLabel: 'Início',
          }}
        />
        <Tab.Screen
          name="Search"
          component={SearchScreen}
          options={{
            tabBarIcon: ({ color, size, focused }) => (
              <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
                <Ionicons name="search" size={size} color={color} />
              </View>
            ),
            tabBarLabel: 'Buscar',
          }}
        />
        <Tab.Screen
          name="Library"
          component={LibraryStack}
          options={{
            tabBarIcon: ({ color, size, focused }) => (
              <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
                <MaterialCommunityIcons name="music-box-multiple" size={size} color={color} />
              </View>
            ),
            tabBarLabel: 'Biblioteca',
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileStack}
          options={{
            tabBarIcon: ({ color, size, focused }) => (
              <View style={[styles.iconContainer, focused && styles.activeIconContainer]}>
                <Ionicons name="person" size={size} color={color} />
              </View>
            ),
            tabBarLabel: 'Perfil',
          }}
        />
      </Tab.Navigator>
      <MiniPlayer />
    </>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: colors.background.secondary,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    height: Platform.OS === 'ios' ? 85 : 60,
    paddingTop: 8,
    paddingBottom: Platform.OS === 'ios' ? 20 : 8,
  },
  tabBarLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 4,
  },
  activeIconContainer: {
    borderTopWidth: 2,
    borderTopColor: colors.accent.primary,
    paddingTop: 2,
  },
});

export default MainNavigator;
