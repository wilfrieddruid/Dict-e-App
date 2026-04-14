// // src/components/levels/LevelCard.tsx
// import React, { useRef } from 'react';
// import {
//   View, Text, StyleSheet, TouchableOpacity,
//   Animated, Dimensions,
// } from 'react-native';
// import { Ionicons }       from '@expo/vector-icons';
// import { LinearGradient } from 'expo-linear-gradient';
// import { Level }          from '../../types/level.types';
// import { Colors }         from '../../theme/colors';

// const { width } = Dimensions.get('window');
// const CARD_W    = (width - 20 * 2 - 12) / 2;

// interface Props {
//   level:   Level;
//   userXp:  number;
//   onPress: () => void;
// }

// const GRADIENTS: Record<string, [string, string]> = {
//   beginner:     ['#4CAF50', '#2E7D32'],
//   intermediate: ['#FF9800', '#E65100'],
//   advanced:     ['#9C27B0', '#4A148C'],
//   expert:       ['#F44336', '#B71C1C'],
// };

// const ICONS: Record<string, string> = {
//   beginner:     'leaf-outline',
//   intermediate: 'flame-outline',
//   advanced:     'planet-outline',
//   expert:       'skull-outline',
// };

// export default function LevelCard({ level, userXp, onPress }: Props) {
//   const scaleAnim = useRef(new Animated.Value(1)).current;

//   const isLocked   = userXp < (level.xpRequired ?? 0);
//   const progress   = Math.min(
//     100,
//     level.xpRequired > 0
//       ? Math.round((level.progressPercentage ?? 0))
//       : 0,
//   );
//   const isComplete = (level.progressPercentage ?? 0) >= 100;

//   const [c1, c2] = GRADIENTS[level.difficulty] ?? ['#4A90E2', '#357ABD'];
//   const icon      = ICONS[level.difficulty]     ?? 'school-outline';

//   const handlePressIn = () => {
//     Animated.spring(scaleAnim, {
//       toValue:         0.96,
//       useNativeDriver: true,
//       speed:           50,
//     }).start();
//   };

//   const handlePressOut = () => {
//     Animated.spring(scaleAnim, {
//       toValue:         1,
//       useNativeDriver: true,
//       speed:           20,
//     }).start();
//   };

//   return (
//     <Animated.View style={[
//       styles.wrapper,
//       { transform: [{ scale: scaleAnim }] },
//     ]}>
//       <TouchableOpacity
//         onPress={isLocked ? undefined : onPress}
//         onPressIn={handlePressIn}
//         onPressOut={handlePressOut}
//         activeOpacity={1}
//         style={styles.touchable}
//       >
//         <LinearGradient
//           colors={isLocked ? ['#9E9E9E', '#616161'] : [c1, c2]}
//           start={{ x: 0, y: 0 }}
//           end={{ x: 1, y: 1 }}
//           style={styles.card}
//         >
//           {/* Cercle décoratif en arrière-plan */}
//           <View style={styles.decorCircle} />

//           {/* Badge complété */}
//           {isComplete && (
//             <View style={styles.completeBadge}>
//               <Ionicons name="checkmark-circle" size={16} color="#fff" />
//             </View>
//           )}

//           {/* Icône */}
//           <View style={styles.iconContainer}>
//             {isLocked
//               ? <Ionicons name="lock-closed" size={28} color="rgba(255,255,255,0.7)" />
//               : <Ionicons name={icon as any} size={28} color="#fff" />
//             }
//           </View>

//           {/* Nom */}
//           <Text style={styles.levelName} numberOfLines={1}>
//             {level.levelName}
//           </Text>

//           {/* XP requis si verrouillé */}
//           {isLocked ? (
//             <View style={styles.xpRequired}>
//               <Ionicons name="flash" size={11} color="rgba(255,255,255,0.8)" />
//               <Text style={styles.xpRequiredText}>
//                 {level.xpRequired} XP requis
//               </Text>
//             </View>
//           ) : (
//             <>
//               {/* Barre de progression */}
//               <View style={styles.progressContainer}>
//                 <View style={styles.progressBg}>
//                   <View style={[
//                     styles.progressFill,
//                     { width: `${progress}%` },
//                   ]} />
//                 </View>
//                 <Text style={styles.progressText}>{progress}%</Text>
//               </View>

//               {/* Dictées complétées */}
//               <Text style={styles.dictationsCount}>
//                 {level.dictationsCompleted ?? 0}/
//                 {level.totalDictations ?? 0} dictées
//               </Text>
//             </>
//           )}
//         </LinearGradient>
//       </TouchableOpacity>
//     </Animated.View>
//   );
// }

