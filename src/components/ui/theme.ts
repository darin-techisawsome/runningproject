/**
 * CrewRun visual identity: "night-map" — deep indigo base, signal-orange /
 * electric-violet accent pair (not the generic fitness-app green), Bebas Neue
 * for display numbers and headlines, Manrope for body text.
 */
export const theme = {
  colors: {
    bg: '#0B0E1A',
    surface: '#141A2E',
    surfaceAlt: '#1C2440',
    text: '#F5F3EC',
    textMuted: '#8B92B5',
    border: '#272E4E',

    accent: '#FF6B35',
    accentMuted: 'rgba(255,107,53,0.16)',
    violet: '#8B7CF6',
    violetMuted: 'rgba(139,124,246,0.16)',

    gold: '#FFC145',
    pacerBlue: '#4FD8E8',
    wildPurple: '#8B7CF6',

    common: '#8B92B5',
    rare: '#4FD8E8',
    epic: '#8B7CF6',
    legendary: '#FFC145',

    danger: '#FF4D6D',
    success: '#00D9A3',
  },
  gradient: {
    brand: ['#FF6B35', '#8B7CF6'] as [string, string],
  },
  spacing: (n: number) => n * 4,
  radius: {
    sm: 6,
    md: 12,
    lg: 18,
    pill: 999,
  },
  font: {
    family: {
      display: 'BebasNeue_400Regular',
      body: 'Manrope_400Regular',
      bodyMedium: 'Manrope_500Medium',
      bodySemiBold: 'Manrope_600SemiBold',
      bodyBold: 'Manrope_700Bold',
      bodyHeavy: 'Manrope_800ExtraBold',
    },
    size: {
      xs: 10,
      sm: 12,
      md: 14,
      lg: 16,
      xl: 20,
      xxl: 24,
      display: 32,
      hero: 48,
    },
  },
};

export type Theme = typeof theme;
