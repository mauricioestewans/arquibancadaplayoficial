import React from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import { useNavigation, CommonActions } from '@react-navigation/native';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors, theme } from '../constants/colors';
import { usePlayer } from '../contexts/PlayerContext';
import type { MainTabParamList } from '../types';

type Nav = BottomTabNavigationProp<MainTabParamList>;

const MiniPlayer = () => {
  const navigation = useNavigation<Nav>();
  const { currentSong, isPlaying, pauseSound, resumeSound, nextSong } =
    usePlayer();

  if (!currentSong) {
    return null;
  }

  const handlePress = () => {
    navigation.dispatch(
      CommonActions.navigate({
        name: 'Home',
        params: {
          screen: 'Player',
          params: { song: currentSong },
        },
      }),
    );
  };

  const handlePlayPause = () => {
    void (isPlaying ? pauseSound() : resumeSound());
  };

  const handleNext = () => {
    void nextSong();
  };

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.9}
    >
      <Image source={{ uri: currentSong.cover_url }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {currentSong.title}
        </Text>
        <Text style={styles.artist} numberOfLines={1}>
          {currentSong.artist}
        </Text>
      </View>
      <TouchableOpacity style={styles.button} onPress={handlePlayPause}>
        <Ionicons
          name={isPlaying ? 'pause' : 'play'}
          size={28}
          color={colors.text.primary}
        />
      </TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={handleNext}>
        <Ionicons
          name="play-skip-forward"
          size={24}
          color={colors.text.primary}
        />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 85 : 60,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: colors.background.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    ...theme.shadows.large,
  },
  image: {
    width: 50,
    height: 50,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: colors.background.secondary,
  },
  info: {
    flex: 1,
    marginLeft: theme.spacing.md,
    marginRight: theme.spacing.sm,
  },
  title: {
    ...theme.typography.body,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  artist: {
    ...theme.typography.caption,
    fontSize: 12,
  },
  button: {
    padding: theme.spacing.xs,
  },
});

export default MiniPlayer;
