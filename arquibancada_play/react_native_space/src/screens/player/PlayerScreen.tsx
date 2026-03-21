import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, theme } from '../../constants/colors';
import type { HomeStackParamList } from '../../types';
import { usePlayer } from '../../contexts/PlayerContext';
import { useFavorites } from '../../contexts/FavoritesContext';

type PlayerScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'Player'>;
type PlayerScreenRouteProp = RouteProp<HomeStackParamList, 'Player'>;

interface Props {
  navigation: PlayerScreenNavigationProp;
  route: PlayerScreenRouteProp;
}

const { width, height } = Dimensions.get('window');
const COVER_SIZE = width - 64;

const PlayerScreen = ({ navigation }: Props) => {
  const {
    currentSong,
    isPlaying,
    position,
    duration,
    pauseSound,
    resumeSound,
    seekTo,
    nextSong,
    previousSong,
    shuffle,
    repeat,
    toggleShuffle,
    toggleRepeat,
    queue,
    currentIndex,
  } = usePlayer();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [isSeeking, setIsSeeking] = useState(false);
  const [seekValue, setSeekValue] = useState(0);

  const favorite = isFavorite(currentSong?.id ?? '');

  const formatTime = (millis: number) => {
    if (!millis || millis < 0) return '0:00';
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = async () => {
    if (isPlaying) {
      await pauseSound();
    } else {
      await resumeSound();
    }
  };

  const handleFavorite = async () => {
    try {
      await toggleFavorite(currentSong?.id ?? '');
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleSlidingStart = () => {
    setIsSeeking(true);
    setSeekValue(position);
  };

  const handleSlidingChange = (value: number) => {
    setSeekValue(value);
  };

  const handleSlidingComplete = async (value: number) => {
    setIsSeeking(false);
    await seekTo(value);
  };

  const progressValue = isSeeking ? seekValue : position;
  const progressPercent = duration > 0 ? position / duration : 0;

  if (!currentSong) return null;

  return (
    <LinearGradient colors={['#1a1a2e', '#16213e', '#0f3460', '#0A0A0A']} style={styles.container}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.safeArea}>

        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
            <Ionicons name="chevron-down" size={28} color={colors.text.primary} />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerLabel}>TOCANDO AGORA</Text>
            {currentSong.team?.name ? (
              <Text style={styles.headerSub} numberOfLines={1}>{currentSong.team.name}</Text>
            ) : null}
          </View>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="ellipsis-horizontal" size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>

          <View style={styles.coverContainer}>
            <Image
              source={{ uri: currentSong?.cover_url }}
              style={[styles.cover, isPlaying && styles.coverActive]}
            />
          </View>

          <View style={styles.infoRow}>
            <View style={styles.infoText}>
              <Text style={styles.title} numberOfLines={1}>
                {currentSong?.title}
              </Text>
              <Text style={styles.artist} numberOfLines={1}>
                {currentSong?.artist}
              </Text>
            </View>
            <TouchableOpacity onPress={handleFavorite} style={styles.favoriteBtn}>
              <Ionicons
                name={favorite ? 'heart' : 'heart-outline'}
                size={28}
                color={favorite ? colors.accent.primary : colors.text.muted}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.progressContainer}>
            <Slider
              style={styles.slider}
              minimumValue={0}
              maximumValue={duration > 0 ? duration : 1}
              value={progressValue}
              onSlidingStart={handleSlidingStart}
              onValueChange={handleSlidingChange}
              onSlidingComplete={handleSlidingComplete}
              minimumTrackTintColor={colors.text.primary}
              maximumTrackTintColor={'rgba(255,255,255,0.2)'}
              thumbTintColor={colors.text.primary}
            />
            <View style={styles.timeRow}>
              <Text style={styles.timeText}>{formatTime(progressValue)}</Text>
              <Text style={styles.timeText}>{formatTime(duration)}</Text>
            </View>
          </View>

          <View style={styles.controls}>
            <TouchableOpacity onPress={toggleShuffle} style={styles.sideBtn}>
              <Ionicons
                name="shuffle"
                size={24}
                color={shuffle ? colors.accent.secondary : colors.text.muted}
              />
              {shuffle && <View style={styles.activeDot} />}
            </TouchableOpacity>

            <TouchableOpacity onPress={previousSong} style={styles.skipBtn}>
              <Ionicons name="play-skip-back" size={32} color={colors.text.primary} />
            </TouchableOpacity>

            <TouchableOpacity onPress={handlePlayPause} style={styles.playBtn}>
              <Ionicons
                name={isPlaying ? 'pause' : 'play'}
                size={36}
                color="#000"
              />
            </TouchableOpacity>

            <TouchableOpacity onPress={nextSong} style={styles.skipBtn}>
              <Ionicons name="play-skip-forward" size={32} color={colors.text.primary} />
            </TouchableOpacity>

            <TouchableOpacity onPress={toggleRepeat} style={styles.sideBtn}>
              <MaterialCommunityIcons
                name={repeat === 'one' ? 'repeat-once' : 'repeat'}
                size={24}
                color={repeat !== 'off' ? colors.accent.secondary : colors.text.muted}
              />
              {repeat !== 'off' && <View style={styles.activeDot} />}
            </TouchableOpacity>
          </View>

          <View style={styles.bottomBar}>
            <TouchableOpacity style={styles.bottomBtn}>
              <Ionicons name="add-circle-outline" size={24} color={colors.text.muted} />
            </TouchableOpacity>
            <View style={styles.queueInfo}>
              {queue.length > 1 && (
                <Text style={styles.queueText}>
                  {currentIndex + 1} / {queue.length}
                </Text>
              )}
            </View>
            <TouchableOpacity style={styles.bottomBtn}>
              <Ionicons name="share-outline" size={24} color={colors.text.muted} />
            </TouchableOpacity>
          </View>

        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.sm,
    paddingBottom: theme.spacing.sm,
  },
  headerButton: { padding: theme.spacing.sm, width: 44 },
  headerCenter: { flex: 1, alignItems: 'center' },
  headerLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.text.secondary,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  headerSub: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text.primary,
    marginTop: 2,
  },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    justifyContent: 'space-between',
    paddingBottom: theme.spacing.lg,
  },
  coverContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: theme.spacing.lg,
  },
  cover: {
    width: COVER_SIZE,
    height: COVER_SIZE,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: colors.background.card,
  },
  coverActive: {
    shadowColor: colors.accent.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: theme.spacing.md,
  },
  infoText: { flex: 1, marginRight: theme.spacing.md },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: colors.text.primary,
    marginBottom: 4,
  },
  artist: {
    fontSize: 15,
    color: colors.text.secondary,
  },
  favoriteBtn: { padding: 4 },
  progressContainer: { marginBottom: theme.spacing.md },
  slider: { width: '100%', height: 40 },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -8,
  },
  timeText: {
    fontSize: 12,
    color: colors.text.muted,
  },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.lg,
  },
  sideBtn: { width: 44, alignItems: 'center' },
  skipBtn: { padding: theme.spacing.sm },
  playBtn: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.text.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.accent.secondary,
    marginTop: 3,
  },
  bottomBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  bottomBtn: { padding: theme.spacing.sm },
  queueInfo: { flex: 1, alignItems: 'center' },
  queueText: {
    fontSize: 12,
    color: colors.text.muted,
  },
});

export default PlayerScreen;