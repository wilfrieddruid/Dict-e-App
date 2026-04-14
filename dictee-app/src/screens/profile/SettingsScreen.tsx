// src/screens/profile/SettingsScreen.tsx
import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet,
  TouchableOpacity, StatusBar, Switch,
  Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons }      from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useNavigation } from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { logout, updateUser } from '../../store/slices/authSlice';
import { usersService }       from '../../services/users.service';
import { Colors }             from '../../theme/colors';

const LANGUAGES = [
  { code: 'fr-FR', label: 'Français',  flag: '🇫🇷' },
  { code: 'en-US', label: 'Anglais',   flag: '🇺🇸' },
  { code: 'es-ES', label: 'Espagnol',  flag: '🇪🇸' },
  { code: 'de-DE', label: 'Allemand',  flag: '🇩🇪' },
  { code: 'it-IT', label: 'Italien',   flag: '🇮🇹' },
];

const TTS_SPEEDS = [
  { value: 0.5,  label: 'Très lent' },
  { value: 0.75, label: 'Lent'      },
  { value: 1.0,  label: 'Normal'    },
  { value: 1.25, label: 'Rapide'    },
];

export default function SettingsScreen() {
  const navigation = useNavigation<any>();
  const dispatch   = useAppDispatch();
  const { user }   = useAppSelector((s) => s.auth);

  const [isSaving,      setIsSaving]      = useState(false);
  const [selectedLang,  setSelectedLang]  = useState(
    user?.preferredLanguage ?? 'fr-FR'
  );
  const [selectedSpeed, setSelectedSpeed] = useState(1.0);
  const [notifEnabled,  setNotifEnabled]  = useState(true);
  const [soundEnabled,  setSoundEnabled]  = useState(true);
  const [darkMode,      setDarkMode]      = useState(false);

  // ── Actions ──────────────────────────────────────

  const handleSaveLanguage = async (lang: string) => {
    setSelectedLang(lang);
    try {
      setIsSaving(true);
      await usersService.updateProfile({ preferredLanguage: lang });
      dispatch(updateUser({ preferredLanguage: lang }));
    } catch (e) {
      Alert.alert('Erreur', 'Impossible de sauvegarder la langue.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'Déconnexion',
      'Es-tu sûr de vouloir te déconnecter ?',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text:    'Déconnexion',
          style:   'destructive',
          onPress: () => dispatch(logout()),
        },
      ],
    );
  };

  const handleDeleteAccount = () => {
    Alert.alert(
      '⚠️ Supprimer le compte',
      'Cette action est irréversible. Toutes tes données seront supprimées définitivement.',
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text:    'Supprimer',
          style:   'destructive',
          onPress: () => {
            Alert.alert(
              'Confirmation finale',
              'Écris "SUPPRIMER" pour confirmer.',
              [
                { text: 'Annuler', style: 'cancel' },
                {
                  text:    'Confirmer',
                  style:   'destructive',
                  onPress: () => {
                    // TODO: appel API delete account
                    dispatch(logout());
                  },
                },
              ],
            );
          },
        },
      ],
    );
  };

  // ── Composants réutilisables ──────────────────────

  const SectionHeader = ({ title }: { title: string }) => (
    <Text style={styles.sectionHeader}>{title}</Text>
  );

  const SettingRow = ({
    icon, iconColor = Colors.primary, label, sublabel, right, onPress, danger = false,
  }: {
    icon: string; iconColor?: string; label: string;
    sublabel?: string; right?: React.ReactNode;
    onPress?: () => void; danger?: boolean;
  }) => (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      disabled={!onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={[styles.iconBox, { backgroundColor: iconColor + '18' }]}>
        <Ionicons name={icon as any} size={18} color={iconColor} />
      </View>
      <View style={styles.rowContent}>
        <Text style={[
          styles.rowLabel,
          danger && { color: Colors.error },
        ]}>
          {label}
        </Text>
        {sublabel && (
          <Text style={styles.rowSublabel}>{sublabel}</Text>
        )}
      </View>
      {right ?? (
        onPress && (
          <Ionicons
            name="chevron-forward"
            size={16}
            color={Colors.textLight}
          />
        )
      )}
    </TouchableOpacity>
  );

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
        <View>
          <Text style={styles.headerTitle}>Paramètres</Text>
          <Text style={styles.headerSub}>{user?.email}</Text>
        </View>
        {isSaving && (
          <ActivityIndicator
            size="small"
            color="#fff"
            style={{ marginLeft: 'auto' }}
          />
        )}
      </LinearGradient>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >

        {/* ── Langue ── */}
        <SectionHeader title="🌍 Langue de dictée" />
        <View style={styles.card}>
          {LANGUAGES.map((lang, i) => (
            <TouchableOpacity
              key={lang.code}
              style={[
                styles.langRow,
                i > 0 && styles.borderTop,
                selectedLang === lang.code && styles.langRowActive,
              ]}
              onPress={() => handleSaveLanguage(lang.code)}
              activeOpacity={0.7}
            >
              <Text style={styles.langFlag}>{lang.flag}</Text>
              <Text style={[
                styles.langLabel,
                selectedLang === lang.code && { color: Colors.primary },
              ]}>
                {lang.label}
              </Text>
              {selectedLang === lang.code && (
                <Ionicons
                  name="checkmark-circle"
                  size={20}
                  color={Colors.primary}
                />
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* ── Vitesse TTS par défaut ── */}
        <SectionHeader title="🎧 Vitesse de lecture par défaut" />
        <View style={styles.card}>
          <View style={styles.speedRow}>
            {TTS_SPEEDS.map((s) => (
              <TouchableOpacity
                key={s.value}
                style={[
                  styles.speedBtn,
                  selectedSpeed === s.value && styles.speedBtnActive,
                ]}
                onPress={() => setSelectedSpeed(s.value)}
              >
                <Text style={[
                  styles.speedBtnText,
                  selectedSpeed === s.value && { color: '#fff' },
                ]}>
                  {s.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* ── Notifications ── */}
        <SectionHeader title="🔔 Notifications" />
        <View style={styles.card}>
          <SettingRow
            icon="notifications-outline"
            iconColor={Colors.primary}
            label="Rappels quotidiens"
            sublabel="Rappel pour maintenir ton streak"
            right={
              <Switch
                value={notifEnabled}
                onValueChange={setNotifEnabled}
                trackColor={{
                  false: Colors.border,
                  true:  Colors.primary + '80',
                }}
                thumbColor={notifEnabled ? Colors.primary : '#f4f3f4'}
              />
            }
          />
          <View style={styles.borderTop}>
            <SettingRow
              icon="volume-high-outline"
              iconColor={Colors.secondary}
              label="Sons"
              sublabel="Sons de l'interface"
              right={
                <Switch
                  value={soundEnabled}
                  onValueChange={setSoundEnabled}
                  trackColor={{
                    false: Colors.border,
                    true:  Colors.secondary + '80',
                  }}
                  thumbColor={soundEnabled ? Colors.secondary : '#f4f3f4'}
                />
              }
            />
          </View>
        </View>

        {/* ── Affichage ── */}
        <SectionHeader title="🎨 Affichage" />
        <View style={styles.card}>
          <SettingRow
            icon="moon-outline"
            iconColor="#5C6BC0"
            label="Mode sombre"
            sublabel="Bientôt disponible"
            right={
              <Switch
                value={darkMode}
                onValueChange={setDarkMode}
                disabled={true}
                trackColor={{
                  false: Colors.border,
                  true:  '#5C6BC0' + '80',
                }}
                thumbColor={darkMode ? '#5C6BC0' : '#f4f3f4'}
              />
            }
          />
        </View>

        {/* ── Compte ── */}
        <SectionHeader title="👤 Compte" />
        <View style={styles.card}>
          <SettingRow
            icon="person-outline"
            iconColor={Colors.primary}
            label="Modifier le profil"
            sublabel={`@${user?.username}`}
            onPress={() => navigation.navigate('EditProfile')}
          />
          <View style={styles.borderTop}>
            <SettingRow
              icon="shield-checkmark-outline"
              iconColor={Colors.secondary}
              label="Confidentialité"
              onPress={() => Alert.alert(
                'Confidentialité',
                'Tes données sont sécurisées et ne sont jamais partagées.'
              )}
            />
          </View>
          <View style={styles.borderTop}>
            <SettingRow
              icon="help-circle-outline"
              iconColor={Colors.accent}
              label="Aide & Support"
              onPress={() => Alert.alert(
                'Support',
                'Contacte-nous à support@dicteeapp.com'
              )}
            />
          </View>
        </View>

        {/* ── Danger zone ── */}
        <SectionHeader title="⚠️ Zone danger" />
        <View style={styles.card}>
          <SettingRow
            icon="log-out-outline"
            iconColor={Colors.error}
            label="Déconnexion"
            danger
            onPress={handleLogout}
          />
          <View style={styles.borderTop}>
            <SettingRow
              icon="trash-outline"
              iconColor={Colors.error}
              label="Supprimer mon compte"
              sublabel="Action irréversible"
              danger
              onPress={handleDeleteAccount}
            />
          </View>
        </View>

        {/* Version */}
        <Text style={styles.version}>Version 1.0.0 · Dictée App</Text>

        <View style={{ height: 32 }} />
      </ScrollView>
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
    flexDirection:     'row',
    alignItems:        'center',
    gap:               14,
  },
  backBtn: {
    width:           36,
    height:          36,
    borderRadius:    18,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent:  'center',
    alignItems:      'center',
  },
  headerTitle: {
    fontSize:   22,
    fontWeight: '800',
    color:      '#fff',
  },
  headerSub: {
    fontSize: 12,
    color:    'rgba(255,255,255,0.75)',
  },

  // Scroll
  scrollContent: { padding: 16, gap: 8 },

  // Section header
  sectionHeader: {
    fontSize:    13,
    fontWeight:  '700',
    color:       Colors.textSecondary,
    marginTop:   12,
    marginBottom: 4,
    marginLeft:  4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },

  // Card
  card: {
    backgroundColor: Colors.cardBackground,
    borderRadius:    14,
    borderWidth:     1,
    borderColor:     Colors.border,
    overflow:        'hidden',
  },

  // Setting row
  settingRow: {
    flexDirection: 'row',
    alignItems:    'center',
    padding:       14,
    gap:           12,
  },
  iconBox: {
    width:          36,
    height:         36,
    borderRadius:   10,
    justifyContent: 'center',
    alignItems:     'center',
  },
  rowContent: { flex: 1, gap: 2 },
  rowLabel: {
    fontSize:   15,
    fontWeight: '500',
    color:      Colors.textPrimary,
  },
  rowSublabel: {
    fontSize: 12,
    color:    Colors.textSecondary,
  },
  borderTop: {
    borderTopWidth: 1,
    borderTopColor: Colors.border,
  },

  // Langue
  langRow: {
    flexDirection: 'row',
    alignItems:    'center',
    padding:       14,
    gap:           12,
  },
  langRowActive: {
    backgroundColor: Colors.primary + '08',
  },
  langFlag: { fontSize: 22 },
  langLabel: {
    flex:       1,
    fontSize:   15,
    fontWeight: '500',
    color:      Colors.textPrimary,
  },

  // Vitesse
  speedRow: {
    flexDirection: 'row',
    padding:       12,
    gap:           8,
  },
  speedBtn: {
    flex:            1,
    paddingVertical: 8,
    borderRadius:    8,
    borderWidth:     1,
    borderColor:     Colors.border,
    alignItems:      'center',
    backgroundColor: Colors.inputBackground,
  },
  speedBtnActive: {
    backgroundColor: Colors.primary,
    borderColor:     Colors.primary,
  },
  speedBtnText: {
    fontSize:   11,
    fontWeight: '600',
    color:      Colors.textSecondary,
  },

  // Version
  version: {
    textAlign:  'center',
    fontSize:   12,
    color:      Colors.textLight,
    marginTop:  16,
  },
});