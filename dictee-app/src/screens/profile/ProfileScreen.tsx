
// src/screens/profile/ProfileScreen.tsx
import React, { useEffect, useState, useCallback } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, StatusBar,
  ActivityIndicator, RefreshControl,
  Animated,
} from 'react-native';
import { Ionicons }      from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { logout }        from '../../store/slices/authSlice';
import { usersService }  from '../../services/users.service';
import { Colors }        from '../../theme/colors';

const AVATAR_COLORS = [
  ['#4A90E2','#357ABD'],
  ['#50C878','#2E7D32'],
  ['#FF6B6B','#C0392B'],
  ['#FFB347','#E65100'],
  ['#9C27B0','#4A148C'],
  ['#00BCD4','#00838F'],
];

function getAvatarColors(username: string): [string, string] {
  const idx = (username?.charCodeAt(0) ?? 0) % AVATAR_COLORS.length;
  return AVATAR_COLORS[idx] as [string, string];
}

function getStarLevel(xp: number): string {
  if (xp >= 3500) return '⭐⭐⭐⭐⭐';
  if (xp >= 1500) return '⭐⭐⭐⭐';
  if (xp >= 500)  return '⭐⭐⭐';
  if (xp >= 100)  return '⭐⭐';
  return '⭐';
}

export default function ProfileScreen() {
  const navigation = useNavigation<any>();
  const dispatch   = useAppDispatch();
  const { user }   = useAppSelector((s) => s.auth);

  const [stats,      setStats]      = useState<any>(null);
  const [isLoading,  setIsLoading]  = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const scrollY   = new Animated.Value(0);
  const headerH   = scrollY.interpolate({
    inputRange:  [0, 80],
    outputRange: [200, 130],
    extrapolate: 'clamp',
  });
  const avatarScale = scrollY.interpolate({
    inputRange:  [0, 80],
    outputRange: [1, 0.7],
    extrapolate: 'clamp',
  });
  const avatarOpacity = scrollY.interpolate({
    inputRange:  [0, 60],
    outputRange: [1, 0],
    extrapolate: 'clamp',
  });

  const loadStats = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const data = await usersService.getStatistics();
      setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { loadStats(); }, []);

  const avatarColors = getAvatarColors(user?.username ?? 'U');
  const starLevel    = getStarLevel(user?.totalXp ?? 0);

  const menuItems = [
    {
      icon:    'stats-chart-outline',
      color:   Colors.primary,
      label:   'Statistiques détaillées',
      onPress: () => navigation.navigate('Statistics'),
    },
    {
      icon:    'time-outline',
      color:   '#FF9800',
      label:   'Historique',
      onPress: () => navigation.navigate('History'),
    },
    {
      icon:    'settings-outline',
      color:   '#9C27B0',
      label:   'Paramètres',
      onPress: () => navigation.navigate('Settings'),
    },
    {
      icon:    'help-circle-outline',
      color:   Colors.secondary,
      label:   'Aide & Support',
      onPress: () => {},
    },
  ];

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── Header animé ── */}
      <Animated.View style={[styles.headerWrapper, { height: headerH }]}>
        <LinearGradient
          colors={['#4A90E2', '#357ABD']}
          style={styles.headerGradient}
        >
          {/* Avatar grand */}
          <Animated.View style={[
            styles.avatarWrapper,
            {
              transform:  [{ scale: avatarScale }],
              opacity:    avatarOpacity,
            },
          ]}>
            <LinearGradient
              colors={avatarColors}
              style={styles.avatarCircle}
            >
              <Text style={styles.avatarText}>
                {user?.username?.[0]?.toUpperCase() ?? '?'}
              </Text>
            </LinearGradient>

            {/* Streak badge */}
            {(user?.streakDays ?? 0) > 0 && (
              <View style={styles.streakBadge}>
                <Text style={styles.streakBadgeText}>
                  🔥 {user?.streakDays}
                </Text>
              </View>
            )}
          </Animated.View>

          {/* Infos utilisateur */}
          <Text style={styles.username}>{user?.username}</Text>
          <Text style={styles.email}>{user?.email}</Text>
          <Text style={styles.starLevel}>{starLevel}</Text>

          {/* XP + Coins */}
          <View style={styles.badgesRow}>
            <View style={styles.badge}>
              <Ionicons name="flash" size={13} color="#FFD700" />
              <Text style={styles.badgeText}>{user?.totalXp ?? 0} XP</Text>
            </View>
            <View style={styles.badgeDivider} />
            <View style={styles.badge}>
              <Text style={styles.badgeEmoji}>🪙</Text>
              <Text style={styles.badgeText}>{user?.coins ?? 0}</Text>
            </View>
            <View style={styles.badgeDivider} />
            <View style={styles.badge}>
              <Text style={styles.badgeEmoji}>🔥</Text>
              <Text style={styles.badgeText}>
                {user?.streakDays ?? 0} jours
              </Text>
            </View>
          </View>
        </LinearGradient>
      </Animated.View>

      {/* ── Contenu scrollable ── */}
      <Animated.ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false },
        )}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => loadStats(true)}
          />
        }
      >
        {/* ── Stats rapides ── */}
        {isLoading ? (
          <ActivityIndicator
            color={Colors.primary}
            style={{ marginTop: 24 }}
          />
        ) : (
          <View style={styles.statsGrid}>
            {[
              {
                label: 'Dictées',
                value: stats?.totalDictationsCompleted ?? 0,
                icon:  'document-text-outline',
                color: Colors.primary,
              },
              {
                label: 'Précision',
                value: `${Number(stats?.averageAccuracy ?? 0).toFixed(0)}%`,
                icon:  'checkmark-circle-outline',
                color: Colors.secondary,
              },
              {
                label: 'Mots écrits',
                value: stats?.totalWordsWritten ?? 0,
                icon:  'text-outline',
                color: Colors.accent,
              },
              {
                label: 'Score parfait',
                value: stats?.perfectScoresCount ?? 0,
                icon:  'trophy-outline',
                color: '#FFD700',
              },
            ].map((s, i) => (
              <View key={i} style={styles.statCard}>
                <View style={[
                  styles.statIconBox,
                  { backgroundColor: s.color + '18' },
                ]}>
                  <Ionicons name={s.icon as any} size={20} color={s.color} />
                </View>
                <Text style={styles.statValue}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Streak 7 jours ── */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>🔥 Streak cette semaine</Text>
          <View style={styles.streakRow}>
            {['L','M','M','J','V','S','D'].map((day, i) => {
              const isActive = i < (user?.streakDays ?? 0) % 7;
              return (
                <View key={i} style={styles.streakDay}>
                  <View style={[
                    styles.streakCircle,
                    isActive && styles.streakCircleActive,
                  ]}>
                    <Text style={[
                      styles.streakDayText,
                      isActive && { color: '#fff' },
                    ]}>
                      {isActive ? '🔥' : day}
                    </Text>
                  </View>
                  <Text style={styles.streakDayLabel}>{day}</Text>
                </View>
              );
            })}
          </View>
        </View> */}

        {/* ── Menu ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Menu</Text>
          <View style={styles.menuCard}>
            {menuItems.map((item, i) => (
              <TouchableOpacity
                key={i}
                style={[
                  styles.menuRow,
                  i > 0 && styles.menuBorder,
                ]}
                onPress={item.onPress}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.menuIcon,
                  { backgroundColor: item.color + '18' },
                ]}>
                  <Ionicons
                    name={item.icon as any}
                    size={18}
                    color={item.color}
                  />
                </View>
                <Text style={styles.menuLabel}>{item.label}</Text>
                <Ionicons
                  name="chevron-forward"
                  size={16}
                  color={Colors.textLight}
                />
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Déconnexion ── */}
        <TouchableOpacity
          style={styles.logoutBtn}
          onPress={() => {
            dispatch(logout());
          }}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out-outline" size={18} color={Colors.error} />
          <Text style={styles.logoutText}>Déconnexion</Text>
        </TouchableOpacity>

        <View style={{ height: 32 }} />
      </Animated.ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background,  },

  // Header
  headerWrapper: { overflow: 'hidden', },
  headerGradient: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'flex-end',
    paddingBottom:  10,
    gap:            4,
  },
  avatarWrapper: {
    marginBottom:  8,
    alignItems:    'center',
  },
  avatarCircle: {
    width:          80,
    height:         80,
    borderRadius:   40,
    justifyContent: 'center',
    alignItems:     'center',
    borderWidth:    3,
    borderColor:    'rgba(255,255,255,0.4)',
  },
  avatarText: {
    fontSize:   32,
    fontWeight: '800',
    color:      '#fff',
  },
  streakBadge: {
    position:        'absolute',
    bottom:          -4,
    right:           -4,
    backgroundColor: '#FF6B35',
    borderRadius:    12,
    paddingHorizontal: 6,
    paddingVertical:   2,
    borderWidth:     2,
    borderColor:     '#fff',
  },
  streakBadgeText: {
    fontSize:   10,
    fontWeight: '700',
    color:      '#fff',
  },
  username: {
    fontSize:   20,
    fontWeight: '800',
    color:      '#fff',
  },
  email: {
    fontSize: 12,
    color:    'rgba(255,255,255,0.7)',
  },
  starLevel: {
    fontSize:  14,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius:    20,
    paddingHorizontal: 16,
    paddingVertical:    8,
    marginTop:       8,
    gap:             12,
  },
  badge: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           5,
  },
  badgeEmoji: { fontSize: 13 },
  badgeText: {
    fontSize:   13,
    fontWeight: '700',
    color:      '#fff',
  },
  badgeDivider: {
    width:           1,
    height:          16,
    backgroundColor: 'rgba(255,255,255,0.3)',
  },

  // Scroll
  scrollContent: { padding: 16, gap: 16, paddingTop: 20 },

  // Stats
  statsGrid: {
    flexDirection: 'row',
    flexWrap:      'wrap',
    gap:           10,
  },
  statCard: {
    width:           '47%',
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    padding:         16,
    alignItems:      'flex-start',
    gap:             8,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  statIconBox: {
    width:          38,
    height:         38,
    borderRadius:   10,
    justifyContent: 'center',
    alignItems:     'center',
  },
  statValue: {
    fontSize:   22,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },
  statLabel: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },

  // Section
  section: { gap: 10 },
  sectionTitle: {
    fontSize:   15,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },

  // Streak
  streakRow: {
    flexDirection:   'row',
    justifyContent:  'space-between',
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    padding:         16,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  streakDay: {
    alignItems: 'center',
    gap:        6,
  },
  streakCircle: {
    width:           36,
    height:          36,
    borderRadius:    18,
    backgroundColor: Colors.inputBackground,
    justifyContent:  'center',
    alignItems:      'center',
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  streakCircleActive: {
    backgroundColor: '#FF6B35',
    borderColor:     '#FF6B35',
  },
  streakDayText: {
    fontSize: 14,
    color:    Colors.textSecondary,
  },
  streakDayLabel: {
    fontSize:   10,
    fontWeight: '600',
    color:      Colors.textSecondary,
  },

  // Menu
  menuCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    borderWidth:     1,
    borderColor:     Colors.border,
    overflow:        'hidden',
  },
  menuRow: {
    flexDirection: 'row',
    alignItems:    'center',
    padding:       14,
    gap:           12,
  },
  menuBorder: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },
  menuIcon: {
    width:          36,
    height:         36,
    borderRadius:   10,
    justifyContent: 'center',
    alignItems:     'center',
  },
  menuLabel: {
    flex:       1,
    fontSize:   15,
    fontWeight: '500',
    color:      Colors.textPrimary,
  },

  // Logout
  logoutBtn: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             8,
    paddingVertical: 14,
    borderRadius:    14,
    borderWidth:     1.5,
    borderColor:     Colors.error + '40',
    backgroundColor: Colors.error + '08',
  },
  logoutText: {
    color:      Colors.error,
    fontWeight: '700',
    fontSize:   15,
  },
});