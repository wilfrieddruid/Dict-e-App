// // src/screens/home/HomeScreen.tsx
// import React, { useEffect, useCallback, useRef } from 'react';
// import {
//   View, Text, StyleSheet, ScrollView,
//   TouchableOpacity, RefreshControl,
//   StatusBar, ActivityIndicator, Animated,
//   Dimensions,
// } from 'react-native';
// import { Ionicons }       from '@expo/vector-icons';
// import { LinearGradient } from 'expo-linear-gradient';
// import { useNavigation }  from '@react-navigation/native';
// import { useAppDispatch, useAppSelector } from '../../store/store';
// import { fetchLevels }    from '../../store/slices/levelsSlice';
// import { Colors }         from '../../theme/colors';
// import { Level }          from '../../types/level.types';
// import LevelCard          from '../../components/levels/LevelCard';

// const { width } = Dimensions.get('window');

// // ── Nuage flottant ────────────────────────────────
// // Les nuages sont rendus HORS du LinearGradient pour éviter
// // les problèmes de clipping avec overflow:hidden
// function Cloud({
//   y, size, duration, opacity, delay,
// }: {
//   y: number; size: number; duration: number; opacity: number; delay: number;
// }) {
//   const anim = useRef(new Animated.Value(-size * 3)).current;

//   useEffect(() => {
//     const loop = () => {
//       anim.setValue(-size * 3);
//       Animated.timing(anim, {
//         toValue:         width + size * 3,
//         duration,
//         useNativeDriver: true,
//       }).start(loop);
//     };
//     const t = setTimeout(loop, delay);
//     return () => clearTimeout(t);
//   }, []);

//   return (
//     <Animated.View
//       pointerEvents="none"
//       style={{
//         position:  'absolute',
//         top:       y,
//         left:      0,
//         width:     width,
//         zIndex:    5,
//         opacity,
//         transform: [{ translateX: anim }],
//       }}
//     >
//       {/* Corps principal */}
//       <View style={{
//         width:           size * 2.4,
//         height:          size * 0.65,
//         backgroundColor: 'rgba(255,255,255,0.9)',
//         borderRadius:    size * 0.35,
//         position:        'absolute',
//         bottom:          0,
//         left:            0,
//       }} />
//       {/* Bosse gauche */}
//       <View style={{
//         width:           size * 0.85,
//         height:          size * 0.85,
//         backgroundColor: 'rgba(255,255,255,0.9)',
//         borderRadius:    size * 0.43,
//         position:        'absolute',
//         bottom:          size * 0.28,
//         left:            size * 0.28,
//       }} />
//       {/* Bosse droite */}
//       <View style={{
//         width:           size * 1.1,
//         height:          size * 1.1,
//         backgroundColor: 'rgba(255,255,255,0.9)',
//         borderRadius:    size * 0.55,
//         position:        'absolute',
//         bottom:          size * 0.28,
//         left:            size * 0.85,
//       }} />
//       {/* Spacer pour la hauteur */}
//       <View style={{ width: size * 2.4, height: size * 1.1 }} />
//     </Animated.View>
//   );
// }

// // ── Screen ────────────────────────────────────────
// export default function HomeScreen() {
//   const navigation = useNavigation<any>();
//   const dispatch   = useAppDispatch();
//   const { user }   = useAppSelector((s) => s.auth);
//   const { levels, isLoading, error } = useAppSelector((s) => s.levels);

//   const load = useCallback(() => { dispatch(fetchLevels()); }, [dispatch]);
//   useEffect(() => { load(); }, []);

//   const activeLevel = levels.find(
//     (l: Level) => (l.progressPercentage ?? 0) < 100 && (l.isUnlocked ?? true)
//   );
//   const dailyChallenge = activeLevel ?? levels[0];

//   const totalDictations = levels.reduce(
//     (acc: number, l: Level) => acc + (l.totalDictations ?? 0), 0
//   );
//   const doneDictations = levels.reduce(
//     (acc: number, l: Level) => acc + (l.dictationsCompleted ?? 0), 0
//   );
//   const globalPct = totalDictations > 0
//     ? Math.round((doneDictations / totalDictations) * 100)
//     : 0;

