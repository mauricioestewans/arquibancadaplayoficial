import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, theme } from '../../constants/colors';
import type { LibraryStackParamList, Playlist, Song } from '../../types';
import { playlistsAPI } from '../../services/api';
import { usePlayer } from '../../contexts/PlayerContext';
import { useNavigation } from '@react-navigation/native';
import SongListItem from '../../components/SongListItem';
import LoadingState from '../../components/LoadingState';
import EmptyState from '../../components/EmptyState';
import Button from '../../components/Button';

type PlaylistDetailScreenNavigationProp = StackNavigationProp<LibraryStackParamList, 'PlaylistDetail'>;
type PlaylistDetailScreenRouteProp = RouteProp<LibraryStackParamList, 'PlaylistDetail'>;

interface Props {
  navigation: PlaylistDetailScreenNavigationProp;
  route: PlaylistDetailScreenRouteProp;
}

const PlaylistDetailScreen = ({ navigation, route }: Props) => {
  const { playlistId } = route.params;
  const nav = useNavigation<any>();
  const { playSound } = usePlayer();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void loadPlaylist();
  }, [playlistId]);

  const loadPlaylist = async () => {
    try {
      setIsLoading(true);
      const data = await playlistsAPI.getById(playlistId);
      setPlaylist(data);
    } catch (error) {
      console.error('Error loading playlist:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlayAll = () => {
    if (!playlist?.songs?.length) return;
    const songs: Song[] = playlist.songs.map((ps) => ps.song);
    void playSound(songs[0], songs);
    nav.navigate('Home', { screen: 'Player', params: { song: songs[0] } });
  };

  const handleSongPress = (song: Song) => {
    const songs = playlist?.songs?.map((ps) => ps.song) ?? [song];
    void playSound(song, songs);
    nav.navigate('Home', { screen: 'Player', params: { song } });
  };

  const handleDelete = () => {
    Alert.alert('Excluir Playlist', `Tem certeza que deseja excluir "${playlist?.name}"?`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await playlistsAPI.remove(playlistId);
            navigation.goBack();
          } catch (error) {
            Alert.alert('Erro', 'Não foi possível excluir a playlist');
          }
        },
      },
    ]);
  };

  if (isLoading) return <LoadingState />;

  const songs = playlist?.songs?.map((ps) => ps.song) ?? [];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {playlist?.name ?? 'Playlist'}
        </Text>
        <TouchableOpacity
          onPress={() =>
            navigation.navigate('EditPlaylist', { playlistId })
          }
        >
          <Ionicons name="pencil" size={22} color={colors.accent.secondary} />
        </TouchableOpacity>
      </View>

      <View style={styles.playlistInfo}>
        <View style={styles.coverPlaceholder}>
          <Text style={styles.coverText}>{playlist?.name?.charAt(0)?.toUpperCase()}</Text>
        </View>
        <View style={styles.infoText}>
          <Text style={styles.playlistName}>{playlist?.name}</Text>
          {playlist?.description ? (
            <Text style={styles.playlistDesc} numberOfLines={2}>
              {playlist.description}
            </Text>
          ) : null}
          <Text style={styles.songCount}>{songs.length} músicas</Text>
        </View>
      </View>

      <View style={styles.actions}>
        <Button
          title="Tocar Tudo"
          onPress={handlePlayAll}
          variant="gradient"
          style={{ flex: 1 }}
        />
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Ionicons name="trash-outline" size={22} color={colors.error} />
        </TouchableOpacity>
      </View>

      {songs.length === 0 ? (
        <EmptyState
          icon="musical-notes"
          title="Playlist vazia"
          message="Adicione músicas a esta playlist"
        />
      ) : (
        <FlatList
          data={songs}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <SongListItem
              song={item}
              onPress={() => handleSongPress(item)}
              showDuration
            />
          )}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  headerTitle: {
    ...theme.typography.h3,
    fontSize: 18,
    flex: 1,
    textAlign: 'center',
    marginHorizontal: theme.spacing.sm,
  },
  playlistInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: theme.spacing.md,
    gap: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  coverPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: theme.borderRadius.md,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  infoText: {
    flex: 1,
  },
  playlistName: {
    ...theme.typography.h4,
    marginBottom: 4,
  },
  playlistDesc: {
    ...theme.typography.caption,
    marginBottom: 4,
  },
  songCount: {
    ...theme.typography.small,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    gap: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  deleteBtn: {
    width: 48,
    height: 48,
    borderRadius: theme.borderRadius.md,
    backgroundColor: colors.background.card,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.error,
  },
  list: {
    padding: theme.spacing.md,
    paddingBottom: 150,
  },
});

export default PlaylistDetailScreen;
