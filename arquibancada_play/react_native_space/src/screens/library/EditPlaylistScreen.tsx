import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { colors, theme } from '../../constants/colors';
import type { LibraryStackParamList } from '../../types';
import { playlistsAPI } from '../../services/api';
import Input from '../../components/Input';
import Button from '../../components/Button';
import LoadingState from '../../components/LoadingState';

type EditPlaylistScreenNavigationProp = StackNavigationProp<
  LibraryStackParamList,
  'EditPlaylist'
>;
type EditPlaylistScreenRouteProp = RouteProp<LibraryStackParamList, 'EditPlaylist'>;

interface Props {
  navigation: EditPlaylistScreenNavigationProp;
  route: EditPlaylistScreenRouteProp;
}

const EditPlaylistScreen = ({ navigation, route }: Props) => {
  const { playlistId } = route.params;
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    void loadPlaylist();
  }, [playlistId]);

  const loadPlaylist = async () => {
    try {
      const data = await playlistsAPI.getById(playlistId);
      setName(data?.name ?? '');
      setDescription(data?.description ?? '');
    } catch (error) {
      console.error('Error loading playlist:', error);
    } finally {
      setLoadingData(false);
    }
  };

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Nome da playlist é obrigatório');
      return;
    }
    try {
      setIsLoading(true);
      await playlistsAPI.update(playlistId, {
        name: name.trim(),
        description: description.trim() || undefined,
      });
      Alert.alert('Sucesso', 'Playlist atualizada!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível atualizar a playlist');
    } finally {
      setIsLoading(false);
    }
  };

  if (loadingData) return <LoadingState />;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Editar Playlist</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Input
          label="Nome da Playlist"
          placeholder="Ex: Meus Favoritos"
          icon="musical-notes"
          value={name}
          onChangeText={setName}
        />
        <Input
          label="Descrição (opcional)"
          placeholder="Descreva sua playlist"
          icon="document-text"
          value={description}
          onChangeText={setDescription}
        />
        <Button
          title="Salvar Alterações"
          onPress={() => { void handleSave(); }}
          loading={isLoading}
          variant="gradient"
          style={styles.button}
        />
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
  },
  content: {
    padding: theme.spacing.md,
    paddingBottom: 40,
  },
  button: {
    marginTop: theme.spacing.md,
  },
});

export default EditPlaylistScreen;
