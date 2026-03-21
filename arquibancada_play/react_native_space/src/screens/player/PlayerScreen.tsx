import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { LinearGradient } from 'expo-linear-gradient';
import YoutubePlayer from 'react-native-youtube-iframe';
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

const { width } = Dimensions.get('window');

// Extrai o ID do YouTube de qualquer formato de URL
const getYoutubeId = (url?: string | null): string | null => {
  if (!url) return null;
  const match = url.match(/(?:v=|youtu\.be\/|music\.youtube\.com\/watch\?v=)([^&?/]+)/);
  return match ? match[1] : null;
};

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
  } = usePlayer();
  const { isFavorite, toggleFavorite } = useFavorites();
  const [ytPlaying, setYtPlaying] = useState(true);

  const favorite = isFavorite(currentSong?.id ?? '');
  const youtubeId = getYoutubeId(currentSong?.youtube_url);

  const formatTime = (millis: number) => {
    const totalSeconds = Math.floor(millis / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handlePlayPause = async () => {
    if (youtubeId) {
      // Controla o player do YouTube
      setYtPlaying((prev) => !prev);
    } else {
      // Controla o expo-av
      if (isPlaying) {
        await pauseSound();
      } else {
        await resumeSound();
      }
    }
  };

  const handleFavorite = async () => {
    try {
      await toggleFavorite(currentSong?.id ?? '');
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const onYoutubeStateChange = useCallback((state: string) => {
    if (state === 'ended') {
      setYtPlaying(false);
    }
  }, []);

  if (!currentSong) return null;

  return (
    <LinearGradient colors={['#000000', '#1A0000']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>

        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.headerButton}>
            <Ionicons name="chevron-down" size={28} color={colors.text.primary} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Tocando Agora</Text>
          <TouchableOpacity style={styles.headerButton}>
            <Ionicons name="ellipsis-horizontal" size={24} color={colors.text.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>

          {/* ===== PLAYER YOUTUBE ===== */}
          {youtubeId ? (
            <View style={styles.youtubeContainer}>
              <YoutubePlayer
                height={220}
                width={width - 48}
                play={ytPlaying}
                videoId={youtubeId}
                onChangeState={onYoutubeStateChange}
                webViewStyle={{ borderRadius: 16, overflow: 'hidden' }}
              />
            </View>
          ) : (
            /* ===== PLAYER NORMAL (capa do álbum) ===== */
            <View style={styles.imageContainer}>
              <Image
                source={{ uri: currentSong?.cover_url }}
                style={styles.image}
              />
            </View>
          )}

          {/* Info da música */}
          <View style={styles.info}>
            <Text style={styles.title} numberOfLines={2}>
              {currentSong?.title}
            </Text>
            <Text style={styles.artist} numberOfLines={1}>
              {currentSong?.artist}
            </Text>
          </View>

          {/* Barra de progresso (só para expo-av, não para YouTube) */}
          {!youtubeId && (
            <View style={styles.progressContainer}>
              <Slider
                style={styles.slider}
                minimumValue={0}
                maximumValue={duration}
                value={position}
                onSlidingComplete={seekTo}
                minimumTrackTintColor={colors.accent.primary}
                maximumTrackTintColor={colors.text.muted}
                thumbTintColor={colors.accent.primary}
              />
              <View style={styles.timeContainer}>
                <Text style={styles.timeText}>{formatTime(position)}</Text>
                <Text style={styles.timeText}>{formatTime(duration)}</Text>
              </View>
            </View>
          )}

          {/* Controles principais */}
          <View style={styles.controls}>
            <TouchableOpacity onPress={toggleShuffle}>
              <Ionicons
                name="shuffle"
                size={24}
                color={shuffle ? colors.accent.secondary : colors.text.muted}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={previousSong}>
              <Ionicons name="play-skip-back" size={32} color={colors.text.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={handlePlayPause} style={styles.playButton}>
              <Ionicons
                name={youtubeId ? (ytPlaying ? 'pause' : 'play') : (isPlaying ? 'pause' : 'play')}
                size={40}
                color={colors.text.primary}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={nextSong}>
              <Ionicons name="play-skip-forward" size={32} color={colors.text.primary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleRepeat}>
              <MaterialCommunityIcons
                name={repeat === 'one' ? 'repeat-once' : 'repeat'}
                size={24}
                color={repeat !== 'off' ? colors.accent.secondary : colors.text.muted}
              />
            </TouchableOpacity>
          </View>

          {/* Controles secundários */}
          <View style={styles.secondaryControls}>
            <TouchableOpacity onPress={handleFavorite}>
              <Ionicons
                name={favorite ? 'heart' : 'heart-outline'}
                size={28}
                color={favorite ? colors.accent.secondary : colors.text.muted}
              />
            </TouchableOpacity>
            <TouchableOpacity>
              <Ionicons name="add-circle-outline" size={28} color={colors.text.muted} />
            </TouchableOpacity>
            <TouchableOpacity>
              <Ionicons name="share-outline" size={28} color={colors.text.muted} />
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
  },
  headerTitle: {
    ...theme.typography.body,
    color: colors.text.secondary,
    fontSize: 13,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  headerButton: { padding: theme.spacing.sm },
  content: {
    flex: 1,
    paddingHorizontal: theme.spacing.xl,
    justifyContent: 'center',
  },
  youtubeContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
    borderRadius: 16,
    overflow: 'hidden',
  },
  imageContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xxl,
  },
  image: {
    width: 300,
    height: 300,
    borderRadius: theme.borderRadius.lg,
    backgroundColor: colors.background.card,
    ...theme.shadows.glow,
  },
  info: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  title: {
    ...theme.typography.h2,
    fontSize: 24,
    textAlign: 'center',
    marginBottom: theme.spacing.sm,
  },
  artist: {
    ...theme.typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
  },
  progressContainer: { marginBottom: theme.spacing.xl },
  slider: { width: '100%', height: 40 },
  timeContainer: { flexDirection: 'row', justifyContent: 'space-between' },
  timeText: { ...theme.typography.caption, fontSize: 12 },
  controls: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  playButton: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
    ...theme.shadows.glow,
  },
  secondaryControls: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
});

export default PlayerScreen;