//   return (
//     <View style={styles.container}>
//       <StatusBar barStyle="light-content" />

//       {/* ── Wrapper header — position relative pour les nuages absolus ── */}
//       <View style={styles.headerWrapper}>

//         {/* ── Gradient ── */}
//         <LinearGradient
//           colors={['#4A90E2', '#357ABD', '#2868A9']}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={styles.header}
//         >
//           {/* Top : avatar + bonjour | coins */}
//           <View style={styles.headerTop}>
//             <View style={styles.greetingBlock}>
//               <View style={styles.avatarCircle}>
//                 <Text style={styles.avatarText}>
//                   {user?.username?.[0]?.toUpperCase() ?? '?'}
//                 </Text>
//               </View>
//               <Text style={styles.hiText}>
//                 Bonjour, {user?.username} 👋
//               </Text>
//             </View>
//             <View style={styles.coinBadge}>
//               <Text style={styles.coinEmoji}>🪙</Text>
//               <Text style={styles.coinText}>{user?.coins ?? 0}</Text>
//             </View>
//           </View>

//           {/* Grand titre */}
//           <Text style={styles.bigTitle}>Apprenons Ensemble !</Text>

//           {/* Streak */}
//           {(user?.streakDays ?? 0) > 0 && (
//             <View style={styles.streakBanner}>
//               <Text style={styles.streakEmoji}>🔥</Text>
//               <Text style={styles.streakText}>
//                 {user?.streakDays} jour{(user?.streakDays ?? 0) > 1 ? 's' : ''} · Continue !
//               </Text>
//             </View>
//           )}

//           {/* Carte progression */}
//           {!isLoading && levels.length > 0 && (
//             <View style={styles.progressCard}>
//               <View style={styles.statsRow}>

//                 <View style={styles.statItem}>
//                   <View style={[styles.statIconBox, { backgroundColor: '#EEF4FF' }]}>
//                     <Ionicons name="layers-outline" size={16} color={Colors.primary} />
//                   </View>
//                   <View>
//                     <Text style={styles.statValue}>
//                       {levels.filter((l: Level) => (l.progressPercentage ?? 0) >= 100).length}
//                       <Text style={styles.statTotal}>/{levels.length}</Text>
//                     </Text>
//                     <Text style={styles.statLabel}>Niveaux</Text>
//                   </View>
//                 </View>

//                 <View style={styles.statDivider} />

//                 <View style={styles.statItem}>
//                   <View style={[styles.statIconBox, { backgroundColor: '#FFF3E0' }]}>
//                     <Ionicons name="document-text-outline" size={16} color="#FF9800" />
//                   </View>
//                   <View>
//                     <Text style={styles.statValue}>
//                       {doneDictations}
//                       <Text style={styles.statTotal}>/{totalDictations}</Text>
//                     </Text>
//                     <Text style={styles.statLabel}>Dictées</Text>
//                   </View>
//                 </View>

//                 <View style={styles.statDivider} />

//                 <View style={styles.statItem}>
//                   <View style={[styles.statIconBox, { backgroundColor: '#FFFDE7' }]}>
//                     <Ionicons name="flash" size={16} color="#FFB300" />
//                   </View>
//                   <View>
//                     <Text style={styles.statValue}>{user?.totalXp ?? 0}</Text>
//                     <Text style={styles.statLabel}>XP total</Text>
//                   </View>
//                 </View>

//               </View>

//               {/* Barre de progression */}
//               <View style={styles.barRow}>
//                 <View style={styles.barBg}>
//                   <View style={[styles.barFill, { width: `${globalPct}%` }]}>
//                     <LinearGradient
//                       colors={['#4A90E2', '#50C878']}
//                       start={{ x: 0, y: 0 }}
//                       end={{ x: 1, y: 0 }}
//                       style={StyleSheet.absoluteFill}
//                     />
//                   </View>
//                 </View>
//                 <Text style={styles.barPct}>{globalPct}%</Text>
//               </View>
//             </View>
//           )}
//         </LinearGradient>

