// src/screens/dictation/ResultsScreen.tsx
import React, { useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, Animated, StatusBar,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useAppDispatch } from '../../store/store';
import { fetchLevels }    from '../../store/slices/levelsSlice';
import { Colors }         from '../../theme/colors';

export default function ResultsScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute<any>();
  const dispatch   = useAppDispatch();
  const { result, dictation } = route.params;

  // Animation d'entrée du score
  const scoreAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Haptic selon le score
    if (result.score >= 18) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } else if (result.score >= 10) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }

    // Animations
    Animated.parallel([
      Animated.spring(scoreAnim, {
        toValue:         1,
        tension:         50,
        friction:        7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue:         1,
        duration:        600,
        delay:           300,
        useNativeDriver: true,
      }),
    ]).start();

    // Refresh les niveaux (progression mise à jour)
    dispatch(fetchLevels());
  }, []);

  // Couleur et message selon le score
  const getScoreInfo = () => {
    if (result.score >= 18) return {
      color:   Colors.secondary,
      gradient: ['#50C878', '#2E7D32'] as [string, string],
      emoji:   '🏆',
      message: 'Excellent !',
      sub:     'Dictée parfaite !',
    };
    if (result.score >= 14) return {
      color:   Colors.primary,
      gradient: ['#4A90E2', '#357ABD'] as [string, string],
      emoji:   '🎉',
      message: 'Très bien !',
      sub:     'Continue comme ça !',
    };
    if (result.score >= 10) return {
      color:   Colors.accent,
      gradient: ['#FFB347', '#E65100'] as [string, string],
      emoji:   '👍',
      message: 'Bien !',
      sub:     'Tu peux encore t\'améliorer.',
    };
    return {
      color:   Colors.error,
      gradient: ['#E74C3C', '#C0392B'] as [string, string],
      emoji:   '💪',
      message: 'Continue !',
      sub:     'Réessaie pour t\'améliorer.',
    };
  };

  const scoreInfo = getScoreInfo();

  const scaleStyle = {
    transform: [{
      scale: scoreAnim.interpolate({
        inputRange:  [0, 1],
        outputRange: [0.5, 1],
      }),
    }],
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Header Score ── */}
        <LinearGradient
          colors={scoreInfo.gradient}
          style={styles.header}
        >
          {/* Score animé */}
          <Animated.View style={[styles.scoreCircle, scaleStyle]}>
            <Text style={styles.scoreEmoji}>{scoreInfo.emoji}</Text>
            <Text style={styles.scoreNumber}>
              {Number(result.score).toFixed(1)}
            </Text>
            <Text style={styles.scoreDivider}>/20</Text>
          </Animated.View>

          <Text style={styles.scoreMessage}>{scoreInfo.message}</Text>
          <Text style={styles.scoreSub}>{scoreInfo.sub}</Text>

          {/* Étoiles */}
          <View style={styles.starsRow}>
            {[1, 2, 3].map(s => (
              <Ionicons
                key={s}
                name={s <= result.stars ? 'star' : 'star-outline'}
                size={32}
                color={s <= result.stars ? '#FFD700' : 'rgba(255,255,255,0.4)'}
              />
            ))}
          </View>
        </LinearGradient>

        <Animated.View style={[{ opacity: fadeAnim }]}>

          {/* ── Récompenses ── */}
          <View style={styles.rewardsRow}>
            <View style={styles.rewardBadge}>
              <Ionicons name="flash" size={20} color="#FFD700" />
              <Text style={styles.rewardValue}>+{result.xpEarned}</Text>
              <Text style={styles.rewardLabel}>XP</Text>
            </View>
            <View style={styles.rewardBadge}>
              <Text style={styles.rewardEmoji}>🪙</Text>
              <Text style={styles.rewardValue}>+{result.coinsEarned}</Text>
              <Text style={styles.rewardLabel}>Pièces</Text>
            </View>
            <View style={styles.rewardBadge}>
              <Ionicons name="time-outline" size={20} color={Colors.primary} />
              <Text style={styles.rewardValue}>{result.timeTakenSeconds}s</Text>
              <Text style={styles.rewardLabel}>Durée</Text>
            </View>
          </View>

          {/* ── Stats détaillées ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📊 Détails</Text>
            <View style={styles.statsCard}>
              {[
                {
                  label: 'Précision',
                  value: `${Number(result.accuracy).toFixed(1)}%`,
                  icon:  'checkmark-circle-outline',
                  color: Colors.secondary,
                },
                {
                  label: 'Mots corrects',
                  value: `${result.correctWords}/${result.totalWords}`,
                  icon:  'text-outline',
                  color: Colors.primary,
                },
                {
                  label: 'Fautes',
                  value: result.errorsCount,
                  icon:  'close-circle-outline',
                  color: result.errorsCount > 0 ? Colors.error : Colors.secondary,
                },
                {
                  label: 'Indices utilisés',
                  value: `${result.hintsUsed} (-${result.hintPenalty} pt)`,
                  icon:  'bulb-outline',
                  color: Colors.accent,
                },
                {
                  label: 'Tentative n°',
                  value: result.attemptNumber,
                  icon:  'refresh-outline',
                  color: Colors.textSecondary,
                },
              ].map((item, i) => (
                <View
                  key={i}
                  style={[
                    styles.statRow,
                    i > 0 && styles.statRowBorder,
                  ]}
                >
                  <Ionicons
                    name={item.icon as any}
                    size={18}
                    color={item.color}
                  />
                  <Text style={styles.statLabel}>{item.label}</Text>
                  <Text style={[
                    styles.statValue,
                    { color: item.color },
                  ]}>
                    {item.value}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* ── Erreurs détaillées ── */}
          {result.errors?.filter((e: any) =>
            e.type !== 'typo'
          ).length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>❌ Erreurs</Text>
              <View style={styles.errorsCard}>
                {result.errors
                  .filter((e: any) => e.type !== 'typo')
                  .slice(0, 8)
                  .map((error: any, i: number) => (
                    <View
                      key={i}
                      style={[
                        styles.errorRow,
                        i > 0 && styles.statRowBorder,
                      ]}
                    >
                      <View style={styles.errorWords}>
                        {/* Ce qu'il fallait écrire */}
                        <View style={styles.expectedWord}>
                          <Text style={styles.expectedText}>
                            {error.expected || '∅'}
                          </Text>
                        </View>
                        <Ionicons
                          name="arrow-forward"
                          size={14}
                          color={Colors.textSecondary}
                        />
                        {/* Ce que l'user a écrit */}
                        <View style={styles.receivedWord}>
                          <Text style={styles.receivedText}>
                            {error.received || '∅'}
                          </Text>
                        </View>
                      </View>
                      <View style={[
                        styles.errorTypeBadge,
                        {
                          backgroundColor:
                            error.type === 'missing' ? '#FFEBEE'
                            : error.type === 'extra'  ? '#FFF3E0'
                            : '#FFEBEE',
                        },
                      ]}>
                        <Text style={styles.errorTypeText}>
                          {error.type === 'missing'  ? 'Manquant'
                           : error.type === 'extra'  ? 'En trop'
                           : 'Faute'}
                        </Text>
                      </View>
                    </View>
                  ))}
              </View>
            </View>
          )}

          {/* ── Explication grammaticale ── */}
          {result.grammarExplanation && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>📚 Leçon</Text>
              <View style={styles.grammarCard}>
                <Ionicons
                  name="school-outline"
                  size={20}
                  color={Colors.primary}
                />
                <Text style={styles.grammarText}>
                  {result.grammarExplanation}
                </Text>
              </View>
            </View>
          )}

          {/* ── Texte correct ── */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>✅ Texte correct</Text>
            <View style={styles.correctTextCard}>
              <Text style={styles.correctText}>
                {result.correctText}
              </Text>
            </View>
          </View>

          {/* ── Actions ── */}
          <View style={styles.actions}>
            {/* Réessayer */}
            <TouchableOpacity
              style={styles.retryBtn}
              onPress={() => navigation.replace('Dictation', { dictation })}
              activeOpacity={0.85}
            >
              <Ionicons name="refresh" size={20} color={Colors.primary} />
              <Text style={styles.retryBtnText}>Réessayer</Text>
            </TouchableOpacity>

            {/* Continuer */}
            <TouchableOpacity
              style={styles.continueBtn}
              onPress={() => navigation.navigate('Accueil')}
              activeOpacity={0.85}
            >
              <LinearGradient
                colors={['#4A90E2', '#357ABD']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.continueBtnGradient}
              >
                <Text style={styles.continueBtnText}>
                  Continuer
                </Text>
                <Ionicons name="arrow-forward" size={20} color="#fff" />
              </LinearGradient>
            </TouchableOpacity>
          </View>

          <View style={{ height: 32 }} />
        </Animated.View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    alignItems:        'center',
    paddingTop:        60,
    paddingBottom:     32,
    paddingHorizontal: 24,
    gap:               12,
  },
  scoreCircle: {
    width:           120,
    height:          120,
    borderRadius:    60,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent:  'center',
    alignItems:      'center',
    borderWidth:     3,
    borderColor:     'rgba(255,255,255,0.5)',
    marginBottom:    8,
  },
  scoreEmoji:   { fontSize: 28, marginBottom: -4 },
  scoreNumber:  { fontSize: 36, fontWeight: '900', color: '#fff' },
  scoreDivider: { fontSize: 16, color: 'rgba(255,255,255,0.8)' },
  scoreMessage: { fontSize: 24, fontWeight: '800', color: '#fff' },
  scoreSub:     { fontSize: 14, color: 'rgba(255,255,255,0.85)' },
  starsRow: {
    flexDirection: 'row',
    gap:           8,
    marginTop:     4,
  },

  // Récompenses
  rewardsRow: {
    flexDirection:     'row',
    marginHorizontal:  20,
    marginTop:         20,
    gap:               12,
  },
  rewardBadge: {
    flex:            1,
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    padding:         14,
    alignItems:      'center',
    gap:             4,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  rewardEmoji: { fontSize: 20 },
  rewardValue: {
    fontSize:   18,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },
  rewardLabel: {
    fontSize: 11,
    color:    Colors.textSecondary,
  },

  // Sections
  section: {
    paddingHorizontal: 20,
    marginTop:         20,
    gap:               12,
  },
  sectionTitle: {
    fontSize:   16,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },

  // Stats
  statsCard: {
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
  statLabel: {
    flex:     1,
    fontSize: 14,
    color:    Colors.textPrimary,
  },
  statValue: {
    fontSize:   14,
    fontWeight: '700',
  },

  // Erreurs
  errorsCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    borderWidth:     1,
    borderColor:     Colors.border,
    overflow:        'hidden',
  },
  errorRow: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'space-between',
    padding:        12,
    gap:            8,
  },
  errorWords: {
    flex:          1,
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  expectedWord: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical:   4,
    borderRadius:    6,
  },
  expectedText: {
    fontSize:   13,
    fontWeight: '600',
    color:      Colors.secondary,
  },
  receivedWord: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 8,
    paddingVertical:   4,
    borderRadius:    6,
  },
  receivedText: {
    fontSize:   13,
    fontWeight: '600',
    color:      Colors.error,
  },
  errorTypeBadge: {
    paddingHorizontal: 8,
    paddingVertical:   4,
    borderRadius:    6,
  },
  errorTypeText: {
    fontSize:   11,
    fontWeight: '600',
    color:      Colors.error,
  },

  // Grammaire
  grammarCard: {
    flexDirection:   'row',
    alignItems:      'flex-start',
    gap:             10,
    backgroundColor: '#EEF5FF',
    padding:         16,
    borderRadius:    14,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  grammarText: {
    flex:       1,
    fontSize:   14,
    color:      Colors.textPrimary,
    lineHeight: 22,
  },

  // Texte correct
  correctTextCard: {
    backgroundColor: '#F1F8E9',
    borderRadius:    14,
    padding:         16,
    borderLeftWidth: 3,
    borderLeftColor: Colors.secondary,
  },
  correctText: {
    fontSize:   15,
    color:      Colors.textPrimary,
    lineHeight: 26,
  },

  // Actions
  actions: {
    flexDirection:     'row',
    paddingHorizontal: 20,
    marginTop:         24,
    gap:               12,
  },
  retryBtn: {
    flex:            1,
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             8,
    paddingVertical: 16,
    borderRadius:    14,
    borderWidth:     1.5,
    borderColor:     Colors.primary,
    backgroundColor: Colors.cardBackground,
  },
  retryBtnText: {
    color:      Colors.primary,
    fontWeight: '700',
    fontSize:   15,
  },
  continueBtn: {
    flex:         2,
    borderRadius: 14,
    overflow:     'hidden',
  },
  continueBtnGradient: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            8,
    paddingVertical: 16,
  },
  continueBtnText: {
    color:      '#fff',
    fontWeight: '700',
    fontSize:   15,
  },
});