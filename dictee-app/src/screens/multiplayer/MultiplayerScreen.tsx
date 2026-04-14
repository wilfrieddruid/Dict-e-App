// src/screens/multiplayer/MultiplayerScreen.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

export default function MultiplayerScreen() {
  return (
    <View style={styles.container}>
      <Ionicons name="game-controller-outline" size={64} color={Colors.textLight} />
      <Text style={styles.title}>Multijoueur</Text>
      <Text style={styles.subtitle}>Bientôt disponible ...</Text>
      <Text style={styles.hint}>
        Salons publics, tournois et défis entre amis arrivent dans la Phase 2
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems:     'center',
    backgroundColor: Colors.background,
    paddingHorizontal: 32,
    gap: 12,
  },
  title: {
    fontSize:   24,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  subtitle: {
    fontSize:   16,
    fontWeight: '600',
    color:      Colors.primary,
  },
  hint: {
    fontSize:   14,
    color:      Colors.textSecondary,
    textAlign:  'center',
    lineHeight: 22,
  },
});