//         {/* ✅ Nuages rendus DANS le wrapper mais HORS du gradient
//             → pas de clipping, position absolute par rapport au wrapper */}
//         <Cloud y={62}  size={28} duration={22000} opacity={0.25} delay={0}     />
//         <Cloud y={88}  size={20} duration={30000} opacity={0.18} delay={8000}  />
//         <Cloud y={108} size={16} duration={26000} opacity={0.20} delay={3000}  />
//         <Cloud y={72}  size={22} duration={35000} opacity={0.15} delay={15000} />

//       </View>

//       {/* ── Scroll ── */}
//       <ScrollView
//         style={styles.scroll}
//         contentContainerStyle={styles.scrollContent}
//         refreshControl={
//           <RefreshControl
//             refreshing={isLoading}
//             onRefresh={load}
//             colors={[Colors.primary]}
//           />
//         }
//         showsVerticalScrollIndicator={false}
//       >
//         {/* Défi du jour */}
//         {dailyChallenge && !isLoading && (
//           <View style={styles.section}>
//             <Text style={styles.sectionTitle}>Défi du jour</Text>
//             <TouchableOpacity
//               activeOpacity={0.85}
//               onPress={() =>
//                 navigation.navigate('LevelDetail', {
//                   levelId: dailyChallenge.levelId,
//                   level:   dailyChallenge,
//                 })
//               }
//               style={styles.dailyCard}
//             >
//               <View style={styles.dailyIconBox}>
//                 <Text style={styles.dailyIconEmoji}>⚡</Text>
//               </View>
//               <View style={styles.dailyContent}>
//                 <Text style={styles.dailyTitle}>Dictée surprise</Text>
//                 <Text style={styles.dailyRewards}>
//                   +{Math.round((dailyChallenge.totalDictations ?? 3) * 20)} XP
//                   {'  ·  '}
//                   +{Math.round((dailyChallenge.totalDictations ?? 3) * 5)} pièces bonus
//                 </Text>
//               </View>
//               <View style={styles.dailyArrow}>
//                 <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
//               </View>
//             </TouchableOpacity>
//           </View>
//         )}

//         {/* Niveaux */}
//         <View style={styles.section}>
//           <Text style={styles.sectionTitle}>📚 Niveaux</Text>

//           {isLoading && levels.length === 0 && (
//             <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 32 }} />
//           )}

//           {error && (
//             <View style={styles.errorBox}>
//               <Ionicons name="wifi-outline" size={32} color={Colors.error} />
//               <Text style={styles.errorText}>{error}</Text>
//               <TouchableOpacity style={styles.retryBtn} onPress={load}>
//                 <Text style={styles.retryText}>Réessayer</Text>
//               </TouchableOpacity>
//             </View>
//           )}

//           <View style={styles.levelList}>
//             {levels.map((level: Level) => (
//               <LevelCard
//                 key={level.levelId}
//                 level={level}
//                 userXp={user?.totalXp ?? 0}
//                 onPress={() =>
//                   navigation.navigate('LevelDetail', {
//                     levelId: level.levelId,
//                     level,
//                   })
//                 }
//               />
//             ))}
//           </View>
//         </View>

//         <View style={{ height: 100 }} />
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: Colors.background },

//   // ✅ Wrapper relatif — les nuages se positionnent par rapport à lui
//   headerWrapper: {
//     position: 'relative',
//     width:    width,
//   },

//   // ── Header ──
//   header: {
//     paddingTop:        58,
//     paddingHorizontal: 0,
//     paddingBottom:     0,
//     gap:               10,
//     // Pas de overflow:hidden ici → les nuages ne sont plus dedans
//   },

//   // Top bar
//   headerTop: {
//     flexDirection:     'row',
//     alignItems:        'center',
//     justifyContent:    'space-between',
//     zIndex:            10,
//     paddingHorizontal: 20,
//   },
//   greetingBlock: {
//     flex:          1,
//     flexDirection: 'row',
//     alignItems:    'center',
//     gap:           10,
//   },
//   avatarCircle: {
//     width:           40,
//     height:          40,
//     borderRadius:    20,
//     backgroundColor: 'rgba(255,255,255,0.25)',
//     borderWidth:     2,
//     borderColor:     'rgba(255,255,255,0.5)',
//     justifyContent:  'center',
//     alignItems:      'center',
//   },
//   avatarText: {
//     fontSize:   16,
//     fontWeight: '800',
//     color:      '#fff',
//   },
//   hiText: {
//     fontSize:   14,
//     color:      'rgba(255,255,255,0.95)',
//     fontWeight: '600',
//   },
//   coinBadge: {
//     flexDirection:     'row',
//     alignItems:        'center',
//     gap:               5,
//     backgroundColor:   'rgba(255,255,255,0.2)',
//     paddingHorizontal: 10,
//     paddingVertical:   6,
//     borderRadius:      20,
//   },
//   coinEmoji: { fontSize: 13 },
//   coinText: {
//     color:      '#fff',
//     fontWeight: '700',
//     fontSize:   13,
//   },

