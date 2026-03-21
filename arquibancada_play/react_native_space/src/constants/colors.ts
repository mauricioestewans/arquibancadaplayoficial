export const colors = {
  background: {
    primary: '#0A0A0A',
    secondary: '#1A1A1A',
    card: '#1F1F1F',
  },
  accent: {
    primary: '#FF0000',
    secondary: '#FFD700',
    gradient: ['#FF0000', '#FFD700'] as const,
  },
  text: {
    primary: '#FFFFFF',
    secondary: '#B0B0B0',
    muted: '#666666',
  },
  border: '#2A2A2A',
  success: '#4CAF50',
  error: '#F44336',
  warning: '#FF9800',
};

export const theme = {
  colors,
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 16,
    full: 9999,
  },
  typography: {
    h1: {
      fontSize: 32,
      fontWeight: 'bold' as const,
      color: colors.text.primary,
    },
    h2: {
      fontSize: 28,
      fontWeight: 'bold' as const,
      color: colors.text.primary,
    },
    h3: {
      fontSize: 24,
      fontWeight: 'bold' as const,
      color: colors.text.primary,
    },
    h4: {
      fontSize: 20,
      fontWeight: '600' as const,
      color: colors.text.primary,
    },
    body: {
      fontSize: 16,
      fontWeight: 'normal' as const,
      color: colors.text.primary,
    },
    caption: {
      fontSize: 14,
      fontWeight: 'normal' as const,
      color: colors.text.secondary,
    },
    small: {
      fontSize: 12,
      fontWeight: 'normal' as const,
      color: colors.text.muted,
    },
  },
  shadows: {
    small: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 3.84,
      elevation: 2,
    },
    medium: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 4.65,
      elevation: 4,
    },
    large: {
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.44,
      shadowRadius: 10.32,
      elevation: 8,
    },
    glow: {
      shadowColor: colors.accent.primary,
      shadowOffset: { width: 0, height: 0 },
      shadowOpacity: 0.8,
      shadowRadius: 15,
      elevation: 10,
    },
  },
};