// const styles = StyleSheet.create({
//   wrapper: {
//     width:        CARD_W,
//     borderRadius: 18,
//     shadowColor:  '#000',
//     shadowOffset: { width: 0, height: 6 },
//     shadowOpacity: 0.18,
//     shadowRadius:  12,
//     elevation:     8,
//   },
//   touchable: { borderRadius: 18, overflow: 'hidden' },
//   card: {
//     width:   CARD_W,
//     padding: 16,
//     gap:     8,
//     minHeight: 160,
//     borderRadius: 18,
//     overflow: 'hidden',
//   },

//   // Déco
//   decorCircle: {
//     position:        'absolute',
//     width:           100,
//     height:          100,
//     borderRadius:    50,
//     backgroundColor: 'rgba(255,255,255,0.08)',
//     top:             -30,
//     right:           -30,
//   },

//   // Badge
//   completeBadge: {
//     position:        'absolute',
//     top:             10,
//     right:           10,
//     backgroundColor: 'rgba(255,255,255,0.25)',
//     borderRadius:    12,
//     padding:         4,
//   },

//   // Icône
//   iconContainer: {
//     width:           52,
//     height:          52,
//     borderRadius:    16,
//     backgroundColor: 'rgba(255,255,255,0.2)',
//     justifyContent:  'center',
//     alignItems:      'center',
//     marginBottom:    4,
//   },

//   // Textes
//   levelName: {
//     fontSize:   16,
//     fontWeight: '800',
//     color:      '#fff',
//   },
//   xpRequired: {
//     flexDirection: 'row',
//     alignItems:    'center',
//     gap:           4,
//     marginTop:     4,
//   },
//   xpRequiredText: {
//     fontSize: 11,
//     color:    'rgba(255,255,255,0.75)',
//   },

//   // Progression
//   progressContainer: {
//     gap:       4,
//     marginTop: 4,
//   },
//   progressBg: {
//     height:          6,
//     backgroundColor: 'rgba(255,255,255,0.25)',
//     borderRadius:    3,
//     overflow:        'hidden',
//   },
//   progressFill: {
//     height:          6,
//     backgroundColor: '#fff',
//     borderRadius:    3,
//   },
//   progressText: {
//     fontSize:   11,
//     color:      'rgba(255,255,255,0.9)',
//     fontWeight: '600',
//   },
//   dictationsCount: {
//     fontSize: 11,
//     color:    'rgba(255,255,255,0.75)',
//   },
// });

// src/components/levels/LevelCard.tsx
import React, { useRef } from 'react';
import {
  View, Text, StyleSheet,
  TouchableOpacity, Animated,
} from 'react-native';
import { Ionicons }       from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Level }          from '../../types/level.types';

interface Props {
  level:   Level;
  userXp:  number;
  onPress: () => void;
}

const GRADIENTS: Record<string, [string, string]> = {
  beginner:     ['#4CAF50', '#2E7D32'],
  intermediate: ['#FF9800', '#E65100'],
  advanced:     ['#9C27B0', '#4A148C'],
  expert:       ['#F44336', '#B71C1C'],
};

const ICONS: Record<string, string> = {
  beginner:     'leaf-outline',
  intermediate: 'flame-outline',
  advanced:     'planet-outline',
  expert:       'skull-outline',
};

const DIFF_LABELS: Record<string, string> = {
  beginner:     'Débutant',
  intermediate: 'Intermédiaire',
  advanced:     'Avancé',
  expert:       'Expert',
};

