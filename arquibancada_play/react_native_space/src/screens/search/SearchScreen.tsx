import React, { useState } from 'react';
import { View, Text, StyleSheet, SafeAreaView, FlatList, TextInput } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, theme } from '../../constants/colors';
import type { Song } from '../../types';
import { searchAPI } from '../../services/api';
import { usePlayer } from '../../contexts/PlayerContext';
import { useNavigation, CommonActions } from '@react-navigation/native';
import SongListItem from '../../components/SongListItem';
import LoadingState from '../../components/LoadingState';
import EmptyState from '../../components/EmptyState';

const SearchScreen = () => {
  const navigation = useNavigation();
  const { playSound } = usePlayer();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = async (text: string) => {
    setQuery(text);

    if (!text || text.length < 2) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    try {
      setIsLoading(true);
      const data = await searchAPI.search(text);
      setResults(data ?? []);
      setHasSearched(true);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSongPress = (song: Song) => {
    playSound(song, results);
    navigation.dispatch(
      CommonActions.navigate({
        name: 'Home',
        params: {
          screen: 'Player',
          params: { song },
        },
      })
    );
  };

  const renderItem = ({ item }: { item: Song }) => <SongListItem song={item} onPress={() => handleSongPress(item)} showDuration showPlaysCount />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Buscar</Text>
      </View>

      <View style={styles.searchContainer}>
        <Ionicons name="search" size={20} color={colors.text.muted} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Buscar músicas, artistas..."
          placeholderTextColor={colors.text.muted}
          value={query}
          onChangeText={handleSearch}
          autoCapitalize="none"
        />
        {query.length > 0 && (
          <Ionicons name="close-circle" size={20} color={colors.text.muted} onPress={() => handleSearch('')} />
        )}
      </View>

      {isLoading ? (
        <LoadingState />
      ) : hasSearched && results.length === 0 ? (
        <EmptyState icon="search" title="Nenhum resultado" message="Tente buscar por outro termo" />
      ) : !hasSearched ? (
        <EmptyState icon="musical-notes" title="Buscar Músicas" message="Digite para buscar suas músicas favoritas" />
      ) : (
        <FlatList
          data={results}
          renderItem={renderItem}
          keyExtractor={(item) => item?.id ?? ''}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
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
    paddingHorizontal: theme.spacing.md,
    paddingVertical: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  title: {
    ...theme.typography.h2,
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background.card,
    borderRadius: theme.borderRadius.md,
    margin: theme.spacing.md,
    paddingHorizontal: theme.spacing.md,
    height: 50,
    borderWidth: 1,
    borderColor: colors.border,
  },
  searchIcon: {
    marginRight: theme.spacing.sm,
  },
  searchInput: {
    flex: 1,
    color: colors.text.primary,
    fontSize: 16,
  },
  listContent: {
    paddingHorizontal: theme.spacing.md,
    paddingBottom: 150,
  },
});

export default SearchScreen;
