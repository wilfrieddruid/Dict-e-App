// // src/screens/dictation/DictationScreen.tsx
// import React, { useState, useRef, useEffect, useCallback } from 'react';
// import {
//   View, Text, StyleSheet, ScrollView,
//   TouchableOpacity, TextInput, KeyboardAvoidingView,
//   Platform, StatusBar, Alert, ActivityIndicator,
// } from 'react-native';
// import { Ionicons } from '@expo/vector-icons';
// import { LinearGradient } from 'expo-linear-gradient';
// import * as Haptics from 'expo-haptics';
// import { useNavigation, useRoute } from '@react-navigation/native';
// import { useTTS }             from '../../hooks/useAudio';
// import { dictationService }   from '../../services/dictation.service';
// import { Colors }             from '../../theme/colors';

// export default function DictationScreen() {
//   const navigation = useNavigation<any>();
//   const route      = useRoute<any>();
//   const { dictation } = route.params;
//   console.log('📋 dictation reçu:', JSON.stringify(dictation, null, 2));

//   // ── State ────────────────────────────────────────
//   const [userText,    setUserText]    = useState('');
//   const [ttsSpeed,    setTtsSpeed]    = useState(
//     Number(dictation.ttsSpeed) || 1.0
//   );
//   const [hintsUsed,   setHintsUsed]   = useState(0);
//   const [currentHint, setCurrentHint] = useState<string | null>(null);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [startTime]   = useState(Date.now());
//   const [hasStarted,  setHasStarted]  = useState(false);
//   const [playCount,   setPlayCount]   = useState(0);

//   const inputRef = useRef<TextInput>(null);

//   // ── TTS ──────────────────────────────────────────
//   const { speak, speakSlow, stop, isSpeaking, hasFinished } = useTTS({
//     text:     dictation.content ?? '',
//     language: dictation.ttsLanguage ?? 'fr-FR',
//     speed:    ttsSpeed,
//     pitch:    Number(dictation.ttsPitch) || 1.0,
//   });

//   // Focus l'input après la première lecture
//   useEffect(() => {
//     if (hasFinished && playCount === 1) {
//       setTimeout(() => inputRef.current?.focus(), 300);
//     }
//   }, [hasFinished]);

//   // ── Actions ──────────────────────────────────────

//   const handlePlay = useCallback(() => {
//     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
//     setHasStarted(true);
//     setPlayCount(prev => prev + 1);
//     speak();
//   }, [speak]);

//   const handleSlowPlay = useCallback(() => {
//     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
//     setHasStarted(true);
//     speakSlow();
//   }, [speakSlow]);

//   const handleSpeedChange = (speed: number) => {
//     stop();
//     setTtsSpeed(speed);
//   };

//   const handleHint = async (hintNum: number) => {
//     if (hintNum > hintsUsed + 1) return;
//     if (hintNum <= hintsUsed) {
//       // Montrer l'indice déjà récupéré
//       return;
//     }

//     try {
//       const result = await dictationService.getHint(
//         dictation.dictationId,
//         hintNum,
//       );
//       setCurrentHint(result.hint);
//       setHintsUsed(hintNum);
//       Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
//     } catch (e) {
//       Alert.alert('Indice indisponible');
//     }
//   };

//   const handleSubmit = async () => {
//     if (!userText.trim()) {
//       Alert.alert(
//         'Texte vide',
//         'Écris quelque chose avant de valider !',
//       );
//       return;
//     }

//     if (!hasStarted) {
//       Alert.alert(
//         'Écoute d\'abord',
//         'Écoute la dictée avant de soumettre ta réponse.',
//       );
//       return;
//     }

//     setIsSubmitting(true);
//     stop();

//     try {
//       const timeTaken = Math.round((Date.now() - startTime) / 1000);
//       const result = await dictationService.submit(
//         dictation.dictationId,
//         {
//           userText:         userText.trim(),
//           timeTakenSeconds: timeTaken,
//           hintsUsed,
//           ttsSpeedUsed:     ttsSpeed,
//         },
//       );

//       Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