export default function LevelCard({ level, userXp, onPress }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const isLocked   = userXp < (level.xpRequired ?? 0);
  const progress   = Math.min(100, Math.round(level.progressPercentage ?? 0));
  const isComplete = progress >= 100;

  const [c1, c2] = GRADIENTS[level.difficulty] ?? ['#4A90E2', '#357ABD'];
  const icon      = ICONS[level.difficulty]     ?? 'school-outline';
  const diffLabel = DIFF_LABELS[level.difficulty] ?? level.difficulty;

  const onPressIn  = () =>
    Animated.spring(scaleAnim, {
      toValue: 0.97, useNativeDriver: true, speed: 50,
    }).start();

  const onPressOut = () =>
    Animated.spring(scaleAnim, {
      toValue: 1, useNativeDriver: true, speed: 20,
    }).start();

  return (
    <Animated.View style={[
      styles.wrapper,
      { transform: [{ scale: scaleAnim }] },
    ]}>
      <TouchableOpacity
        onPress={isLocked ? undefined : onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
        style={styles.touchable}
      >
        <LinearGradient
          colors={isLocked ? ['#9E9E9E', '#757575'] : [c1, c2]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.card}
        >
          {/* Cercle déco */}
          <View style={styles.decorCircle} />

          {/* Icône */}
          <View style={styles.iconBox}>
            {isLocked
              ? <Ionicons name="lock-closed" size={24} color="rgba(255,255,255,0.8)" />
              : <Ionicons name={icon as any}  size={24} color="#fff" />
            }
          </View>

          {/* Infos */}
          <View style={styles.info}>
            <View style={styles.titleRow}>
              <Text style={styles.levelName}>{level.levelName}</Text>
              {isComplete && (
                <View style={styles.completeBadge}>
                  <Ionicons name="checkmark-circle" size={13} color="#fff" />
                  <Text style={styles.completeText}>Terminé</Text>
                </View>
              )}
            </View>

            <View style={styles.diffBadge}>
              <Text style={styles.diffText}>{diffLabel}</Text>
            </View>

            {isLocked ? (
              <View style={styles.xpRow}>
                <Ionicons name="flash" size={12} color="rgba(255,255,255,0.8)" />
                <Text style={styles.xpText}>{level.xpRequired} XP requis</Text>
              </View>
            ) : (
              <View style={styles.progressContainer}>
                <View style={styles.progressBg}>
                  <View style={[
                    styles.progressFill,
                    { width: `${progress}%` },
                  ]} />
                </View>
                <Text style={styles.progressText}>
                  {level.dictationsCompleted ?? 0}/
                  {level.totalDictations ?? 0} · {progress}%
                </Text>
              </View>
            )}
          </View>

          {/* Bouton play rond blanc */}
          {!isLocked && (
            <View style={styles.playBtn}>
              <Ionicons
                name={isComplete ? 'refresh' : 'play'}
                size={18}
                color={c1}
              />
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // wrapper: {
  //   width:         '100%',
  //   borderRadius:  18,
  //   shadowColor:   '#000',
  //   shadowOffset:  { width: 0, height: 6 },
  //   shadowOpacity: 0.20,
  //   shadowRadius:  12,
  //   elevation:     8,
  // },
  wrapper: {
  width:         '100%',
  borderRadius:  16,
  shadowColor:   '#000',
  shadowOffset:  { width: 0, height: 2 },
  shadowOpacity: 0.06,
  shadowRadius:  8,
  elevation:     3,
},
  // touchable: { borderRadius: 20, overflow: 'hidden' },
  touchable: { borderRadius: 16, overflow: 'hidden' },

  // card: {
  //   flexDirection: 'row',
  //   alignItems:    'center',
  //   padding:       15,
  //   gap:           16,
  //   minHeight:     100,
  //   borderRadius:  18,
  //   overflow:      'hidden',
  // },
  card: {
  flexDirection: 'row',
  alignItems:    'center',
  padding:       16,
  gap:           14,
  borderRadius:  16,
  overflow:      'hidden',
},

  decorCircle: {
    position:        'absolute',
    width:           130,
    height:          130,
    borderRadius:    65,
    backgroundColor: 'rgba(255,255,255,0.08)',
    right:           -30,
    top:             -50,
  },

  iconBox: {
    width:           50,
    height:          50,
    borderRadius:    14,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent:  'center',
    alignItems:      'center',
  },

  info:     { flex: 1, gap: 5 },
  titleRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
    flexWrap:      'wrap',
  },
  levelName: {
    fontSize:   17,
    fontWeight: '800',
    color:      '#fff',
  },
  completeBadge: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               3,
    backgroundColor:   'rgba(255,255,255,0.25)',
    paddingHorizontal: 7,
    paddingVertical:   3,
    borderRadius:      10,
  },
  completeText: {
    fontSize:   10,
    fontWeight: '700',
    color:      '#fff',
  },
  diffBadge: {
    backgroundColor:   'rgba(255,255,255,0.2)',
    paddingHorizontal: 9,
    paddingVertical:   3,
    borderRadius:      20,
    alignSelf:         'flex-start',
  },
  diffText: {
    fontSize:   11,
    fontWeight: '700',
    color:      'rgba(255,255,255,0.9)',
  },
  xpRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           4,
    marginTop:     2,
  },
  xpText: {
    fontSize: 12,
    color:    'rgba(255,255,255,0.8)',
  },
  progressContainer: { gap: 4, marginTop: 2 },
  progressBg: {
    height:          6,
    backgroundColor: 'rgba(255,255,255,0.25)',
    borderRadius:    3,
    overflow:        'hidden',
  },
  progressFill: {
    height:          6,
    backgroundColor: '#fff',
    borderRadius:    3,
  },
  progressText: {
    fontSize: 11,
    color:    'rgba(255,255,255,0.85)',
  },
  playBtn: {
    width:           44,
    height:          44,
    borderRadius:    22,
    backgroundColor: '#fff',
    justifyContent:  'center',
    alignItems:      'center',
  },
});