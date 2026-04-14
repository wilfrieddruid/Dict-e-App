// src/screens/auth/RegisterScreen.tsx
import React, { useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView,
  Platform, StatusBar,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { useDispatch, useSelector } from 'react-redux';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';

import { register as registerAction, clearError } from '../../store/slices/authSlice';
import { RootState, AppDispatch } from '../../store/store';
import { AuthStackParams }        from '../../navigation/AuthNavigator';
import Input                      from '../../components/common/Input';
import Button                     from '../../components/common/Button';
import { Colors }                 from '../../theme/colors';

type NavProp = NativeStackNavigationProp<AuthStackParams, 'Register'>;

interface RegisterForm {
  email:           string;
  username:        string;
  password:        string;
  confirmPassword: string;
}

export default function RegisterScreen() {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();
//   const dispatch   = useDispatch<AppDispatch>();

//   const { isLoading, error } = useSelector((s: RootState) => s.auth);
const { isLoading, error } = useAppSelector((s) => s.auth);

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterForm>({
    defaultValues: {
      email: '', username: '',
      password: '', confirmPassword: '',
    },
  });

  const password = watch('password');

  useEffect(() => {
    return () => { dispatch(clearError()); };
  }, []);

  const onSubmit = (data: RegisterForm) => {
    dispatch(registerAction({
      email:    data.email,
      username: data.username,
      password: data.password,
    }));
  };

  // Indicateur de force du mot de passe
  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return null;
    let score = 0;
    if (pwd.length >= 8)         score++;
    if (/[A-Z]/.test(pwd))       score++;
    if (/[0-9]/.test(pwd))       score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;

    if (score <= 1) return { label: 'Faible',  color: Colors.error,     width: '25%' };
    if (score === 2) return { label: 'Moyen',   color: Colors.accent,    width: '50%' };
    if (score === 3) return { label: 'Fort',    color: Colors.secondary, width: '75%' };
    return               { label: 'Très fort', color: '#2E7D32',         width: '100%' };
  };

  const strength = getPasswordStrength(password);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="light-content" />
      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <LinearGradient
          colors={['#50C878', '#2E7D32']}
          style={styles.headerGradient}
        >
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <View style={styles.logoContainer}>
            <Text style={styles.logoEmoji}>✏️</Text>
          </View>
          <Text style={styles.headerTitle}>Créer un compte</Text>
          <Text style={styles.headerSub}>
            Rejoins des milliers d'apprenants
          </Text>
        </LinearGradient>

        {/* ── Formulaire ── */}
        <View style={styles.formContainer}>

          {/* Erreur globale */}
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={Colors.error} />
              <Text style={styles.errorBannerText}>{error}</Text>
            </View>
          )}

          {/* Email */}
          <Controller
            control={control}
            name="email"
            rules={{
              required: 'Email requis',
              pattern: {
                value:   /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Email invalide',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Email"
                placeholder="jean@example.com"
                icon="mail-outline"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.email?.message}
              />
            )}
          />

          {/* Username */}
          <Controller
            control={control}
            name="username"
            rules={{
              required:  'Pseudo requis',
              minLength: { value: 3,  message: 'Min 3 caractères' },
              maxLength: { value: 50, message: 'Max 50 caractères' },
              pattern: {
                value:   /^[a-zA-Z0-9_]+$/,
                message: 'Lettres, chiffres et _ uniquement',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Pseudo"
                placeholder="jean_dupont"
                icon="person-outline"
                autoCapitalize="none"
                autoCorrect={false}
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.username?.message}
              />
            )}
          />

          {/* Mot de passe */}
          <Controller
            control={control}
            name="password"
            rules={{
              required:  'Mot de passe requis',
              minLength: { value: 8, message: 'Min 8 caractères' },
              pattern: {
                value:   /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
                message: 'Doit contenir minuscule, majuscule et chiffre',
              },
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <View style={{ gap: 8 }}>
                <Input
                  label="Mot de passe"
                  placeholder="••••••••"
                  icon="lock-closed-outline"
                  isPassword
                  autoCapitalize="none"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.password?.message}
                />
                {/* Indicateur de force */}
                {strength && (
                  <View style={styles.strengthContainer}>
                    <View style={styles.strengthBarBg}>
                      <View style={[
                        styles.strengthBarFill,
                        {
                          width:           strength.width as any,
                          backgroundColor: strength.color,
                        },
                      ]} />
                    </View>
                    <Text style={[
                      styles.strengthLabel,
                      { color: strength.color },
                    ]}>
                      {strength.label}
                    </Text>
                  </View>
                )}
              </View>
            )}
          />

          {/* Confirmation mot de passe */}
          <Controller
            control={control}
            name="confirmPassword"
            rules={{
              required: 'Confirmation requise',
              validate: (val) =>
                val === password || 'Les mots de passe ne correspondent pas',
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input
                label="Confirmer le mot de passe"
                placeholder="••••••••"
                icon="shield-checkmark-outline"
                isPassword
                autoCapitalize="none"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                error={errors.confirmPassword?.message}
              />
            )}
          />

          {/* Conditions */}
          <View style={styles.termsRow}>
            <Ionicons
              name="shield-checkmark"
              size={14}
              color={Colors.textSecondary}
            />
            <Text style={styles.termsText}>
              En créant un compte, tu acceptes nos{' '}
              <Text style={styles.termsLink}>
                Conditions d'utilisation
              </Text>
            </Text>
          </View>

          {/* Bouton inscription */}
          <Button
            title="Créer mon compte"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            variant="secondary"
            size="lg"
            style={styles.submitButton}
          />

          {/* Lien connexion */}
          <View style={styles.loginRow}>
            <Text style={styles.loginText}>
              Déjà un compte ?
            </Text>
            <TouchableOpacity
              onPress={() => {
                dispatch(clearError());
                navigation.navigate('Login');
              }}
            >
              <Text style={styles.loginLink}>Se connecter</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow:        1,
    backgroundColor: Colors.background,
  },

  // ── Header ──
  headerGradient: {
    alignItems:        'center',
    paddingTop:        56,
    paddingBottom:     40,
    paddingHorizontal: 32,
  },
  backButton: {
    position: 'absolute',
    top:      56,
    left:     20,
    width:    40,
    height:   40,
    borderRadius:    20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent:  'center',
    alignItems:      'center',
  },
  logoContainer: {
    width:           72,
    height:          72,
    borderRadius:    36,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent:  'center',
    alignItems:      'center',
    marginBottom:    12,
  },
  logoEmoji: {
    fontSize: 36,
  },
  headerTitle: {
    fontSize:     24,
    fontWeight:   '800',
    color:        '#fff',
    marginBottom: 6,
  },
  headerSub: {
    fontSize: 14,
    color:    'rgba(255,255,255,0.85)',
  },

  // ── Formulaire ──
  formContainer: {
    flex:                 1,
    backgroundColor:      Colors.background,
    borderTopLeftRadius:  28,
    borderTopRightRadius: 28,
    marginTop:            -24,
    padding:              28,
    gap:                  16,
  },

  // ── Erreur ──
  errorBanner: {
    flexDirection:   'row',
    alignItems:      'center',
    gap:             8,
    backgroundColor: '#FFEBEE',
    padding:         12,
    borderRadius:    10,
    borderLeftWidth: 3,
    borderLeftColor: Colors.error,
  },
  errorBannerText: {
    flex:     1,
    color:    Colors.error,
    fontSize: 13,
  },

  // ── Indicateur force ──
  strengthContainer: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           10,
  },
  strengthBarBg: {
    flex:            1,
    height:          4,
    backgroundColor: Colors.border,
    borderRadius:    2,
    overflow:        'hidden',
  },
  strengthBarFill: {
    height:       4,
    borderRadius: 2,
  },
  strengthLabel: {
    fontSize:   11,
    fontWeight: '600',
    minWidth:   50,
  },

  // ── Conditions ──
  termsRow: {
    flexDirection: 'row',
    alignItems:    'flex-start',
    gap:           6,
    marginTop:     -4,
  },
  termsText: {
    flex:       1,
    fontSize:   12,
    color:      Colors.textSecondary,
    lineHeight: 18,
  },
  termsLink: {
    color:      Colors.primary,
    fontWeight: '600',
  },

  // ── Bouton ──
  submitButton: {
    marginTop: 4,
  },

  // ── Lien connexion ──
  loginRow: {
    flexDirection:  'row',
    justifyContent: 'center',
    alignItems:     'center',
    gap:            6,
    paddingBottom:  16,
  },
  loginText: {
    color:    Colors.textSecondary,
    fontSize: 15,
  },
  loginLink: {
    color:      Colors.secondary,
    fontWeight: '700',
    fontSize:   15,
  },
});