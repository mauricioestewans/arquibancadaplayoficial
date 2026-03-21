import React from 'react';
import { View, Text, StyleSheet, SafeAreaView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { StackNavigationProp } from '@react-navigation/stack';
import { colors, theme } from '../../constants/colors';
import type { AuthStackParamList } from '../../types';
import Button from '../../components/Button';

type WelcomeScreenNavigationProp = StackNavigationProp<AuthStackParamList, 'Welcome'>;

interface Props {
  navigation: WelcomeScreenNavigationProp;
}

const WelcomeScreen = ({ navigation }: Props) => {
  return (
    <LinearGradient colors={['#0A0A0A', '#1A1A1A']} style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <Text style={styles.logo}>ARQUIBANCADA</Text>
            <Text style={styles.logoPlay}>PLAY</Text>
          </View>
          <Text style={styles.subtitle}>A voz das torcidas organizadas</Text>

          <View style={styles.buttonContainer}>
            <Button title="Entrar" onPress={() => navigation.navigate('Login')} variant="gradient" style={styles.button} />
            <Button title="Criar Conta" onPress={() => navigation.navigate('Register')} variant="outline" style={styles.button} />
          </View>
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.spacing.xl,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: theme.spacing.md,
  },
  logo: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.text.primary,
    letterSpacing: 2,
  },
  logoPlay: {
    fontSize: 48,
    fontWeight: 'bold',
    color: colors.accent.primary,
    letterSpacing: 2,
    marginTop: -8,
  },
  subtitle: {
    ...theme.typography.body,
    color: colors.text.secondary,
    textAlign: 'center',
    marginBottom: theme.spacing.xxl,
  },
  buttonContainer: {
    width: '100%',
    gap: theme.spacing.md,
  },
  button: {
    width: '100%',
  },
});

export default WelcomeScreen;