//       navigation.replace('Results', {
//         result,
//         dictation,
//       });
//     } catch (e: any) {
//       Alert.alert(
//         'Erreur',
//         e.response?.data?.message ?? 'Impossible de soumettre',
//       );
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleBack = () => {
//     stop();
//     Alert.alert(
//       'Quitter la dictée ?',
//       'Ta progression sera perdue.',
//       [
//         { text: 'Rester',  style: 'cancel' },
//         {
//           text:    'Quitter',
//           style:   'destructive',
//           onPress: () => navigation.goBack(),
//         },
//       ],
//     );
//   };

//   // Couleur selon difficulté
//   const diffColor = {
//     beginner:     Colors.beginner,
//     intermediate: Colors.intermediate,
//     advanced:     Colors.advanced,
//     expert:       Colors.expert,
//   }[dictation.difficultyLevel] ?? Colors.primary;

//   const speeds = [0.5, 0.75, 1.0, 1.25];

//   return (
//     <KeyboardAvoidingView
//       style={{ flex: 1 }}
//       behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//     >
//       <StatusBar barStyle="light-content" />

//       {/* ── Header ── */}
//       <LinearGradient
//         colors={[diffColor, diffColor + 'CC']}
//         style={styles.header}
//       >
//         <View style={styles.headerTop}>
//           <TouchableOpacity
//             style={styles.backBtn}
//             onPress={handleBack}
//           >
//             <Ionicons name="arrow-back" size={22} color="#fff" />
//           </TouchableOpacity>
//           <View style={styles.headerCenter}>
//             <Text style={styles.headerTitle} numberOfLines={1}>
//               {dictation.title}
//             </Text>
//             <Text style={styles.headerSub}>
//               {dictation.wordCount} mots ·{' '}
//               {dictation.difficultyLevel}
//             </Text>
//           </View>
//           {/* Indices utilisés */}
//           <View style={styles.hintsIndicator}>
//             <Ionicons name="bulb-outline" size={16} color="#fff" />
//             <Text style={styles.hintsCount}>{hintsUsed}/3</Text>
//           </View>
//         </View>
//       </LinearGradient>

//       <ScrollView
//         style={styles.scroll}
//         contentContainerStyle={styles.scrollContent}
//         keyboardShouldPersistTaps="handled"
//         showsVerticalScrollIndicator={false}
//       >

//         {/* ── Lecteur TTS ── */}
//         <View style={styles.playerCard}>
//           <Text style={styles.playerTitle}>🎧 Écoute la dictée</Text>
//           <Text style={styles.playerSub}>
//             Appuie sur lecture puis écris ce que tu entends
//           </Text>

//           {/* Boutons lecture */}
//           <View style={styles.playButtons}>
//             {/* Lecture normale */}
//             <TouchableOpacity
//               style={[
//                 styles.playBtn,
//                 isSpeaking && styles.playBtnActive,
//               ]}
//               onPress={handlePlay}
//               activeOpacity={0.85}
//             >
//               <LinearGradient
//                 colors={
//                   isSpeaking
//                     ? [Colors.error, '#C62828']
//                     : [diffColor, diffColor + 'CC']
//                 }
//                 style={styles.playBtnGradient}
//               >
//                 <Ionicons
//                   name={isSpeaking ? 'stop' : 'play'}
//                   size={28}
//                   color="#fff"
//                 />
//               </LinearGradient>
//             </TouchableOpacity>

//             {/* Lecture lente */}
//             <TouchableOpacity
//               style={styles.slowBtn}
//               onPress={handleSlowPlay}
//               activeOpacity={0.85}
//             >
//               <Ionicons
//                 name="play-back"
//                 size={20}
//                 color={diffColor}
//               />
//               <Text style={[styles.slowBtnText, { color: diffColor }]}>
//                 Lent
//               </Text>
//             </TouchableOpacity>
//           </View>

//           {/* Compteur de lectures */}
//           {playCount > 0 && (
//             <Text style={styles.playCount}>
//               🔄 Écouté {playCount} fois
//               {playCount >= 3 && ' · Tu peux soumettre !'}
//             </Text>
//           )}

//           {/* Vitesse de lecture */}
//           <View style={styles.speedContainer}>
//             <Text style={styles.speedLabel}>Vitesse :</Text>
//             <View style={styles.speedButtons}>
//               {speeds.map(s => (
//                 <TouchableOpacity
//                   key={s}
//                   style={[
//                     styles.speedBtn,
//                     ttsSpeed === s && {
//                       backgroundColor: diffColor,
//                       borderColor:     diffColor,
//                     },
//                   ]}
//                   onPress={() => handleSpeedChange(s)}
//                 >
//                   <Text style={[
//                     styles.speedBtnText,
//                     ttsSpeed === s && { color: '#fff' },
//                   ]}>
//                     {s === 1.0 ? 'Normal' : `×${s}`}
//                   </Text>
//                 </TouchableOpacity>
//               ))}
//             </View>
//           </View>
//         </View>

//         {/* ── Zone de saisie ── */}
//         <View style={styles.inputCard}>
//           <Text style={styles.inputTitle}>✍️ Ta réponse</Text>
//           <TextInput
//             ref={inputRef}
//             style={styles.textInput}
//             multiline
//             placeholder={
//               hasStarted
//                 ? 'Écris ici ce que tu as entendu...'
//                 : 'Écoute d\'abord la dictée 👆'
//             }
//             placeholderTextColor={Colors.textLight}
//             value={userText}
//             onChangeText={setUserText}
//             textAlignVertical="top"
//             autoCapitalize="sentences"
//             autoCorrect={false}
//             spellCheck={false}
//           />

//           {/* Compteur de mots */}
//           <View style={styles.wordCount}>
//             <Text style={styles.wordCountText}>
//               {userText.trim().split(/\s+/).filter(w => w).length} mots
//               {' / '}{dictation.wordCount} attendus
//             </Text>
//           </View>
//         </View>

//         {/* ── Indices ── */}
//         <View style={styles.hintsCard}>
//           <View style={styles.hintsHeader}>
//             <Text style={styles.hintsTitle}>💡 Indices</Text>
//             <Text style={styles.hintsPenalty}>
//               -1.5 pt par indice utilisé
//             </Text>
//           </View>

//           <View style={styles.hintButtons}>
//             {[1, 2, 3].map(n => (
//               <TouchableOpacity
//                 key={n}
//                 style={[
//                   styles.hintBtn,
//                   hintsUsed >= n && styles.hintBtnUsed,
//                   n > hintsUsed + 1 && styles.hintBtnLocked,
//                 ]}
//                 onPress={() => handleHint(n)}
//                 disabled={n > hintsUsed + 1}
//               >
//                 <Ionicons
//                   name={
//                     hintsUsed >= n
//                       ? 'checkmark-circle'
//                       : n > hintsUsed + 1
//                       ? 'lock-closed-outline'
//                       : 'bulb-outline'
//                   }
//                   size={16}
//                   color={
//                     hintsUsed >= n
//                       ? Colors.secondary
//                       : n > hintsUsed + 1
//                       ? Colors.textLight
//                       : Colors.accent
//                   }
//                 />
//                 <Text style={[
//                   styles.hintBtnText,
//                   hintsUsed >= n && { color: Colors.secondary },
//                 ]}>
//                   Indice {n}
//                 </Text>
//               </TouchableOpacity>
//             ))}
//           </View>

//           {/* Affichage de l'indice actuel */}
//           {currentHint && (
//             <View style={styles.hintDisplay}>
//               <Ionicons
//                 name="information-circle"
//                 size={16}
//                 color={Colors.accent}
//               />
//               <Text style={styles.hintText}>{currentHint}</Text>
//             </View>
//           )}
//         </View>

//         <View style={{ height: 16 }} />
//       </ScrollView>

//       {/* ── Bouton Valider ── */}
//       <View style={styles.footer}>
//         <TouchableOpacity
//           style={[
//             styles.submitBtn,
//             (!hasStarted || isSubmitting) && styles.submitBtnDisabled,
//           ]}
//           onPress={handleSubmit}
//           disabled={!hasStarted || isSubmitting}
//           activeOpacity={0.9}
//         >
//           {isSubmitting ? (
//             <ActivityIndicator color="#fff" />
//           ) : (
//             <>
//               <Ionicons name="checkmark-circle" size={22} color="#fff" />
//               <Text style={styles.submitBtnText}>
//                 Valider ma dictée
//               </Text>
//             </>
//           )}
//         </TouchableOpacity>
//       </View>
//     </KeyboardAvoidingView>
//   );
// }

// const styles = StyleSheet.create({
//   // Header
//   header: {
//     paddingTop:        52,
//     paddingBottom:     16,
//     paddingHorizontal: 16,
//   },
//   headerTop: {
//     flexDirection: 'row',
//     alignItems:    'center',
//     gap:           12,
//   },
//   backBtn: {
//     width:           36,
//     height:          36,
//     borderRadius:    18,
//     backgroundColor: 'rgba(255,255,255,0.2)',
//     justifyContent:  'center',
//     alignItems:      'center',
//   },
//   headerCenter: { flex: 1 },
//   headerTitle: {
//     fontSize:   17,
//     fontWeight: '700',
//     color:      '#fff',
//   },
//   headerSub: {
//     fontSize: 12,
//     color:    'rgba(255,255,255,0.8)',
//   },
//   hintsIndicator: {
//     flexDirection:   'row',
//     alignItems:      'center',
//     gap:             4,
//     backgroundColor: 'rgba(255,255,255,0.2)',
//     paddingHorizontal: 10,
//     paddingVertical:    6,
//     borderRadius:    20,
//   },
//   hintsCount: {
//     fontSize:   13,
//     fontWeight: '700',
//     color:      '#fff',
//   },

//   // Scroll
//   scroll:        { flex: 1, backgroundColor: Colors.background },
//   scrollContent: { padding: 16, gap: 16 },

//   // Player
//   playerCard: {
//     backgroundColor: Colors.cardBackground,
//     borderRadius:    16,
//     padding:         20,
//     gap:             14,
//     borderWidth:     1,
//     borderColor:     Colors.border,
//   },
//   playerTitle: {
//     fontSize:   17,
//     fontWeight: '700',
//     color:      Colors.textPrimary,
//   },
//   playerSub: {
//     fontSize:  13,
//     color:     Colors.textSecondary,
//     marginTop: -8,
//   },
//   playButtons: {
//     flexDirection: 'row',
//     alignItems:    'center',
//     gap:           16,
//   },
//   playBtn: {
//     borderRadius: 36,
//     overflow:     'hidden',
//     shadowColor:  '#000',
//     shadowOffset: { width: 0, height: 4 },
//     shadowOpacity: 0.2,
//     shadowRadius:  8,
//     elevation:     6,
//   },
//   playBtnActive: {},
//   playBtnGradient: {
//     width:          72,
//     height:         72,
//     borderRadius:   36,
//     justifyContent: 'center',
//     alignItems:     'center',
//   },
//   slowBtn: {
//     flexDirection:   'row',
//     alignItems:      'center',
//     gap:             6,
//     backgroundColor: Colors.inputBackground,
//     paddingHorizontal: 16,
//     paddingVertical:   10,
//     borderRadius:    10,
//     borderWidth:     1,
//     borderColor:     Colors.border,
//   },
//   slowBtnText: {
//     fontWeight: '600',
//     fontSize:   14,
//   },
//   playCount: {
//     fontSize:  12,
//     color:     Colors.textSecondary,
//     textAlign: 'center',
//   },
//   speedContainer: {
//     flexDirection: 'row',
//     alignItems:    'center',
//     gap:           12,
//   },
//   speedLabel: {
//     fontSize: 13,
//     color:    Colors.textSecondary,
//   },
//   speedButtons: {
//     flex:          1,
//     flexDirection: 'row',
//     gap:           6,
//   },
//   speedBtn: {
//     flex:            1,
//     paddingVertical: 6,
//     borderRadius:    8,
//     borderWidth:     1,
//     borderColor:     Colors.border,
//     alignItems:      'center',
//     backgroundColor: Colors.inputBackground,
//   },
//   speedBtnText: {
//     fontSize:   11,
//     fontWeight: '600',
//     color:      Colors.textSecondary,
//   },

//   // Input
//   inputCard: {
//     backgroundColor: Colors.cardBackground,
//     borderRadius:    16,
//     padding:         16,
//     gap:             12,
//     borderWidth:     1,
//     borderColor:     Colors.border,
//   },
//   inputTitle: {
//     fontSize:   17,
//     fontWeight: '700',
//     color:      Colors.textPrimary,
//   },
//   textInput: {
//     minHeight:       140,
//     backgroundColor: Colors.inputBackground,
//     borderRadius:    12,
//     padding:         14,
//     fontSize:        16,
//     color:           Colors.textPrimary,
//     lineHeight:      26,
//     borderWidth:     1.5,
//     borderColor:     Colors.border,
//   },
//   wordCount: {
//     alignItems: 'flex-end',
//   },
//   wordCountText: {
//     fontSize: 12,
//     color:    Colors.textSecondary,
//   },

//   // Hints
//   hintsCard: {
//     backgroundColor: Colors.cardBackground,
//     borderRadius:    16,
//     padding:         16,
//     gap:             12,
//     borderWidth:     1,
//     borderColor:     Colors.border,
//   },
//   hintsHeader: {
//     flexDirection:  'row',
//     justifyContent: 'space-between',
//     alignItems:     'center',
//   },
//   hintsTitle: {
//     fontSize:   16,
//     fontWeight: '700',
//     color:      Colors.textPrimary,
//   },
//   hintsPenalty: {
//     fontSize: 11,
//     color:    Colors.error,
//   },
//   hintButtons: {
//     flexDirection: 'row',
//     gap:           8,
//   },
//   hintBtn: {
//     flex:            1,
//     flexDirection:   'row',
//     alignItems:      'center',
//     justifyContent:  'center',
//     gap:             6,
//     paddingVertical: 10,
//     borderRadius:    10,
//     borderWidth:     1,
//     borderColor:     Colors.border,
//     backgroundColor: Colors.inputBackground,
//   },
//   hintBtnUsed: {
//     backgroundColor: '#E8F5E9',
//     borderColor:     Colors.secondary + '60',
//   },
//   hintBtnLocked: {
//     opacity: 0.4,
//   },
//   hintBtnText: {
//     fontSize:   12,
//     fontWeight: '600',
//     color:      Colors.textSecondary,
//   },
//   hintDisplay: {
//     flexDirection:   'row',
//     alignItems:      'flex-start',
//     gap:             8,
//     backgroundColor: '#FFF8E1',
//     padding:         12,
//     borderRadius:    10,
//     borderLeftWidth: 3,
//     borderLeftColor: Colors.accent,
//   },
//   hintText: {
//     flex:       1,
//     fontSize:   14,
//     color:      Colors.textPrimary,
//     lineHeight: 20,
//   },

//   // Footer
//   footer: {
//     padding:         16,
//     backgroundColor: Colors.cardBackground,
//     borderTopWidth:  1,
//     borderTopColor:  Colors.border,
//   },
//   submitBtn: {
//     flexDirection:   'row',
//     alignItems:      'center',
//     justifyContent:  'center',
//     gap:             8,
//     backgroundColor: Colors.secondary,
//     paddingVertical: 16,
//     borderRadius:    14,
//   },
//   submitBtnDisabled: {
//     backgroundColor: Colors.textLight,
//   },
//   submitBtnText: {
//     color:      '#fff',
//     fontWeight: '700',
//     fontSize:   16,
//   },
// });


// src/screens/dictation/DictationScreen.tsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, TextInput, KeyboardAvoidingView,
  Platform, StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useTTS }             from '../../hooks/useAudio';
