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
  const { currentSong, isPlaying, pauseSound, resumeSound, nextSong, position, duration } =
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

  const progress = duration > 0 ? position / duration : 0;

  return (
    <TouchableOpacity
      style={styles.container}
      onPress={handlePress}
      activeOpacity={0.95}
    >
      <View style={styles.row}>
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
            size={26}
            color={colors.text.primary}
          />
        </TouchableOpacity>
        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Ionicons
            name="play-skip-forward"
            size={22}
            color={colors.text.primary}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${Math.min(progress * 100, 100)}%` }]} />
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 85 : 60,
    left: 8,
    right: 8,
    backgroundColor: '#282828',
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
    ...theme.shadows.large,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.sm,
    paddingVertical: theme.spacing.sm,
    height: 64,
  },
  image: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: colors.background.secondary,
  },
  info: {
    flex: 1,
    marginLeft: theme.spacing.sm,
    marginRight: theme.spacing.sm,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.primary,
    marginBottom: 2,
  },
  artist: {
    fontSize: 12,
    color: colors.text.secondary,
  },
  button: {
    padding: theme.spacing.xs,
    marginLeft: 4,
  },
  progressTrack: {
    height: 2,
    backgroundColor: 'rgba(255,255,255,0.15)',
  },
  progressFill: {
    height: 2,
    backgroundColor: colors.text.primary,
  },
});

export default MiniPlayer;
