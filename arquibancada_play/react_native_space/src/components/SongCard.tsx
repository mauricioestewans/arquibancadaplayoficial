import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, theme } from '../constants/colors';
import type { Song } from '../types';
import { useFavorites } from '../contexts/FavoritesContext';

interface SongCardProps {
  song: Song;
  onPress: () => void;
  onPlayPress?: () => void;
  showArtist?: boolean;
  horizontal?: boolean;
}

const SongCard = ({ song, onPress, onPlayPress, showArtist = true, horizontal = false }: SongCardProps) => {
  const { isFavorite, toggleFavorite } = useFavorites();
  const favorite = isFavorite(song?.id ?? '');

  const handleFavorite = async () => {
    try {
      await toggleFavorite(song?.id ?? '');
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  if (horizontal) {
    return (
      <TouchableOpacity style={styles.horizontalCard} onPress={onPress} activeOpacity={0.8}>
        <Image source={{ uri: song?.cover_url }} style={styles.horizontalImage} />
        <View style={styles.horizontalInfo}>
          <Text style={styles.horizontalTitle} numberOfLines={1}>
            {song?.title}
          </Text>
          {showArtist && (
            <Text style={styles.horizontalArtist} numberOfLines={1}>
              {song?.artist}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      <View style={styles.imageContainer}>
        <Image source={{ uri: song?.cover_url }} style={styles.image} />
        {onPlayPress && (
          <TouchableOpacity style={styles.playButton} onPress={onPlayPress}>
            <Ionicons name="play" size={24} color={colors.text.primary} />
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.title} numberOfLines={2}>
        {song?.title}
      </Text>
      {showArtist && (
        <Text style={styles.artist} numberOfLines={1}>
          {song?.artist}
        </Text>
      )}
      <TouchableOpacity style={styles.favoriteButton} onPress={handleFavorite}>
        <Ionicons name={favorite ? 'heart' : 'heart-outline'} size={20} color={favorite ? colors.accent.secondary : colors.text.muted} />
      </TouchableOpacity>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 150,
    marginRight: theme.spacing.md,
    position: 'relative',
  },
  imageContainer: {
    position: 'relative',
    marginBottom: theme.spacing.sm,
  },
  image: {
    width: 150,
    height: 150,
    borderRadius: theme.borderRadius.md,
    backgroundColor: colors.background.card,
  },
  playButton: {
    position: 'absolute',
    bottom: 8,
    right: 8,
    backgroundColor: colors.accent.primary,
    width: 40,
    height: 40,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
    ...theme.shadows.glow,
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
  favoriteButton: {
    position: 'absolute',
    top: 8,
    right: 8,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    width: 32,
    height: 32,
    borderRadius: theme.borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  horizontalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.sm,
    backgroundColor: colors.background.card,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  horizontalImage: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: colors.background.secondary,
  },
  horizontalInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  horizontalTitle: {
    ...theme.typography.body,
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  horizontalArtist: {
    ...theme.typography.caption,
    fontSize: 12,
  },
});

export default SongCard;