import { dictationService }   from '../../services/dictation.service';
import { Colors }             from '../../theme/colors';

export default function DictationScreen() {
  const navigation = useNavigation<any>();
  const route      = useRoute<any>();
  const { dictation } = route.params;

  // ── State ────────────────────────────────────────
  const [fullDictation,    setFullDictation]    = useState(dictation);
  const [isLoadingContent, setIsLoadingContent] = useState(!dictation.content);
  const [userText,         setUserText]         = useState('');
  const [ttsSpeed,         setTtsSpeed]         = useState(
    Number(dictation.ttsSpeed) || 1.0
  );
  const [hintsUsed,    setHintsUsed]    = useState(0);
  const [currentHint,  setCurrentHint]  = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [startTime]    = useState(Date.now());
  const [hasStarted,   setHasStarted]   = useState(false);
  const [playCount,    setPlayCount]    = useState(0);

  const inputRef = useRef<TextInput>(null);

  // ── Charge le content si absent ──────────────────
  useEffect(() => {
    if (!dictation.content) {
      setIsLoadingContent(true);
      dictationService.getOne(dictation.dictationId)
        .then((data) => {
          console.log('✅ Contenu chargé:', data.content?.substring(0, 60));
          setFullDictation(data);
        })
        .catch((e) => {
          console.log('❌ Erreur chargement:', e);
          Alert.alert('Erreur', 'Impossible de charger la dictée.');
        })
        .finally(() => setIsLoadingContent(false));
    }
  }, []);

  // ── TTS ──────────────────────────────────────────
  const { speak, speakSlow, stop, isSpeaking, hasFinished } = useTTS({
    text:     fullDictation.content ?? '',
    language: fullDictation.ttsLanguage ?? 'fr-FR',
    speed:    ttsSpeed,
    pitch:    Number(fullDictation.ttsPitch) || 1.0,
  });

  // Focus l'input après la première lecture
  useEffect(() => {
    if (hasFinished && playCount === 1) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [hasFinished]);

  // ── Actions ──────────────────────────────────────

  const handlePlay = useCallback(() => {
    if (isLoadingContent) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setHasStarted(true);
    setPlayCount(prev => prev + 1);
    speak();
  }, [speak, isLoadingContent]);

  const handleSlowPlay = useCallback(() => {
    if (isLoadingContent) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setHasStarted(true);
    speakSlow();
  }, [speakSlow, isLoadingContent]);

  const handleSpeedChange = (speed: number) => {
    stop();
    setTtsSpeed(speed);
  };

  const handleHint = async (hintNum: number) => {
    if (hintNum > hintsUsed + 1) return;
    if (hintNum <= hintsUsed) return;

    try {
      const result = await dictationService.getHint(
        dictation.dictationId,
        hintNum,
      );
      setCurrentHint(result.hint);
      setHintsUsed(hintNum);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    } catch (e) {
      Alert.alert('Indice indisponible');
    }
  };

  const handleSubmit = async () => {
    if (!userText.trim()) {
      Alert.alert('Texte vide', 'Écris quelque chose avant de valider !');
      return;
    }
    if (!hasStarted) {
      Alert.alert('Écoute d\'abord', 'Écoute la dictée avant de soumettre.');
      return;
    }

    setIsSubmitting(true);
    stop();

    try {
      const timeTaken = Math.round((Date.now() - startTime) / 1000);
      const result = await dictationService.submit(
        dictation.dictationId,
        {
          userText:         userText.trim(),
          timeTakenSeconds: timeTaken,
          hintsUsed,
          ttsSpeedUsed:     ttsSpeed,
        },
      );

      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('Results', { result, dictation: fullDictation });
    } catch (e: any) {
      Alert.alert('Erreur', e.response?.data?.message ?? 'Impossible de soumettre');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    stop();
    Alert.alert(
      'Quitter la dictée ?',
      'Ta progression sera perdue.',
      [
        { text: 'Rester',  style: 'cancel' },
        { text: 'Quitter', style: 'destructive', onPress: () => navigation.goBack() },
      ],
    );
  };

  const diffColor = {
    beginner:     Colors.beginner,
    intermediate: Colors.intermediate,
    advanced:     Colors.advanced,
    expert:       Colors.expert,
  }[dictation.difficultyLevel] ?? Colors.primary;

  const speeds = [0.5, 0.75, 1.0, 1.25];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />

      {/* ── Header ── */}
      <LinearGradient
        colors={[diffColor, diffColor + 'CC']}
        style={styles.header}
      >
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={handleBack}>
            <Ionicons name="arrow-back" size={22} color="#fff" />
          </TouchableOpacity>
          <View style={styles.headerCenter}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {dictation.title}
            </Text>
            <Text style={styles.headerSub}>
              {dictation.wordCount} mots · {dictation.difficultyLevel}
            </Text>
          </View>
          <View style={styles.hintsIndicator}>
            <Ionicons name="bulb-outline" size={16} color="#fff" />
            <Text style={styles.hintsCount}>{hintsUsed}/3</Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >

        {/* ── Lecteur TTS ── */}
        <View style={styles.playerCard}>
          <Text style={styles.playerTitle}>🎧 Écoute la dictée</Text>
          <Text style={styles.playerSub}>
            Appuie sur lecture puis écris ce que tu entends
          </Text>

          {/* ✅ Loader pendant le chargement du contenu */}
          {isLoadingContent && (
            <View style={styles.loadingRow}>
              <ActivityIndicator size="small" color={diffColor} />
              <Text style={styles.loadingText}>Chargement de la dictée...</Text>
            </View>
          )}

          {/* Boutons lecture */}
          <View style={styles.playButtons}>
            <TouchableOpacity
              style={[styles.playBtn, isSpeaking && styles.playBtnActive]}
              onPress={handlePlay}
              activeOpacity={isLoadingContent ? 1 : 0.85}
              disabled={isLoadingContent}
            >
              <LinearGradient
                colors={
                  isLoadingContent
                    ? ['#9E9E9E', '#757575']
                    : isSpeaking
                    ? [Colors.error, '#C62828']
                    : [diffColor, diffColor + 'CC']
                }
                style={styles.playBtnGradient}
              >
                {isLoadingContent
                  ? <ActivityIndicator color="#fff" size="small" />
                  : <Ionicons
                      name={isSpeaking ? 'stop' : 'play'}
                      size={28}
                      color="#fff"
                    />
                }
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.slowBtn, isLoadingContent && { opacity: 0.4 }]}
              onPress={handleSlowPlay}
              activeOpacity={0.85}
              disabled={isLoadingContent}
            >
              <Ionicons name="play-back" size={20} color={diffColor} />
              <Text style={[styles.slowBtnText, { color: diffColor }]}>Lent</Text>
            </TouchableOpacity>
          </View>

          {playCount > 0 && (
            <Text style={styles.playCount}>
              🔄 Écouté {playCount} fois
              {playCount >= 3 && ' · Tu peux soumettre !'}
            </Text>
          )}

          <View style={styles.speedContainer}>
            <Text style={styles.speedLabel}>Vitesse :</Text>
            <View style={styles.speedButtons}>
              {speeds.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.speedBtn,
                    ttsSpeed === s && {
                      backgroundColor: diffColor,
                      borderColor:     diffColor,
                    },
                  ]}
                  onPress={() => handleSpeedChange(s)}
                >
                  <Text style={[
                    styles.speedBtnText,
                    ttsSpeed === s && { color: '#fff' },
                  ]}>
                    {s === 1.0 ? 'Normal' : `×${s}`}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* ── Zone de saisie ── */}
        <View style={styles.inputCard}>
          <Text style={styles.inputTitle}>✍️ Ta réponse</Text>
          <TextInput
            ref={inputRef}
            style={styles.textInput}
            multiline
            placeholder={
              hasStarted
                ? 'Écris ici ce que tu as entendu...'
                : 'Écoute d\'abord la dictée 👆'
            }
            placeholderTextColor={Colors.textLight}
            value={userText}
            onChangeText={setUserText}
            textAlignVertical="top"
            autoCapitalize="sentences"
            autoCorrect={false}
            spellCheck={false}
          />
          <View style={styles.wordCount}>
            <Text style={styles.wordCountText}>
              {userText.trim().split(/\s+/).filter(w => w).length} mots
              {' / '}{dictation.wordCount} attendus
            </Text>
          </View>
        </View>

        {/* ── Indices ── */}
        <View style={styles.hintsCard}>
          <View style={styles.hintsHeader}>
            <Text style={styles.hintsTitle}>💡 Indices</Text>
            <Text style={styles.hintsPenalty}>-1.5 pt par indice utilisé</Text>
          </View>

          <View style={styles.hintButtons}>
            {[1, 2, 3].map(n => (
              <TouchableOpacity
                key={n}
                style={[
                  styles.hintBtn,
                  hintsUsed >= n && styles.hintBtnUsed,
                  n > hintsUsed + 1 && styles.hintBtnLocked,
                ]}
                onPress={() => handleHint(n)}
                disabled={n > hintsUsed + 1}
              >
                <Ionicons
                  name={
                    hintsUsed >= n
                      ? 'checkmark-circle'
                      : n > hintsUsed + 1
                      ? 'lock-closed-outline'
                      : 'bulb-outline'
                  }
                  size={16}
                  color={
                    hintsUsed >= n
                      ? Colors.secondary
                      : n > hintsUsed + 1
                      ? Colors.textLight
                      : Colors.accent
                  }
                />
                <Text style={[
                  styles.hintBtnText,
                  hintsUsed >= n && { color: Colors.secondary },
                ]}>
                  Indice {n}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {currentHint && (
            <View style={styles.hintDisplay}>
              <Ionicons name="information-circle" size={16} color={Colors.accent} />
              <Text style={styles.hintText}>{currentHint}</Text>
            </View>
          )}
        </View>

        <View style={{ height: 16 }} />
      </ScrollView>

      {/* ── Bouton Valider ── */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[
            styles.submitBtn,
            (!hasStarted || isSubmitting) && styles.submitBtnDisabled,
          ]}
          onPress={handleSubmit}
          disabled={!hasStarted || isSubmitting}
          activeOpacity={0.9}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark-circle" size={22} color="#fff" />
              <Text style={styles.submitBtnText}>Valider ma dictée</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingTop:        52,
    paddingBottom:     16,
    paddingHorizontal: 16,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           12,
  },
  backBtn: {
    width:           36,
    height:          36,
    borderRadius:    18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent:  'center',
    alignItems:      'center',
  },
  headerCenter: { flex: 1 },
  headerTitle: {
    fontSize:   17,
    fontWeight: '700',
    color:      '#fff',
  },
  headerSub: {
    fontSize: 12,
    color:    'rgba(255,255,255,0.8)',
  },
  hintsIndicator: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               4,
    backgroundColor:   'rgba(255,255,255,0.2)',
    paddingHorizontal: 10,
    paddingVertical:   6,
    borderRadius:      20,
  },
  hintsCount: {
    fontSize:   13,
    fontWeight: '700',
    color:      '#fff',
  },

  scroll:        { flex: 1, backgroundColor: Colors.background },
  scrollContent: { padding: 16, gap: 16 },

  playerCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    16,
    padding:         20,
    gap:             14,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  playerTitle: {
    fontSize:   17,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  playerSub: {
    fontSize:  13,
    color:     Colors.textSecondary,
    marginTop: -8,
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           8,
  },
  loadingText: {
    fontSize: 13,
    color:    Colors.textSecondary,
  },
  playButtons: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           16,
  },
  playBtn: {
    borderRadius:  36,
    overflow:      'hidden',
    shadowColor:   '#000',
    shadowOffset:  { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius:  8,
    elevation:     6,
  },
  playBtnActive: {},
  playBtnGradient: {
    width:          72,
    height:         72,
    borderRadius:   36,
    justifyContent: 'center',
    alignItems:     'center',
  },
  slowBtn: {
    flexDirection:     'row',
    alignItems:        'center',
    gap:               6,
    backgroundColor:   Colors.inputBackground,
    paddingHorizontal: 16,
    paddingVertical:   10,
    borderRadius:      10,
    borderWidth:       1,
    borderColor:       Colors.border,
  },
  slowBtnText: {
    fontWeight: '600',
    fontSize:   14,
  },
  playCount: {
    fontSize:  12,
    color:     Colors.textSecondary,
    textAlign: 'center',
  },
  speedContainer: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           12,
  },
  speedLabel: {
    fontSize: 13,
    color:    Colors.textSecondary,
  },
  speedButtons: {
    flex:          1,
    flexDirection: 'row',
    gap:           6,
  },
  speedBtn: {
    flex:            1,
    paddingVertical: 6,
    borderRadius:    8,
    borderWidth:     1,
    borderColor:     Colors.border,
    alignItems:      'center',
    backgroundColor: Colors.inputBackground,
  },
  speedBtnText: {
    fontSize:   11,
    fontWeight: '600',
    color:      Colors.textSecondary,
  },

  inputCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    16,
    padding:         16,
    gap:             12,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  inputTitle: {
    fontSize:   17,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  textInput: {
    minHeight:       140,
    backgroundColor: Colors.inputBackground,
    borderRadius:    12,
    padding:         14,
    fontSize:        16,
    color:           Colors.textPrimary,
    lineHeight:      26,
    borderWidth:     1.5,
    borderColor:     Colors.border,
  },
  wordCount: { alignItems: 'flex-end' },
  wordCountText: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },

  hintsCard: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    16,
    padding:         16,
    gap:             12,
    borderWidth:     1,
    borderColor:     Colors.border,
  },
  hintsHeader: {
    flexDirection:  'row',
    justifyContent: 'space-between',
    alignItems:     'center',
  },
  hintsTitle: {
    fontSize:   16,
    fontWeight: '700',
    color:      Colors.textPrimary,
  },
  hintsPenalty: {
    fontSize: 11,
    color:    Colors.error,
  },
  hintButtons: {
    flexDirection: 'row',
    gap:           8,
  },
  hintBtn: {
    flex:            1,
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             6,
    paddingVertical: 10,
    borderRadius:    10,
    borderWidth:     1,
    borderColor:     Colors.border,
    backgroundColor: Colors.inputBackground,
  },
  hintBtnUsed: {
    backgroundColor: '#E8F5E9',
    borderColor:     Colors.secondary + '60',
  },
  hintBtnLocked: { opacity: 0.4 },
  hintBtnText: {
    fontSize:   12,
    fontWeight: '600',
    color:      Colors.textSecondary,
  },
  hintDisplay: {
    flexDirection:   'row',
    alignItems:      'flex-start',
    gap:             8,
    backgroundColor: '#FFF8E1',
    padding:         12,
    borderRadius:    10,
    borderLeftWidth: 3,
    borderLeftColor: Colors.accent,
  },
  hintText: {
    flex:       1,
    fontSize:   14,
    color:      Colors.textPrimary,
    lineHeight: 20,
  },

  footer: {
    padding:         16,
    backgroundColor: Colors.cardBackground,
    borderTopWidth:  1,
    borderTopColor:  Colors.border,
  },
  submitBtn: {
    flexDirection:   'row',
    alignItems:      'center',
    justifyContent:  'center',
    gap:             8,
    backgroundColor: Colors.secondary,
    paddingVertical: 16,
    borderRadius:    14,
  },
  submitBtnDisabled: { backgroundColor: Colors.textLight },
  submitBtnText: {
    color:      '#fff',
    fontWeight: '700',
    fontSize:   16,
  },
});