// src/components/profile/StreakDisplay.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../../theme/colors';

interface Props {
  currentStreak: number;
  bestStreak:    number;
}

export default function StreakDisplay({ currentStreak, bestStreak }: Props) {
  // 7 derniers jours (simulation visuelle)
  const days = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  const today = new Date().getDay();
  // 0=dim, ajuste pour semaine lundi-dimanche
  const todayIndex = today === 0 ? 6 : today - 1;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>🔥 Série en cours</Text>
        <Text style={styles.best}>
          Meilleur : {bestStreak} jour{bestStreak > 1 ? 's' : ''}
        </Text>
      </View>

      {/* Jours de la semaine */}
      <View style={styles.daysRow}>
        {days.map((day, index) => {
          const isActive  = currentStreak > 0 && index <= todayIndex;
          const isToday   = index === todayIndex;
          return (
            <View key={index} style={styles.dayItem}>
              <View style={[
                styles.dayCircle,
                isActive && styles.dayCircleActive,
                isToday  && styles.dayCircleToday,
              ]}>
                <Text style={[
                  styles.dayEmoji,
                  !isActive && styles.dayEmojiInactive,
                ]}>
                  {isActive ? '🔥' : '○'}
                </Text>
              </View>
              <Text style={[
                styles.dayLabel,
                isToday && styles.dayLabelToday,
              ]}>
                {day}
              </Text>
            </View>
          );
        })}
      </View>

      {/* Compteur */}
      <View style={styles.countRow}>
        <Text style={styles.countNumber}>{currentStreak}</Text>
        <Text style={styles.countLabel}>
          {' '}jour{currentStreak > 1 ? 's' : ''} consécutif{currentStreak > 1 ? 's' : ''}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    16,
    padding:         16,
    gap:             14,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  header: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },
  title: {
    fontSize:   15,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  best: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },
  daysRow: {
    flexDirection:  'row',
    justifyContent: 'space-between',
  },
  dayItem: {
    alignItems: 'center',
    gap:        4,
  },
  dayCircle: {
    width:           36,
    height:          36,
    borderRadius:    18,
    backgroundColor: Colors.inputBackground,
    justifyContent:  'center',
    alignItems:      'center',
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  dayCircleActive: {
    backgroundColor: '#FFF3E0',
    borderColor:     '#FF9800',
  },
  dayCircleToday: {
    borderWidth: 2,
    borderColor: '#FF6F00',
  },
  dayEmoji: {
    fontSize: 16,
  },
  dayEmojiInactive: {
    color: Colors.textLight,
  },
  dayLabel: {
    fontSize: 11,
    color:    Colors.textSecondary,
  },
  dayLabelToday: {
    color:      Colors.primary,
    fontWeight: '700',
  },
  countRow: {
    flexDirection:  'row',
    justifyContent: 'center',
    alignItems:     'baseline',
  },
  countNumber: {
    fontSize:   32,
    fontWeight: '800',
    color:      '#FF6F00',
  },
  countLabel: {
    fontSize:   14,
    color:      Colors.textSecondary,
    fontWeight: '500',
  },
});