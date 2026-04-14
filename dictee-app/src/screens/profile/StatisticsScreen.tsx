// src/screens/profile/StatisticsScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { usersService } from '../../services/users.service';
import { Colors }       from '../../theme/colors';

export default function StatisticsScreen() {
  const navigation = useNavigation();
  const [stats,     setStats]     = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    usersService.getMyStatistics()
      .then(setStats)
      .finally(() => setIsLoading(false));
  }, []);

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={Colors.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mes statistiques</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        {/* Stats globales */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Global</Text>
          <View style={styles.card}>
            {[
              {
                label: 'Dictées complétées',
                value: stats?.global?.totalDictationsCompleted ?? 0,
                icon:  '📝',
              },
              {
                label: 'Mots écrits',
                value: stats?.global?.totalWordsWritten ?? 0,
                icon:  '✍️',
              },
              {
                label: 'Temps total',
                value: `${stats?.global?.totalTimeMinutes ?? 0} min`,
                icon:  '⏱️',
              },
              {
                label: 'Précision moyenne',
                value: `${Math.round(Number(stats?.global?.averageAccuracy ?? 0))}%`,
                icon:  '🎯',
              },
              {
                label: 'Scores parfaits (20/20)',
                value: stats?.global?.perfectScoresCount ?? 0,
                icon:  '⭐',
              },
            ].map((item, i) => (
              <View
                key={i}
                style={[
                  styles.statRow,
                  i > 0 && styles.statRowBorder,
                ]}
              >
                <Text style={styles.statRowEmoji}>{item.icon}</Text>
                <Text style={styles.statRowLabel}>{item.label}</Text>
                <Text style={styles.statRowValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Streaks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔥 Séries</Text>
          <View style={styles.streakRow}>
            <View style={[styles.streakCard, { backgroundColor: '#FFF3E0' }]}>
              <Text style={styles.streakNumber}>
                {stats?.streaks?.currentStreak ?? 0}
              </Text>
              <Text style={styles.streakLabel}>Série actuelle</Text>
            </View>
            <View style={[styles.streakCard, { backgroundColor: '#E8F5E9' }]}>
              <Text style={styles.streakNumber}>
                {stats?.streaks?.bestStreak ?? 0}
              </Text>
              <Text style={styles.streakLabel}>Meilleure série</Text>
            </View>
          </View>
        </View>

        {/* Multijoueur */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>🎮 Multijoueur</Text>
          <View style={styles.card}>
            {[
              {
                label: 'Parties jouées',
                value: stats?.multiplayer?.totalGames ?? 0,
                icon:  '🎮',
              },
              {
                label: 'Victoires',
                value: stats?.multiplayer?.totalWins ?? 0,
                icon:  '🏆',
              },
              {
                label: 'Taux de victoire',
                value: `${stats?.multiplayer?.winRate ?? 0}%`,
                icon:  '📈',
              },
            ].map((item, i) => (
              <View
                key={i}
                style={[
                  styles.statRow,
                  i > 0 && styles.statRowBorder,
                ]}
              >
                <Text style={styles.statRowEmoji}>{item.icon}</Text>
                <Text style={styles.statRowLabel}>{item.label}</Text>
                <Text style={styles.statRowValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        {/* Top scores */}
        {stats?.topScores?.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>🥇 Meilleurs scores</Text>
            <View style={styles.card}>
              {stats.topScores.map((s: any, i: number) => (
                <View
                  key={i}
                  style={[
                    styles.scoreRow,
                    i > 0 && styles.statRowBorder,
                  ]}
                >
                  <Text style={styles.scoreRank}>#{i + 1}</Text>
                  <View style={styles.scoreInfo}>
                    <Text style={styles.scoreTitle}>{s.title}</Text>
                    <Text style={styles.scoreSub}>
                      {s.difficulty} · {s.category}
                    </Text>
                  </View>
                  <Text style={styles.scoreValue}>
                    {Number(s.score).toFixed(1)}/20
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: Colors.background },
  loading:    { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop:     56,
    paddingBottom:  16,
    backgroundColor: Colors.cardBackground,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerTitle: {
    fontSize:   18,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  content: {
    padding: 20,
    gap:     20,
  },
  section: { gap: 12 },
  sectionTitle: {
    fontSize:   16,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    borderWidth:     1,
    borderColor:     Colors.border,
    overflow:        'hidden',
  },
  statRow: {
    flexDirection: 'row',
    alignItems:    'center',
    padding:       14,
    gap:           12,
  },
  statRowBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statRowEmoji: { fontSize: 18, width: 28, textAlign: 'center' },
  statRowLabel: { flex: 1, fontSize: 14, color: Colors.textPrimary },
  statRowValue: {
    fontSize:   15,
    fontWeight: '700',
    color:      Colors.primary,
  },
  streakRow: {
    flexDirection: 'row',
    gap:           12,
  },
  streakCard: {
    flex:           1,
    borderRadius:   14,
    padding:        20,
    alignItems:     'center',
    gap:            6,
  },
  streakNumber: {
    fontSize:   36,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },
  streakLabel: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems:    'center',
    padding:       14,
    gap:           12,
  },
  scoreRank: {
    fontSize:   14,
    fontWeight: '700',
    color:      Colors.textSecondary,
    width:      24,
  },
  scoreInfo:  { flex: 1 },
  scoreTitle: {
    fontSize:   14,
    fontWeight: '600',
    color:      Colors.textPrimary,
  },
  scoreSub: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },
  scoreValue: {
    fontSize:   15,
    fontWeight: '800',
    color:      Colors.primary,
  },
});