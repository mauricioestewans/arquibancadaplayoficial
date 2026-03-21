import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ActivityIndicator, ViewStyle, TextStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, theme } from '../constants/colors';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outline' | 'gradient';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
  textStyle?: TextStyle;
}

const Button = ({ title, onPress, variant = 'primary', disabled = false, loading = false, style, textStyle }: ButtonProps) => {
  if (variant === 'gradient') {
    return (
      <TouchableOpacity onPress={onPress} disabled={disabled || loading} style={[styles.button, style]} activeOpacity={0.8}>
        <LinearGradient colors={colors.accent.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.gradientButton}>
          {loading ? (
            <ActivityIndicator color={colors.text.primary} />
          ) : (
            <Text style={[styles.buttonText, textStyle]}>{title}</Text>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const buttonStyle = variant === 'outline' ? styles.outlineButton : styles.primaryButton;
  const buttonTextStyle = variant === 'outline' ? styles.outlineButtonText : styles.primaryButtonText;

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={[styles.button, buttonStyle, disabled && styles.disabledButton, style]}
      activeOpacity={0.8}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'outline' ? colors.accent.secondary : colors.text.primary} />
      ) : (
        <Text style={[styles.buttonText, buttonTextStyle, textStyle]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  button: {
    borderRadius: theme.borderRadius.md,
    overflow: 'hidden',
  },
  primaryButton: {
    backgroundColor: colors.accent.primary,
    paddingVertical: 16,
    paddingHorizontal: 24,
    ...theme.shadows.medium,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderColor: colors.accent.secondary,
  },
  gradientButton: {
    paddingVertical: 16,
    paddingHorizontal: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabledButton: {
    opacity: 0.5,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  primaryButtonText: {
    color: colors.text.primary,
  },
  outlineButtonText: {
    color: colors.accent.secondary,
  },
});

export default Button;
