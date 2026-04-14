// src/components/profile/StatCard.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

interface Props {
  icon:       keyof typeof Ionicons.glyphMap;
  iconColor:  string;
  iconBg:     string;
  label:      string;
  value:      string | number;
  suffix?:    string;
}

export default function StatCard({
  icon, iconColor, iconBg,
  label, value, suffix,
}: Props) {
  return (
    <View style={styles.card}>
      <View style={[styles.iconCircle, { backgroundColor: iconBg }]}>
        <Ionicons name={icon} size={20} color={iconColor} />
      </View>
      <Text style={styles.value}>
        {value}
        {suffix && <Text style={styles.suffix}> {suffix}</Text>}
      </Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex:            1,
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    padding:         14,
    alignItems:      'center',
    gap:             6,
    borderWidth:     1,
    borderColor:     Colors.border,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.06,
    shadowRadius:    6,
    elevation:       3,
  },
  iconCircle: {
    width:         40,
    height:        40,
    borderRadius:  20,
    justifyContent: 'center',
    alignItems:    'center',
  },
  value: {
    fontSize:   20,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },
  suffix: {
    fontSize:   13,
    fontWeight: '500',
    color:      Colors.textSecondary,
  },
  label: {
    fontSize:  11,
    color:     Colors.textSecondary,
    textAlign: 'center',
  },
});