import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity, FlatList } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect, useNavigation, CommonActions } from '@react-navigation/native';
import { colors, theme } from '../../constants/colors';
import type { LibraryStackParamList, Favorite, Playlist, PlayHistory } from '../../types';
import { favoritesAPI, playlistsAPI, historyAPI } from '../../services/api';
import { usePlayer } from '../../contexts/PlayerContext';
import LoadingState from '../../components/LoadingState';
import EmptyState from '../../components/EmptyState';
import SongListItem from '../../components/SongListItem';
import Button from '../../components/Button';

type LibraryScreenNavigationProp = StackNavigationProp<LibraryStackParamList, 'LibraryScreen'>;

interface Props {
  navigation: LibraryScreenNavigationProp;
}

const LibraryScreen = ({ navigation }: Props) => {
  const nav = useNavigation();
  const { playSound } = usePlayer();
  const [activeTab, setActiveTab] = useState<'favorites' | 'playlists' | 'history'>('favorites');
  const [favorites, setFavorites] = useState<Favorite[]>([]);
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [history, setHistory] = useState<PlayHistory[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [activeTab])
  );

  const loadData = async () => {
    try {
      setIsLoading(true);
      if (activeTab === 'favorites') {
        const data = await favoritesAPI.getAll();
        setFavorites(data ?? []);
      } else if (activeTab === 'playlists') {
        const data = await playlistsAPI.getAll();
        setPlaylists(data ?? []);
      } else {
        const data = await historyAPI.getAll({ limit: 50 });
        setHistory(data ?? []);
      }
    } catch (error) {
      console.error('Error loading library data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSongPress = (songId: string, allSongs: any[]) => {
    const song = allSongs.find((s) => s?.song?.id === songId || s?.id === songId);
    if (song) {
      const actualSong = song?.song ?? song;
      playSound(actualSong, allSongs.map((s) => s?.song ?? s));
      nav.dispatch(CommonActions.navigate({ name: 'Home', params: { screen: 'Player', params: { song: actualSong } } }));
    }
  };

  const renderFavorites = () => (
    <FlatList
      data={favorites}
      renderItem={({ item }) => <SongListItem song={item?.song} onPress={() => handleSongPress(item?.song?.id ?? '', favorites)} showDuration />}
      keyExtractor={(item) => item?.id ?? ''}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={<EmptyState icon="heart-outline" title="Sem favoritas" message="Adicione músicas aos favoritos" />}
    />
  );

  const renderPlaylists = () => (
    <>
      <View style={styles.playlistHeader}>
        <Button title="Criar Nova Playlist" onPress={() => navigation.navigate('CreatePlaylist')} variant="gradient" />
      </View>
      <FlatList
        data={playlists}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.playlistItem} onPress={() => navigation.navigate('PlaylistDetail', { playlistId: item?.id ?? '' })}>
            <View style={styles.playlistCover}>
              <Text style={styles.playlistCoverText}>{item?.name?.charAt(0)?.toUpperCase()}</Text>
            </View>
            <View style={styles.playlistInfo}>
              <Text style={styles.playlistName}>{item?.name}</Text>
              <Text style={styles.playlistCount}>{item?.songs?.length ?? 0} músicas</Text>
            </View>
          </TouchableOpacity>
        )}
        keyExtractor={(item) => item?.id ?? ''}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState icon="musical-notes" title="Sem playlists" message="Crie sua primeira playlist" />}
      />
    </>
  );

  const renderHistory = () => (
    <FlatList
      data={history}
      renderItem={({ item }) => <SongListItem song={item?.song} onPress={() => handleSongPress(item?.song?.id ?? '', history)} showDuration />}
      keyExtractor={(item) => item?.id ?? ''}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={<EmptyState icon="time-outline" title="Sem histórico" message="Ouvir músicas para ver seu histórico" />}
    />
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Biblioteca</Text>
      </View>

      <View style={styles.tabs}>
        <TouchableOpacity style={[styles.tab, activeTab === 'favorites' && styles.activeTab]} onPress={() => setActiveTab('favorites')}>
          <Text style={[styles.tabText, activeTab === 'favorites' && styles.activeTabText]}>Favoritas</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'playlists' && styles.activeTab]} onPress={() => setActiveTab('playlists')}>
          <Text style={[styles.tabText, activeTab === 'playlists' && styles.activeTabText]}>Playlists</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.tab, activeTab === 'history' && styles.activeTab]} onPress={() => setActiveTab('history')}>
          <Text style={[styles.tabText, activeTab === 'history' && styles.activeTabText]}>Histórico</Text>
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <LoadingState />
      ) : activeTab === 'favorites' ? (
        renderFavorites()
      ) : activeTab === 'playlists' ? (
        renderPlaylists()
      ) : (
        renderHistory()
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
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...theme.typography.h2,
  },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  tab: {
    flex: 1,
    paddingVertical: theme.spacing.md,
    alignItems: 'center',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: colors.accent.primary,
  },
  tabText: {
    ...theme.typography.body,
    fontSize: 14,
    fontWeight: '600',
    color: colors.text.muted,
  },
  activeTabText: {
    color: colors.accent.secondary,
  },
  listContent: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
    paddingBottom: 150,
  },
  playlistHeader: {
    padding: theme.spacing.md,
  },
  playlistItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    padding: theme.spacing.md,
    borderRadius: theme.borderRadius.md,
    marginBottom: theme.spacing.sm,
  },
  playlistCover: {
    width: 60,
    height: 60,
    borderRadius: theme.borderRadius.sm,
    backgroundColor: colors.accent.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playlistCoverText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.text.primary,
  },
  playlistInfo: {
    flex: 1,
    marginLeft: theme.spacing.md,
  },
  playlistName: {
    ...theme.typography.body,
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  playlistCount: {
    ...theme.typography.caption,
    fontSize: 12,
  },
});

export default LibraryScreen;
