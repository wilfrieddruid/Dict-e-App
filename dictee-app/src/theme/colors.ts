// src/theme/colors.ts
export const Colors = {
  // Couleurs principales
  primary:    '#4A90E2',   // Bleu principal
  secondary:  '#50C878',   // Vert succès
  accent:     '#FFB347',   // Orange
  error:      '#E74C3C',   // Rouge erreur

  // Backgrounds
  background:     '#F8F9FA',
  cardBackground: '#FFFFFF',
  inputBackground: '#F0F4F8',

  // Textes
  textPrimary:   '#2C3E50',
  textSecondary: '#7F8C8D',
  textLight:     '#BDC3C7',
  textWhite:     '#FFFFFF',

  // Niveaux
  beginner:     '#4CAF50',
  intermediate: '#FF9800',
  advanced:     '#9C27B0',
  expert:       '#F44336',

  // Étoiles
  starGold:   '#FFD700',
  starSilver: '#C0C0C0',
  starBronze: '#CD7F32',

  // Ligues
  bronze:   '#CD7F32',
  silver:   '#C0C0C0',
  gold:     '#FFD700',
  platinum: '#00BCD4',
  diamond:  '#9C27B0',

  // Utilitaires
  border:      '#E8ECF0',
  shadow:      '#000000',
  transparent: 'transparent',
  overlay:     'rgba(0,0,0,0.5)',

  // Dark mode (préparation)
  dark: {
    background:     '#1A1A2E',
    cardBackground: '#16213E',
    textPrimary:    '#EAEAEA',
    textSecondary:  '#A0A0B0',
  },
} as const;