import React, { useState } from 'react';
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
import { Ionicons } from '@expo/vector-icons';
import { colors, theme } from '../../constants/colors';
import type { LibraryStackParamList } from '../../types';
import { playlistsAPI } from '../../services/api';
import Input from '../../components/Input';
import Button from '../../components/Button';

type CreatePlaylistScreenNavigationProp = StackNavigationProp<
  LibraryStackParamList,
  'CreatePlaylist'
>;

interface Props {
  navigation: CreatePlaylistScreenNavigationProp;
}

const CreatePlaylistScreen = ({ navigation }: Props) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Erro', 'Nome da playlist é obrigatório');
      return;
    }
    try {
      setIsLoading(true);
      await playlistsAPI.create({ name: name.trim(), description: description.trim() || undefined });
      Alert.alert('Sucesso', 'Playlist criada com sucesso!', [
        { text: 'OK', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      Alert.alert('Erro', 'Não foi possível criar a playlist');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Nova Playlist</Text>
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
          title="Criar Playlist"
          onPress={() => { void handleCreate(); }}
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

export default CreatePlaylistScreen;
