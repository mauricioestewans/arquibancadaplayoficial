import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, theme } from '../constants/colors';
import type { Song } from '../types';
import { useFavorites } from '../contexts/FavoritesContext';

interface SongListItemProps {
  song: Song;
  onPress: () => void;
  showRank?: boolean;
  rank?: number;
  showDuration?: boolean;
  showPlaysCount?: boolean;
}

const SongListItem = ({ song, onPress, showRank = false, rank, showDuration = true, showPlaysCount = false }: SongListItemProps) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(song?.id ?? '');

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFavorite = async () => {
    try {
      await toggleFavorite(song?.id ?? '');
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress} activeOpacity={0.8}>
      {showRank && rank !== undefined && (
        <View style={styles.rankContainer}>
          <Text style={styles.rankText}>{rank}</Text>
        </View>
      )}
      <Image source={{ uri: song?.cover_url }} style={styles.image} />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {song?.title}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {song?.artist}
        </Text>
        {showPlaysCount && (
          <Text style={styles.plays}>
            {song?.plays_count ?? 0} reproduções
          </Text>
        )}
      </View>
      {showDuration && (
        <Text style={styles.duration}>{formatDuration(song?.duration ?? 0)}</Text>
      )}
      <TouchableOpacity style={styles.playButton} onPress={onPress}>
        <Ionicons name="play" size={24} color={colors.accent.primary} />
      </TouchableOpacity>
      <TouchableOpacity style={styles.favoriteButton} onPress={handleFavorite}>
        <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={22} color={favorite ? colors.accent.secondary : colors.text.muted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    backgroundColor: colors.background.card,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  rankContainer: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: theme.spacing.sm,
  },
  rankText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.accent.secondary,
  },
  image: {
    width: 60,
    height: 60,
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
  subtitle: {
    ...theme.typography.caption,
    fontSize: 12,
  },
  plays: {
    ...theme.typography.small,
    marginTop: 2,
  },
  duration: {
    ...theme.typography.caption,
    fontSize: 12,
    marginRight: theme.spacing.sm,
  },
  playButton: {
    padding: theme.spacing.xs,
    marginRight: theme.spacing.xs,
  },
  favoriteButton: {
    padding: theme.spacing.xs,
  },
});

export default SongListItem;
