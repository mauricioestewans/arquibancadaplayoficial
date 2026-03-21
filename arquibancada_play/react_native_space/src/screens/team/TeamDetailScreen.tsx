import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Image,
  FlatList,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, theme } from '../../constants/colors';
import type { HomeStackParamList, Team, Song } from '../../types';
import { teamsAPI } from '../../services/api';
import { usePlayer } from '../../contexts/PlayerContext';
import { useNavigation } from '@react-navigation/native';
import SongListItem from '../../components/SongListItem';
import LoadingState from '../../components/LoadingState';
import EmptyState from '../../components/EmptyState';

type TeamDetailScreenNavigationProp = StackNavigationProp<HomeStackParamList, 'TeamDetail'>;
type TeamDetailScreenRouteProp = RouteProp<HomeStackParamList, 'TeamDetail'>;

interface Props {
  navigation: TeamDetailScreenNavigationProp;
  route: TeamDetailScreenRouteProp;
}

type TabType = 'info' | 'songs';

const TeamDetailScreen = ({ navigation, route }: Props) => {
  const { teamId } = route.params;
  const nav = useNavigation<any>();
  const { playSound } = usePlayer();
  const [team, setTeam] = useState<Team | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [activeTab, setActiveTab] = useState<TabType>('songs');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    void loadData();
  }, [teamId]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      const [teamData, songsData] = await Promise.all([
        teamsAPI.getById(teamId),
        teamsAPI.getSongs(teamId),
      ]);
      setTeam(teamData);
      setSongs(songsData ?? []);
    } catch (error) {
      console.error('Error loading team:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSongPress = (song: Song) => {
    void playSound(song, songs);
    nav.navigate('Player', { song });
  };

  if (isLoading) return <LoadingState />;
  if (!team) return null;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <View style={styles.heroSection}>
          <View style={styles.shieldContainer}>
            {team.shield_url ? (
              <Image source={{ uri: team.shield_url }} style={styles.shield} resizeMode="contain" />
            ) : (
              <View style={styles.shieldPlaceholder}>
                <Ionicons name="shield" size={60} color={colors.accent.secondary} />
              </View>
            )}
          </View>
          <Text style={styles.teamName}>{team.name}</Text>
          <Text style={styles.teamCity}>
            {team.city} / {team.state}
          </Text>
          <Text style={styles.teamYear}>Fundado em {team.foundation_year}</Text>
          <View style={styles.membersRow}>
            <Ionicons name="people" size={16} color={colors.accent.secondary} />
            <Text style={styles.membersText}>
              {(team.members_count ?? 0).toLocaleString('pt-BR')} membros
            </Text>
          </View>
        </View>

        <View style={styles.tabs}>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'songs' && styles.activeTab]}
            onPress={() => setActiveTab('songs')}
          >
            <Text style={[styles.tabText, activeTab === 'songs' && styles.activeTabText]}>
              Músicas
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tab, activeTab === 'info' && styles.activeTab]}
            onPress={() => setActiveTab('info')}
          >
            <Text style={[styles.tabText, activeTab === 'info' && styles.activeTabText]}>
              Sobre
            </Text>
          </TouchableOpacity>
        </View>

        {activeTab === 'songs' ? (
          <View style={styles.songsSection}>
            {songs.length === 0 ? (
              <EmptyState
                icon="musical-notes"
                title="Sem músicas"
                message="Nenhuma música disponível para esta torcida"
              />
            ) : (
              songs.map((song) => (
                <SongListItem
                  key={song.id}
                  song={song}
                  onPress={() => handleSongPress(song)}
                  showDuration
                />
              ))
            )}
          </View>
        ) : (
          <View style={styles.infoSection}>
            {team.description ? (
              <View style={styles.infoBlock}>
                <Text style={styles.infoTitle}>Descrição</Text>
                <Text style={styles.infoText}>{team.description}</Text>
              </View>
            ) : null}
            {team.history ? (
              <View style={styles.infoBlock}>
                <Text style={styles.infoTitle}>História</Text>
                <Text style={styles.infoText}>{team.history}</Text>
              </View>
            ) : null}
            {team.mission ? (
              <View style={styles.infoBlock}>
                <Text style={styles.infoTitle}>Missão</Text>
                <Text style={styles.infoText}>{team.mission}</Text>
              </View>
            ) : null}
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
    paddingTop: theme.spacing.sm,
  },
  backBtn: {
    padding: theme.spacing.sm,
    alignSelf: 'flex-start',
  },
  scrollContent: {
    paddingBottom: 150,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: theme.spacing.xl,
    paddingHorizontal: theme.spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  shieldContainer: {
    marginBottom: theme.spacing.md,
  },
  shield: {
    width: 120,
    height: 120,
    borderRadius: theme.borderRadius.md,
  },
  shieldPlaceholder: {
    width: 120,
    height: 120,
    backgroundColor: colors.background.card,
    borderRadius: theme.borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  teamName: {
    ...theme.typography.h2,
    textAlign: 'center',
    marginBottom: 4,
  },
  teamCity: {
    ...theme.typography.body,
    color: colors.text.secondary,
    marginBottom: 4,
  },
  teamYear: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.sm,
  },
  membersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  membersText: {
    ...theme.typography.caption,
    color: colors.accent.secondary,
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
  songsSection: {
    paddingHorizontal: theme.spacing.md,
    paddingTop: theme.spacing.md,
  },
  infoSection: {
    padding: theme.spacing.md,
  },
  infoBlock: {
    marginBottom: theme.spacing.lg,
  },
  infoTitle: {
    ...theme.typography.h4,
    marginBottom: theme.spacing.sm,
    color: colors.accent.secondary,
  },
  infoText: {
    ...theme.typography.body,
    color: colors.text.secondary,
    lineHeight: 24,
  },
});

export default TeamDetailScreen;