//   // Grand titre
//   bigTitle: {
//     fontSize:          30,
//     fontWeight:        '900',
//     color:             '#fff',
//     letterSpacing:     -0.5,
//     paddingHorizontal: 20,
//     zIndex:            10,
//     marginTop: 10,
//   },

//   // Streak
//   streakBanner: {
//     flexDirection:     'row',
//     alignItems:        'center',
//     gap:               6,
//     backgroundColor:   'rgba(255,255,255,0.18)',
//     paddingHorizontal: 12,
//     paddingVertical:   6,
//     borderRadius:      20,
//     alignSelf:         'flex-start',
//     marginHorizontal:  20,
//     zIndex:            10,
//   },
//   streakEmoji: { fontSize: 14 },
//   streakText: {
//     fontSize:   12,
//     color:      '#fff',
//     fontWeight: '600',
//   },

//   // ── Carte progression ──
//   progressCard: {
//     backgroundColor:         Colors.background,
//     borderTopLeftRadius:     28,
//     borderTopRightRadius:    28,
//     borderBottomLeftRadius:  0,
//     borderBottomRightRadius: 0,
//     padding:                 20,
//     paddingBottom:           25,
//     gap:                     14,
//     // zIndex:                  10,
//     marginTop:               20,
//     // shadowColor:             '#000',
//     // shadowOffset:            { width: 0, height: -3 },
//     // shadowOpacity:           0.08,
//     // shadowRadius:            10,
//     // elevation:               8,
//   },
//   statsRow: {
//     flexDirection: 'row',
//     alignItems:    'center',
//   },
//   statItem: {
//     flex:          1,
//     flexDirection: 'row',
//     alignItems:    'center',
//     gap:           8,
//   },
//   statIconBox: {
//     width:          36,
//     height:         36,
//     borderRadius:   11,
//     justifyContent: 'center',
//     alignItems:     'center',
//   },
//   statValue: {
//     fontSize:   15,
//     fontWeight: '800',
//     color:      Colors.textPrimary,
//   },
//   statTotal: {
//     fontSize:   12,
//     fontWeight: '500',
//     color:      Colors.textSecondary,
//   },
//   statLabel: {
//     fontSize:  11,
//     color:     Colors.textSecondary,
//     marginTop: 1,
//   },
//   statDivider: {
//     width:            1,
//     height:           32,
//     backgroundColor:  Colors.border,
//     marginHorizontal: 4,
//   },
//   barRow: {
//     flexDirection: 'row',
//     alignItems:    'center',
//     gap:           10,
//   },
//   barBg: {
//     flex:            1,
//     height:          8,
//     backgroundColor: Colors.inputBackground,
//     borderRadius:    4,
//     overflow:        'hidden',
//   },
//   barFill: {
//     height:       8,
//     borderRadius: 4,
//     overflow:     'hidden',
//   },
//   barPct: {
//     fontSize:   13,
//     fontWeight: '800',
//     color:      Colors.primary,
//     minWidth:   34,
//     textAlign:  'right',
//   },

//   // ── Scroll ──
//   scroll:        { flex: 1 },
//   scrollContent: { padding: 16, paddingTop: 16, gap: 16 },

//   // ── Sections ──
//   section:      { gap: 10 },
//   sectionTitle: {
//     fontSize:   17,
//     fontWeight: '700',
//     color:      Colors.textPrimary,
//     marginLeft: 2,
//   },

