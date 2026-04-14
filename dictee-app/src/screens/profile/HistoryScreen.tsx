// src/screens/profile/HistoryScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, ActivityIndicator,
  StatusBar, RefreshControl,
} from 'react-native';
import { Ionicons }      from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { usersService }  from '../../services/users.service';
import { Colors }        from '../../theme/colors';

interface HistoryEntry {
  progressId:       string;
  dictationId:      string;
  dictationTitle:   string;
  levelName:        string;
  difficulty:       string;
  score:            number;
  accuracy:         number;
  errorsCount:      number;
  hintsUsed:        number;
  timeTakenSeconds: number;
  xpEarned:         number;
  coinsEarned:      number;
  attemptNumber:    number;
  completedAt:      string;
}

export default function HistoryScreen() {
  const navigation = useNavigation<any>();

  const [history,   setHistory]   = useState<HistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [page,      setPage]      = useState(1);
  const [hasMore,   setHasMore]   = useState(true);

  const load = useCallback(async (reset = false) => {
    try {
      setIsLoading(true);
      const currentPage = reset ? 1 : page;
      const data = await usersService.getHistory(currentPage, 20);

      if (reset) {
        setHistory(data.history ?? []);
        setPage(2);
      } else {
        setHistory(prev => [...prev, ...(data.history ?? [])]);
        setPage(prev => prev + 1);
      }

      setHasMore((data.history?.length ?? 0) === 20);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  }, [page]);

  useEffect(() => { load(true); }, []);

  // ── Helpers ──────────────────────────────────────

  const getStars = (score: number) => {
    if (score >= 18) return 3;
    if (score >= 14) return 2;
    if (score >= 10) return 1;
    return 0;
  };

  const getScoreColor = (score: number) => {
    if (score >= 18) return Colors.secondary;
    if (score >= 14) return Colors.primary;
    if (score >= 10) return Colors.accent;
    return Colors.error;
  };

  const getDiffColor = (diff: string) => ({
    beginner:     Colors.beginner,
    intermediate: Colors.intermediate,
    advanced:     Colors.advanced,
    expert:       Colors.expert,
  }[diff] ?? Colors.primary);

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('fr-FR', {
      day:   '2-digit',
      month: 'short',
      year:  'numeric',
      hour:  '2-digit',
      minute:'2-digit',
    });
  };

  const formatTime = (s: number) => {
    if (s < 60) return `${s}s`;
    return `${Math.floor(s / 60)}m${s % 60 > 0 ? `${s % 60}s` : ''}`;
  };

  // ── Groupement par date ───────────────────────────

  const grouped = history.reduce((acc, item) => {
    const date = new Date(item.completedAt).toLocaleDateString('fr-FR', {
      weekday: 'long',
      day:     'numeric',
      month:   'long',
    });
    if (!acc[date]) acc[date] = [];
    acc[date].push(item);
    return acc;
  }, {} as Record<string, HistoryEntry[]>);

  // ── Rendu ─────────────────────────────────────────

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Header */}
      <LinearGradient
        colors={['#4A90E2', '#357ABD']}
        style={styles.header}
      >
        <TouchableOpacity
          style={styles.backBtn}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Historique</Text>
        <Text style={styles.headerSub}>
          {history.length} dictée{history.length > 1 ? 's' : ''} complétée{history.length > 1 ? 's' : ''}
        </Text>
      </LinearGradient>

      {/* Contenu */}
      {isLoading && history.length === 0 ? (
        <View style={styles.loading}>
          <ActivityIndicator size="large" color={Colors.primary} />
        </View>
      ) : history.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="document-text-outline" size={64} color={Colors.textLight} />
          <Text style={styles.emptyTitle}>Aucune dictée</Text>
          <Text style={styles.emptySub}>
            Commence une dictée pour voir ton historique ici !
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.navigate('Accueil')}
          >
            <Text style={styles.emptyBtnText}>Commencer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => load(true)}
              colors={[Colors.primary]}
            />
          }
        >
          {Object.entries(grouped).map(([date, items]) => (
            <View key={date}>
              {/* Séparateur de date */}
              <View style={styles.dateSeparator}>
                <View style={styles.dateLine} />
                <Text style={styles.dateLabel}>{date}</Text>
                <View style={styles.dateLine} />
              </View>

              {/* Cards du jour */}
              {items.map((item) => {
                const stars      = getStars(item.score);
                const scoreColor = getScoreColor(item.score);
                const diffColor  = getDiffColor(item.difficulty);

                return (
                  <View key={item.progressId} style={styles.card}>
                    {/* Ligne du haut */}
                    <View style={styles.cardTop}>
                      {/* Score cercle */}
                      <View style={[
                        styles.scoreCircle,
                        { borderColor: scoreColor },
                      ]}>
                        <Text style={[
                          styles.scoreText,
                          { color: scoreColor },
                        ]}>
                          {Number(item.score).toFixed(0)}
                        </Text>
                        <Text style={styles.scoreMax}>/20</Text>
                      </View>

                      {/* Infos */}
                      <View style={styles.cardInfo}>
                        <Text
                          style={styles.dictationTitle}
                          numberOfLines={1}
                        >
                          {item.dictationTitle}
                        </Text>

                        <View style={styles.tagsRow}>
                          <View style={[
                            styles.tag,
                            { backgroundColor: diffColor + '20' },
                          ]}>
                            <Text style={[
                              styles.tagText,
                              { color: diffColor },
                            ]}>
                              {item.levelName}
                            </Text>
                          </View>
                          <Text style={styles.metaText}>
                            Tentative #{item.attemptNumber}
                          </Text>
                        </View>

                        {/* Étoiles */}
                        <View style={styles.starsRow}>
                          {[1, 2, 3].map(s => (
                            <Ionicons
                              key={s}
                              name={s <= stars ? 'star' : 'star-outline'}
                              size={13}
                              color={
                                s <= stars ? Colors.starGold : Colors.textLight
                              }
                            />
                          ))}
                          <Text style={styles.accuracyText}>
                            {Number(item.accuracy).toFixed(1)}%
                          </Text>
                        </View>
                      </View>

                      {/* Récompenses */}
                      <View style={styles.rewards}>
                        <View style={styles.rewardRow}>
                          <Ionicons
                            name="flash"
                            size={12}
                            color="#FFD700"
                          />
                          <Text style={styles.rewardText}>
                            +{item.xpEarned}
                          </Text>
                        </View>
                        <View style={styles.rewardRow}>
                          <Text style={styles.coinEmoji}>🪙</Text>
                          <Text style={styles.rewardText}>
                            +{item.coinsEarned}
                          </Text>
                        </View>
                      </View>
                    </View>

                    {/* Ligne du bas */}
                    <View style={styles.cardBottom}>
                      <View style={styles.statChip}>
                        <Ionicons
                          name="close-circle-outline"
                          size={13}
                          color={
                            item.errorsCount > 0
                              ? Colors.error
                              : Colors.secondary
                          }
                        />
                        <Text style={styles.chipText}>
                          {item.errorsCount} faute
                          {item.errorsCount > 1 ? 's' : ''}
                        </Text>
                      </View>
                      <View style={styles.statChip}>
                        <Ionicons
                          name="time-outline"
                          size={13}
                          color={Colors.textSecondary}
                        />
                        <Text style={styles.chipText}>
                          {formatTime(item.timeTakenSeconds)}
                        </Text>
                      </View>
                      {item.hintsUsed > 0 && (
                        <View style={styles.statChip}>
                          <Ionicons
                            name="bulb-outline"
                            size={13}
                            color={Colors.accent}
                          />
                          <Text style={styles.chipText}>
                            {item.hintsUsed} indice
                            {item.hintsUsed > 1 ? 's' : ''}
                          </Text>
                        </View>
                      )}
                      <Text style={styles.timeAgo}>
                        {formatDate(item.completedAt)}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          ))}

          {/* Charger plus */}
          {hasMore && (
            <TouchableOpacity
              style={styles.loadMoreBtn}
              onPress={() => load(false)}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color={Colors.primary} />
              ) : (
                <Text style={styles.loadMoreText}>
                  Charger plus
                </Text>
              )}
            </TouchableOpacity>
          )}

          <View style={{ height: 32 }} />
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    paddingTop:        52,
    paddingBottom:     20,
    paddingHorizontal: 20,
    gap:               4,
  },
  backBtn: {
    width:           36,
    height:          36,
    borderRadius:    18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent:  'center',
    alignItems:      'center',
    marginBottom:    8,
  },
  headerTitle: {
    fontSize:   24,
    fontWeight: '800',
    color:      '#fff',
  },
  headerSub: {
    fontSize: 13,
    color:    'rgba(255,255,255,0.8)',
  },

  // États
  loading: {
    flex:           1,
    justifyContent: 'center',
    alignItems:     'center',
  },
  empty: {
    flex:           1,
    justifyContent: 'center',
    alignItems:     'center',
    gap:            12,
    padding:        40,
  },
  emptyTitle: {
    fontSize:   20,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  emptySub: {
    fontSize:  14,
    color:     Colors.textSecondary,
    textAlign: 'center',
  },
  emptyBtn: {
    backgroundColor: Colors.primary,
    paddingHorizontal: 24,
    paddingVertical:   12,
    borderRadius:    12,
    marginTop:       8,
  },
  emptyBtnText: {
    color:      '#fff',
    fontWeight: '700',
    fontSize:   15,
  },

  // Scroll
  scrollContent: { padding: 16, gap: 4 },

  // Séparateur date
  dateSeparator: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           10,
    marginTop:     16,
    marginBottom:  8,
  },
  dateLine: {
    flex:            1,
    height:          1,
    backgroundColor: Colors.border,
  },
  dateLabel: {
    fontSize:   12,
    fontWeight: '600',
    color:      Colors.textSecondary,
    textTransform: 'capitalize',
  },

  // Card
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    padding:         14,
    marginBottom:    10,
    borderWidth:     1,
    borderColor:     Colors.border,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.05,
    shadowRadius:    6,
    elevation:       2,
  },
  cardTop: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           12,
  },

  // Score
  scoreCircle: {
    width:          52,
    height:         52,
    borderRadius:   26,
    borderWidth:    2.5,
    justifyContent: 'center',
    alignItems:     'center',
    gap:            -2,
  },
  scoreText: {
    fontSize:   18,
    fontWeight: '900',
    lineHeight: 22,
  },
  scoreMax: {
    fontSize: 10,
    color:    Colors.textSecondary,
  },

  // Infos
  cardInfo:       { flex: 1, gap: 4 },
  dictationTitle: {
    fontSize:   14,
    fontWeight: '600',
    color:      Colors.textPrimary,
  },
  tagsRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  tag: {
    paddingHorizontal: 7,
    paddingVertical:   2,
    borderRadius:      6,
  },
  tagText: {
    fontSize:   11,
    fontWeight: '600',
  },
  metaText: {
    fontSize: 11,
    color:    Colors.textSecondary,
  },
  starsRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           2,
  },
  accuracyText: {
    fontSize:   11,
    color:      Colors.textSecondary,
    marginLeft: 4,
  },

  // Récompenses
  rewards: {
    alignItems: 'flex-end',
    gap:        4,
  },
  rewardRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           3,
  },
  rewardText: {
    fontSize:   12,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  coinEmoji: { fontSize: 12 },

  // Bas de card
  cardBottom: {
    flexDirection:  'row',
    alignItems:     'center',
    flexWrap:       'wrap',
    gap:            8,
    marginTop:      10,
    paddingTop:     10,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  statChip: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             4,
    backgroundColor: Colors.inputBackground,
    paddingHorizontal: 8,
    paddingVertical:   4,
    borderRadius:    8,
  },
  chipText: {
    fontSize: 11,
    color:    Colors.textSecondary,
  },
  timeAgo: {
    marginLeft: 'auto',
    fontSize:   11,
    color:      Colors.textLight,
  },

  // Load more
  loadMoreBtn: {
    alignItems:      'center',
    padding:         16,
    marginTop:       8,
    backgroundColor: Colors.cardBackground,
    borderRadius:    12,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  loadMoreText: {
    color:      Colors.primary,
    fontWeight: '600',
    fontSize:   14,
  },
});