import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, SafeAreaView, ScrollView, KeyboardAvoidingView, Platform, TouchableOpacity, Alert } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@react-native-picker/picker';
import { colors, theme } from '../../constants/colors';
import type { AuthStackParamList, Team } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { teamsAPI } from '../../services/api';
import Button from '../../components/Button';
import Input from '../../components/Input';

type RegisterScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Register'>;

interface Props {
  navigation: RegisterScreenNavigationProp;
}

const RegisterScreen = ({ navigation }: Props) => {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [favoriteTeamId, setFavoriteTeamId] = useState('');
  const [teams, setTeams] = useState<Team[]>([]);
  const [errors, setErrors] = useState({ name: '', email: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [loadingTeams, setLoadingTeams] = useState(true);

  useEffect(() => {
    loadTeams();
  }, []);

  const loadTeams = async () => {
    try {
      const data = await teamsAPI.getAll();
      setTeams(data ?? []);
    } catch (error) {
      console.error('Error loading teams:', error);
    } finally {
      setLoadingTeams(false);
    }
  };

  const validate = () => {
    let valid = true;
    const newErrors = { name: '', email: '', password: '' };

    if (!name) {
      newErrors.name = 'Nome é obrigatório';
      valid = false;
    }

    if (!email) {
      newErrors.email = 'Email é obrigatório';
      valid = false;
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email inválido';
      valid = false;
    }

    if (!password) {
      newErrors.password = 'Senha é obrigatória';
      valid = false;
    } else if (password.length < 6) {
      newErrors.password = 'Senha deve ter no mínimo 6 caracteres';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  const handleRegister = async () => {
    if (!validate()) return;

    try {
      setIsLoading(true);
      await register(name, email, password, favoriteTeamId || undefined);
    } catch (error: any) {
      Alert.alert('Erro', error?.message ?? 'Erro ao criar conta');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.keyboardView}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
          <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
            <Ionicons name="arrow-back" size={24} color={colors.text.primary} />
          </TouchableOpacity>

          <View style={styles.logoContainer}>
            <Text style={styles.logo}>ARQUIBANCADA</Text>
            <Text style={styles.logoPlay}>PLAY</Text>
          </View>

          <Text style={styles.title}>Criar Conta</Text>

          <View style={styles.form}>
            <Input label="Nome Completo" placeholder="Seu nome" icon="person" value={name} onChangeText={setName} error={errors.name} />

            <Input label="Email" placeholder="seu@email.com" icon="mail" value={email} onChangeText={setEmail} error={errors.email} keyboardType="email-address" autoCapitalize="none" />

            <Input label="Senha" placeholder="Mínimo 6 caracteres" icon="lock-closed" value={password} onChangeText={setPassword} error={errors.password} isPassword />

            <View style={styles.pickerContainer}>
              <Text style={styles.pickerLabel}>Escolha sua torcida (opcional)</Text>
              <View style={styles.pickerWrapper}>
                <Picker
                  selectedValue={favoriteTeamId}
                  onValueChange={(value) => setFavoriteTeamId(value)}
                  style={styles.picker}
                  dropdownIconColor={colors.text.primary}
                >
                  <Picker.Item label="Selecione uma torcida" value="" />
                  {teams?.map?.((team) => (
                    <Picker.Item key={team?.id} label={`${team?.name} - ${team?.city}/${team?.state}`} value={team?.id} />
                  ))}
                </Picker>
              </View>
            </View>

            <Button title="Criar Conta" onPress={handleRegister} loading={isLoading || loadingTeams} style={styles.button} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.primary,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: theme.spacing.xl,
    paddingTop: theme.spacing.lg,
    paddingBottom: theme.spacing.xl,
  },
  backButton: {
    marginBottom: theme.spacing.lg,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.xl,
  },
  logo: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text.primary,
    letterSpacing: 2,
  },
  logoPlay: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.accent.primary,
    letterSpacing: 2,
    marginTop: -4,
  },
  title: {
    ...theme.typography.h2,
    marginBottom: theme.spacing.xl,
  },
  form: {
    marginBottom: theme.spacing.xl,
  },
  pickerContainer: {
    marginBottom: theme.spacing.md,
  },
  pickerLabel: {
    ...theme.typography.caption,
    marginBottom: theme.spacing.xs,
    fontWeight: '600',
  },
  pickerWrapper: {
    backgroundColor: colors.background.card,
    borderRadius: theme.borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
  picker: {
    color: colors.text.primary,
    height: 50,
  },
  button: {
    marginTop: theme.spacing.md,
  },
});

export default RegisterScreen;
