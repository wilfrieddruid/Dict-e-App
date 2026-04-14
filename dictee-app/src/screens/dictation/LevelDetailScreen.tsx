// src/screens/dictation/LevelDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator,
  StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation, useRoute } from '@react-navigation/native';
import { dictationService } from '../../services/dictation.service';
import { Colors } from '../../theme/colors';

export default function LevelDetailScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute<any>();
  const { levelId, level } = route.params;

  const [data,      setData]      = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    dictationService.getByLevel(levelId)
      .then(setData)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, [levelId]);

  const getDifficultyColor = (diff: string) => ({
    beginner:     Colors.beginner,
    intermediate: Colors.intermediate,
    advanced:     Colors.advanced,
    expert:       Colors.expert,
  }[diff] ?? Colors.primary);

  const getStars = (score: number | null) => {
    if (!score) return 0;
    if (score >= 18) return 3;
    if (score >= 14) return 2;
    if (score >= 10) return 1;
    return 0;
  };

  if (isLoading) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  const gradients: Record<string, [string, string]> = {
    beginner:     ['#4CAF50', '#2E7D32'],
    intermediate: ['#FF9800', '#E65100'],
    advanced:     ['#9C27B0', '#4A148C'],
    expert:       ['#F44336', '#B71C1C'],
  };
  const [c1, c2] = gradients[level?.difficulty] ?? ['#4A90E2', '#357ABD'];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── Header ── */}
      <LinearGradient colors={[c1, c2]} style={styles.header}>
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>

        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{level?.levelName}</Text>
          <Text style={styles.headerSub}>{level?.description}</Text>

          {/* Progression */}
          <View style={styles.progressRow}>
            <View style={styles.progressBg}>
              <View style={[
                styles.progressFill,
                {
                  width: `${data?.progressPercentage ?? 0}%`,
                },
              ]} />
            </View>
            <Text style={styles.progressText}>
              {data?.completedDictations ?? 0}/
              {data?.totalDictations ?? 0} complétées
            </Text>
          </View>
        </View>
      </LinearGradient>

      {/* ── Liste des dictées ── */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.list}
      >
        {data?.dictations?.map((dictation: any, index: number) => {
          const stars     = getStars(dictation.bestScore);
          const isLocked  = false; // toutes débloquées dans le niveau
          const isDone    = dictation.isCompleted;

          return (
            <TouchableOpacity
              key={dictation.dictationId}
              style={[
                styles.dictationCard,
                isDone && styles.dictationCardDone,
              ]}
              onPress={() =>
                navigation.navigate('Dictation', { dictation })
              }
              activeOpacity={0.85}
            >
              {/* Numéro */}
              <View style={[
                styles.numberCircle,
                isDone && { backgroundColor: Colors.secondary },
              ]}>
                {isDone
                  ? <Ionicons name="checkmark" size={18} color="#fff" />
                  : <Text style={styles.numberText}>{index + 1}</Text>
                }
              </View>

              {/* Infos */}
              <View style={styles.dictationInfo}>
                <Text style={styles.dictationTitle}>
                  {dictation.title}
                </Text>
                <View style={styles.dictationMeta}>
                  <View style={[
                    styles.categoryBadge,
                    { backgroundColor: getDifficultyColor(
                        dictation.difficultyLevel
                      ) + '20',
                    },
                  ]}>
                    <Text style={[
                      styles.categoryText,
                      { color: getDifficultyColor(dictation.difficultyLevel) },
                    ]}>
                      {dictation.category}
                    </Text>
                  </View>
                  <Text style={styles.metaText}>
                    {dictation.wordCount} mots
                  </Text>
                  <Text style={styles.metaText}>
                    ~{dictation.estimatedTimeSeconds}s
                  </Text>
                </View>

                {/* Étoiles si complété */}
                {isDone && (
                  <View style={styles.starsRow}>
                    {[1, 2, 3].map(s => (
                      <Ionicons
                        key={s}
                        name={s <= stars ? 'star' : 'star-outline'}
                        size={14}
                        color={s <= stars ? Colors.starGold : Colors.textLight}
                      />
                    ))}
                    <Text style={styles.scoreText}>
                      {dictation.bestScore?.toFixed(1)}/20
                    </Text>
                  </View>
                )}
              </View>

              {/* Flèche */}
              <Ionicons
                name="chevron-forward"
                size={20}
                color={Colors.textLight}
              />
            </TouchableOpacity>
          );
        })}

        <View style={{ height: 32 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container:  { flex: 1, backgroundColor: Colors.background },
  loading:    { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Header
  header: {
    paddingTop:    56,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
  backBtn: {
    width:           40,
    height:          40,
    borderRadius:    20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent:  'center',
    alignItems:      'center',
    marginBottom:    16,
  },
  headerContent: { gap: 8 },
  headerTitle: {
    fontSize:   26,
    fontWeight: '800',
    color:      '#fff',
  },
  headerSub: {
    fontSize: 14,
    color:    'rgba(255,255,255,0.85)',
  },
  progressRow: { gap: 6, marginTop: 8 },
  progressBg: {
    height:          8,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius:    4,
    overflow:        'hidden',
  },
  progressFill: {
    height:          8,
    backgroundColor: '#fff',
    borderRadius:    4,
  },
  progressText: {
    fontSize:   12,
    color:      'rgba(255,255,255,0.9)',
    fontWeight: '600',
  },

  // Liste
  list: {
    padding: 20,
    gap:     12,
  },
  dictationCard: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    padding:         16,
    gap:             14,
    borderWidth:     1,
    borderColor:     Colors.border,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.06,
    shadowRadius:    6,
    elevation:       3,
  },
  dictationCardDone: {
    borderColor: Colors.secondary + '40',
    backgroundColor: '#F9FFF9',
  },
  numberCircle: {
    width:           40,
    height:          40,
    borderRadius:    20,
    backgroundColor: Colors.primary,
    justifyContent:  'center',
    alignItems:      'center',
  },
  numberText: {
    color:      '#fff',
    fontWeight: '700',
    fontSize:   15,
  },
  dictationInfo: { flex: 1, gap: 6 },
  dictationTitle: {
    fontSize:   15,
    fontWeight: '600',
    color:      Colors.textPrimary,
  },
  dictationMeta: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical:   3,
    borderRadius:      6,
  },
  categoryText: {
    fontSize:   11,
    fontWeight: '600',
  },
  metaText: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           3,
  },
  scoreText: {
    fontSize:   12,
    fontWeight: '700',
    color:      Colors.secondary,
    marginLeft: 4,
  },
});