//   // ── Défi du jour ──
//   dailyCard: {
//     flexDirection:   'row',
//     alignItems:      'center',
//     backgroundColor: Colors.cardBackground,
//     borderRadius:    16,
//     padding:         16,
//     gap:             14,
//     borderWidth:     1,
//     borderColor:     Colors.border,
//     shadowColor:     '#000',
//     shadowOffset:    { width: 0, height: 2 },
//     shadowOpacity:   0.06,
//     shadowRadius:    8,
//     elevation:       3,
//   },
//   dailyIconBox: {
//     width:           48,
//     height:          48,
//     borderRadius:    14,
//     backgroundColor: '#FFF8E1',
//     justifyContent:  'center',
//     alignItems:      'center',
//   },
//   dailyIconEmoji: { fontSize: 24 },
//   dailyContent:   { flex: 1, gap: 4 },
//   dailyTitle: {
//     fontSize:   15,
//     fontWeight: '700',
//     color:      Colors.textPrimary,
//   },
//   dailyRewards: {
//     fontSize: 12,
//     color:    Colors.textSecondary,
//   },
//   dailyArrow: {
//     width:           32,
//     height:          32,
//     borderRadius:    10,
//     backgroundColor: Colors.primary + '15',
//     justifyContent:  'center',
//     alignItems:      'center',
//   },

//   // ── Niveaux ──
//   levelList: { gap: 10 },

//   // ── Erreur ──
//   errorBox: {
//     backgroundColor: '#FFEBEE',
//     borderRadius:    14,
//     padding:         24,
//     alignItems:      'center',
//     gap:             10,
//   },
//   errorText: {
//     color:     Colors.error,
//     fontSize:  14,
//     textAlign: 'center',
//   },
//   retryBtn: {
//     backgroundColor:   Colors.primary,
//     paddingHorizontal: 20,
//     paddingVertical:   10,
//     borderRadius:      10,
//   },
//   retryText: {
//     color:      '#fff',
//     fontWeight: '700',
//     fontSize:   14,
//   },
// });



// src/screens/home/HomeScreen.tsx
import React, { useEffect, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, RefreshControl,
  StatusBar, ActivityIndicator, Animated,
  Dimensions,
} from 'react-native';
import { Ionicons }       from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation }  from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { fetchLevels }    from '../../store/slices/levelsSlice';
import { Colors }         from '../../theme/colors';
import { Level }          from '../../types/level.types';
import LevelCard          from '../../components/levels/LevelCard';

const { width } = Dimensions.get('window');

// ── Nuage flottant ────────────────────────────────
function Cloud({
  y, size, duration, opacity, delay,
}: {
  y: number; size: number; duration: number; opacity: number; delay: number;
}) {
  const anim = useRef(new Animated.Value(-size * 3)).current;

  useEffect(() => {
    const loop = () => {
      anim.setValue(-size * 3);
      Animated.timing(anim, {
        toValue:         width + size * 3,
        duration,
        useNativeDriver: true,
      }).start(() => loop()); // ✅ callback explicite = boucle vraiment infinie
    };
    const t = setTimeout(loop, delay);
    return () => {
      clearTimeout(t);
      anim.stopAnimation(); // ✅ nettoyage propre au démontage
    };
  }, []);

  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position:  'absolute',
        top:       y,
        left:      0,
        // ✅ PAS de width ici — pas de clipping, défile librement à l'infini
        zIndex:    5,
        opacity,
        transform: [{ translateX: anim }],
      }}
    >
      {/* Corps principal */}
      <View style={{
        width:           size * 2.4,
        height:          size * 0.65,
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius:    size * 0.35,
        position:        'absolute',
        bottom:          0,
        left:            0,
      }} />
      {/* Bosse gauche */}
      <View style={{
        width:           size * 0.85,
        height:          size * 0.85,
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius:    size * 0.43,
        position:        'absolute',
        bottom:          size * 0.28,
        left:            size * 0.28,
      }} />
      {/* Bosse droite */}
      <View style={{
        width:           size * 1.1,
        height:          size * 1.1,
        backgroundColor: 'rgba(255,255,255,0.9)',
        borderRadius:    size * 0.55,
        position:        'absolute',
        bottom:          size * 0.28,
        left:            size * 0.85,
      }} />
      {/* Spacer pour la hauteur */}
      <View style={{ width: size * 2.4, height: size * 1.1 }} />
    </Animated.View>
  );
}

