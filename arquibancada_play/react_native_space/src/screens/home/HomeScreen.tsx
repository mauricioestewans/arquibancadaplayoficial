import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, RefreshControl, TouchableOpacity } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useFocusEffect } from '@react-navigation/native';
import { colors, theme } from '../../constants/colors';
import type { HomeStackParamList, Song, HomeData } from '../../types';
import { homeAPI, songsAPI } from '../../services/api';
import { usePlayer } from '../../contexts/PlayerContext';
import LoadingState from '../../components/LoadingState';
import EmptyState from '../../components/EmptyState';
import BannerCarousel from '../../components/BannerCarousel';
import SongCard from '../../components/SongCard';
import SongListItem from '../../components/SongListItem';

type HomeScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'HomeScreen'>;

interface Props {
  navigation: HomeScreenNavigationProp;
}

const HomeScreen = ({ navigation }: Props) => {
  const { playSound } = usePlayer();
  const [homeData, setHomeData] = useState<HomeData | null>(null);
  const [topSongs, setTopSongs] = useState<Song[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    try {
      const [home, top] = await Promise.all([homeAPI.getData(), songsAPI.getTop(5)]);
      setHomeData(home);
      setTopSongs(top ?? []);
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    loadData();
  };

  const handleSongPress = (song: Song, queue?: Song[]) => {
    playSound(song, queue ?? [song]);
    navigation.navigate('Player', { song });
  };

  if (isLoading) {
    return <LoadingState />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>ARQUIBANCADA PLAY</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={isRefreshing} onRefresh={handleRefresh} tintColor={colors.accent.primary} />}
      >
        {homeData?.banners && homeData.banners.length > 0 && <BannerCarousel banners={homeData.banners} />}

        {homeData?.featuredSongs && homeData.featuredSongs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Destaques da Semana</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.horizontalScroll}>
              {homeData.featuredSongs?.map?.((song) => (
                <SongCard key={song?.id} song={song} onPress={() => handleSongPress(song, homeData.featuredSongs)} onPlayPress={() => handleSongPress(song, homeData.featuredSongs)} />
              ))}
            </ScrollView>
          </View>
        )}

        {topSongs && topSongs.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Top Músicas</Text>
            {topSongs?.map?.((song, index) => (
              <SongListItem key={song?.id} song={song} onPress={() => handleSongPress(song, topSongs)} showRank rank={index + 1} showPlaysCount />
            ))}
          </View>
        )}
      </ScrollView>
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
  logo: {
    fontSize: 18,
    fontWeight: 'bold',
    color: colors.accent.primary,
    letterSpacing: 1,
  },
  scrollContent: {
    paddingBottom: 150,
  },
  section: {
    marginTop: theme.spacing.lg,
    paddingHorizontal: theme.spacing.md,
  },
  sectionTitle: {
    ...theme.typography.h3,
    fontSize: 22,
    marginBottom: theme.spacing.md,
  },
  horizontalScroll: {
    paddingRight: theme.spacing.md,
  },
});

export default HomeScreen;