// ── Screen ────────────────────────────────────────
export default function HomeScreen() {
  const navigation = useNavigation<any>();
  const dispatch   = useAppDispatch();
  const { user }   = useAppSelector((s) => s.auth);
  const { levels, isLoading, error } = useAppSelector((s) => s.levels);

  const load = useCallback(() => { dispatch(fetchLevels()); }, [dispatch]);
  useEffect(() => { load(); }, []);

  const activeLevel = levels.find(
    (l: Level) => (l.progressPercentage ?? 0) < 100 && (l.isUnlocked ?? true)
  );
  const dailyChallenge = activeLevel ?? levels[0];

  const totalDictations = levels.reduce(
    (acc: number, l: Level) => acc + (l.totalDictations ?? 0), 0
  );
  const doneDictations = levels.reduce(
    (acc: number, l: Level) => acc + (l.dictationsCompleted ?? 0), 0
  );
  const globalPct = totalDictations > 0
    ? Math.round((doneDictations / totalDictations) * 100)
    : 0;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* ── Wrapper header — position relative pour les nuages absolus ── */}
      <View style={styles.headerWrapper}>

        {/* ── Gradient ── */}
        <LinearGradient
          colors={['#4A90E2', '#357ABD', '#2868A9']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          {/* Top : avatar + bonjour | coins */}
          <View style={styles.headerTop}>
            <View style={styles.greetingBlock}>
              <View style={styles.avatarCircle}>
                <Text style={styles.avatarText}>
                  {user?.username?.[0]?.toUpperCase() ?? '?'}
                </Text>
              </View>
              <Text style={styles.hiText}>
                Bonjour, {user?.username} 👋
              </Text>
            </View>
            <View style={styles.coinBadge}>
              <Text style={styles.coinEmoji}>🪙</Text>
              <Text style={styles.coinText}>{user?.coins ?? 0}</Text>
            </View>
          </View>

          {/* Grand titre */}
          <Text style={styles.bigTitle}>Apprenons Ensemble !</Text>

          {/* Streak */}
          {(user?.streakDays ?? 0) > 0 && (
            <View style={styles.streakBanner}>
              <Text style={styles.streakEmoji}>🔥</Text>
              <Text style={styles.streakText}>
                {user?.streakDays} jour{(user?.streakDays ?? 0) > 1 ? 's' : ''} · Continue !
              </Text>
            </View>
          )}

          {/* Carte progression */}
          {!isLoading && levels.length > 0 && (
            <View style={styles.progressCard}>
              <View style={styles.statsRow}>

                <View style={styles.statItem}>
                  <View style={[styles.statIconBox, { backgroundColor: '#EEF4FF' }]}>
                    <Ionicons name="layers-outline" size={16} color={Colors.primary} />
                  </View>
                  <View>
                    <Text style={styles.statValue}>
                      {levels.filter((l: Level) => (l.progressPercentage ?? 0) >= 100).length}
                      <Text style={styles.statTotal}>/{levels.length}</Text>
                    </Text>
                    <Text style={styles.statLabel}>Niveaux</Text>
                  </View>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <View style={[styles.statIconBox, { backgroundColor: '#FFF3E0' }]}>
                    <Ionicons name="document-text-outline" size={16} color="#FF9800" />
                  </View>
                  <View>
                    <Text style={styles.statValue}>
                      {doneDictations}
                      <Text style={styles.statTotal}>/{totalDictations}</Text>
                    </Text>
                    <Text style={styles.statLabel}>Dictées</Text>
                  </View>
                </View>

                <View style={styles.statDivider} />

                <View style={styles.statItem}>
                  <View style={[styles.statIconBox, { backgroundColor: '#FFFDE7' }]}>
                    <Ionicons name="flash" size={16} color="#FFB300" />
                  </View>
                  <View>
                    <Text style={styles.statValue}>{user?.totalXp ?? 0}</Text>
                    <Text style={styles.statLabel}>XP total</Text>
                  </View>
                </View>

              </View>

              {/* Barre de progression */}
              <View style={styles.barRow}>
                <View style={styles.barBg}>
                  <View style={[styles.barFill, { width: `${globalPct}%` }]}>
                    <LinearGradient
                      colors={['#4A90E2', '#50C878']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 0 }}
                      style={StyleSheet.absoluteFill}
                    />
                  </View>
                </View>
                <Text style={styles.barPct}>{globalPct}%</Text>
              </View>
            </View>
          )}
        </LinearGradient>
        {/* <Cloud y={62}  size={28} duration={22000} opacity={0.25} delay={0}     />
        <Cloud y={88}  size={20} duration={30000} opacity={0.18} delay={8000}  />
        <Cloud y={108} size={16} duration={26000} opacity={0.20} delay={3000}  />
        <Cloud y={72}  size={22} duration={35000} opacity={0.15} delay={15000} /> */}
         <Cloud y={55}  size={45} duration={22000} opacity={0.50} delay={0}     />
         <Cloud y={85}  size={32} duration={30000} opacity={0.40} delay={8000}  />
         <Cloud y={110} size={26} duration={26000} opacity={0.45} delay={3000}  />
         <Cloud y={68}  size={36} duration={35000} opacity={0.35} delay={15000} />

      </View>

      {/* ── Scroll ── */}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isLoading}
            onRefresh={load}
            colors={[Colors.primary]}
          />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Défi du jour */}
        {dailyChallenge && !isLoading && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Défi du jour</Text>
            <TouchableOpacity
              activeOpacity={0.85}
              onPress={() =>
                navigation.navigate('LevelDetail', {
                  levelId: dailyChallenge.levelId,
                  level:   dailyChallenge,
                })
              }
              style={styles.dailyCard}
            >
              <View style={styles.dailyIconBox}>
                <Text style={styles.dailyIconEmoji}>⚡</Text>
              </View>
              <View style={styles.dailyContent}>
                <Text style={styles.dailyTitle}>Dictée surprise</Text>
                <Text style={styles.dailyRewards}>
                  +{Math.round((dailyChallenge.totalDictations ?? 3) * 20)} XP
                  {'  ·  '}
                  +{Math.round((dailyChallenge.totalDictations ?? 3) * 5)} pièces bonus
                </Text>
              </View>
              <View style={styles.dailyArrow}>
                <Ionicons name="chevron-forward" size={18} color={Colors.primary} />
              </View>
            </TouchableOpacity>
          </View>
        )}

        {/* Niveaux */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📚 Niveaux</Text>

          {isLoading && levels.length === 0 && (
            <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 32 }} />
          )}

          {error && (
            <View style={styles.errorBox}>
              <Ionicons name="wifi-outline" size={32} color={Colors.error} />
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity style={styles.retryBtn} onPress={load}>
                <Text style={styles.retryText}>Réessayer</Text>
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.levelList}>
            {levels.map((level: Level) => (
              <LevelCard
                key={level.levelId}
                level={level}
                userXp={user?.totalXp ?? 0}
                onPress={() =>
                  navigation.navigate('LevelDetail', {
                    levelId: level.levelId,
                    level,
                  })
                }
              />
            ))}
          </View>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },

  // ✅ Wrapper relatif — nuages absolus par rapport à lui
  headerWrapper: {
    position: 'relative',
    width:    width,
  },

  // ── Header ──
  header: {
    paddingTop:        58,
    paddingHorizontal: 0,
    paddingBottom:     0,
    gap:               10,
  },

  // Top bar
  headerTop: {
    flexDirection:     'row',
    alignItems:        'center',
    justifyContent:    'space-between',
    zIndex:            10,
    paddingHorizontal: 20,
  },
  greetingBlock: {
    flex:          1,
    flexDirection: 'row',
    alignItems:    'center',
    gap:           10,
  },
  avatarCircle: {
    width:           40,
    height:          40,
    borderRadius:    20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderWidth:     2,
    borderColor:     'rgba(255,255,255,0.5)',
    justifyContent:  'center',
    alignItems:      'center',
  },
  avatarText: {
    fontSize:   16,
    fontWeight: '800',
    color:      '#fff',
  },
  hiText: {
    fontSize:   14,
    color:      'rgba(255,255,255,0.95)',
    fontWeight: '600',
  },
  coinBadge: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               5,
    backgroundColor:   'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical:   6,
    borderRadius:      20,
  },
  coinEmoji: { fontSize: 13 },
  coinText: {
    color:      '#fff',
    fontWeight: '700',
    fontSize:   13,
  },

  // Grand titre
  bigTitle: {
    fontSize:          30,
    fontWeight:        '900',
    color:             '#fff',
    letterSpacing:     -0.5,
    paddingHorizontal: 20,
    zIndex:            10,
    marginTop:         10,
  },

  // Streak
  streakBanner: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               6,
    backgroundColor:   'rgba(255,255,255,0.18)',
    paddingHorizontal: 12,
    paddingVertical:   6,
    borderRadius:      20,
    alignSelf:         'flex-start',
    marginHorizontal:  20,
    zIndex:            10,
  },
  streakEmoji: { fontSize: 14 },
  streakText: {
    fontSize:   12,
    color:      '#fff',
    fontWeight: '600',
  },

  // ── Carte progression ──
  progressCard: {
    backgroundColor:         Colors.background,
    borderTopLeftRadius:     28,
    borderTopRightRadius:    28,
    borderBottomLeftRadius:  0,
    borderBottomRightRadius: 0,
    padding:                 20,
    paddingBottom:           25,
    gap:                     14,
    marginTop:               20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems:    'center',
  },
  statItem: {
    flex:          1,
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  statIconBox: {
    width:          36,
    height:         36,
    borderRadius:   11,
    justifyContent: 'center',
    alignItems:     'center',
  },
  statValue: {
    fontSize:   15,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },
  statTotal: {
    fontSize:   12,
    fontWeight: '500',
    color:      Colors.textSecondary,
  },
  statLabel: {
    fontSize:  11,
    color:     Colors.textSecondary,
    marginTop: 1,
  },
  statDivider: {
    width:            1,
    height:           32,
    backgroundColor:  Colors.border,
    marginHorizontal: 4,
  },
  barRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           10,
  },
  barBg: {
    flex:            1,
    height:          8,
    backgroundColor: Colors.inputBackground,
    borderRadius:    4,
    overflow:        'hidden',
  },
  barFill: {
    height:       8,
    borderRadius: 4,
    overflow:     'hidden',
  },
  barPct: {
    fontSize:   13,
    fontWeight: '800',
    color:      Colors.primary,
    minWidth:   34,
    textAlign:  'right',
  },

  // ── Scroll ──
  scroll:        { flex: 1 },
  scrollContent: { padding: 16, paddingTop: 16, gap: 16 },

  // ── Sections ──
  section:      { gap: 10 },
  sectionTitle: {
    fontSize:   17,
    fontWeight: '700',
    color:      Colors.textPrimary,
    marginLeft: 2,
  },

  // ── Défi du jour ──
  dailyCard: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: Colors.cardBackground,
    borderRadius:    16,
    padding:         16,
    gap:             14,
    borderWidth:     1,
    borderColor:     Colors.border,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: 2 },
    shadowOpacity:   0.06,
    shadowRadius:    8,
    elevation:       3,
  },
  dailyIconBox: {
    width:           48,
    height:          48,
    borderRadius:    14,
    backgroundColor: '#FFF8E1',
    justifyContent:  'center',
    alignItems:      'center',
  },
  dailyIconEmoji: { fontSize: 24 },
  dailyContent:   { flex: 1, gap: 4 },
  dailyTitle: {
    fontSize:   15,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  dailyRewards: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },
  dailyArrow: {
    width:           32,
    height:          32,
    borderRadius:    10,
    backgroundColor: Colors.primary + '15',
    justifyContent:  'center',
    alignItems:      'center',
  },

  // ── Niveaux ──
  levelList: { gap: 10 },

  // ── Erreur ──
  errorBox: {
    backgroundColor: '#FFEBEE',
    borderRadius:    14,
    padding:         24,
    alignItems:      'center',
    gap:             10,
  },
  errorText: {
    color:     Colors.error,
    fontSize:  14,
    textAlign: 'center',
  },
  retryBtn: {
    backgroundColor:   Colors.primary,
    paddingHorizontal: 20,
    paddingVertical:   10,
    borderRadius:      10,
  },
  retryText: {
    color:      '#fff',
    fontWeight: '700',
    fontSize:   14,
  },
});