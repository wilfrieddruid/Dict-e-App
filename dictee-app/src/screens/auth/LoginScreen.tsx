// src/screens/auth/LoginScreen.tsx
import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, KeyboardAvoidingView,
  Platform, StatusBar, Image
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
// import { useDispatch, useSelector } from 'react-redux';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useForm, Controller } from 'react-hook-form';

import { login, clearError }  from '../../store/slices/authSlice';
import { RootState, AppDispatch } from '../../store/store';
import { AuthStackParams }    from '../../navigation/AuthNavigator';
import Input                  from '../../components/common/Input';
import Button                 from '../../components/common/Button';
import { Colors }             from '../../theme/colors';

type NavProp = NativeStackNavigationProp<AuthStackParams, 'Login'>;

interface LoginForm {
  email:    string;
  password: string;
}

export default function LoginScreen() {
  const navigation = useNavigation<NavProp>();
  const dispatch = useAppDispatch();

const { isLoading, error } = useAppSelector((s) => s.auth);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({
    defaultValues: { email: '', password: '' },
  });

  // Effacer l'erreur quand on quitte
  useEffect(() => {
    return () => { dispatch(clearError()); };
  }, []);

  const onSubmit = (data: LoginForm) => {
    dispatch(login({ email: data.email, password: data.password }));
  };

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
        {/* ── Header illustré ── */}
        <LinearGradient
          colors={['#4A90E2', '#357ABD']}
          style={styles.headerGradient}
        >
          <View style={styles.logoContainer}>
            <Text style={styles.logoEmoji}>🎓</Text>
            {/* <Image 
        source={require('../../../assets/logo_transparent.png')} 
        style={{ width: 140, height: 120 }}
      /> */}
          </View>
          <Text style={styles.appName}>Dictée App</Text>
          <Text style={styles.tagline}>
            Améliore ton orthographe en t'amusant
          </Text>
        </LinearGradient>

        {/* ── Formulaire ── */}
        <View style={styles.formContainer}>
          <Text style={styles.formTitle}>Connexion</Text>
          <Text style={styles.formSubtitle}>
            Connectez vous afin de beneficer d'une experience 
          </Text>

          {/* Erreur globale */}
          {error && (
            <View style={styles.errorBanner}>
              <Ionicons
                name="alert-circle"
                size={18}
                color={Colors.error}
              />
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

          {/* Mot de passe */}
          <Controller
            control={control}
            name="password"
            rules={{ required: 'Mot de passe requis' }}
            render={({ field: { onChange, onBlur, value } }) => (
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
            )}
          />

          {/* Mot de passe oublié */}
          <TouchableOpacity
            style={styles.forgotButton}
            onPress={() => {/* TODO */}}
          >
            <Text style={styles.forgotText}>
              Mot de passe oublié ?
            </Text>
          </TouchableOpacity>

          {/* Bouton connexion */}
          <Button
            title="Se connecter"
            onPress={handleSubmit(onSubmit)}
            loading={isLoading}
            size="lg"
            style={styles.submitButton}
          />

          {/* Divider */}
          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>ou</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Lien inscription */}
          <View style={styles.registerRow}>
            <Text style={styles.registerText}>
              Pas encore de compte ?
            </Text>
            <TouchableOpacity
              onPress={() => {
                dispatch(clearError());
                navigation.navigate('Register');
              }}
            >
              <Text style={styles.registerLink}>
                S'inscrire
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
    backgroundColor: Colors.background,
  },

  // ── Header ──
  headerGradient: {
    alignItems:      'center',
    paddingTop:      85,
    paddingBottom:   55,
    paddingHorizontal: 32,
  },
  logoContainer: {
    width:           150,
    height:          150,
    borderRadius:    90,
    backgroundColor: 'rgba(255,255,255,0.25)',
    // backgroundColor: Colors.background,
    justifyContent:  'center',
    alignItems:      'center',
    marginBottom:    12,
  },
  logoEmoji: {
    fontSize: 60,
  },
  appName: {
    fontSize:     29,
    fontWeight:   '800',
    color:        '#fff',
    marginBottom: 3,
  },
  tagline: {
    fontSize:  14,
    color:     'rgba(255,255,255,0.85)',
    textAlign: 'center',
  },

  // ── Formulaire ──
  formContainer: {
    flex:              1,
    backgroundColor:   Colors.background,
    borderRadius: 43,
    // borderTopLeftRadius:  30,
    // borderTopRightRadius: 30,
    marginTop:         -30,
    padding:           29,
    gap:               16,
  },
  formTitle: {
    fontSize:   30,
    fontWeight: '800',
    color:      Colors.textPrimary,
  },
  formSubtitle: {
    fontSize:    15,
    color:       Colors.textSecondary,
    marginTop:   -10,
    marginBottom: 12,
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

  // ── Actions ──
  forgotButton: {
    alignSelf:  'flex-end',
    marginTop:  -8,
  },
  forgotText: {
    color:      Colors.primary,
    fontSize:   13,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: 8,
  },

  // ── Divider ──
  divider: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           12,
  },
  dividerLine: {
    flex:            1,
    height:          2,
    backgroundColor: Colors.border,
  },
  dividerText: {
    color:    Colors.textSecondary,
    fontSize: 13,
  },

  // ── Inscription ──
  registerRow: {
    flexDirection:  'row',
    justifyContent: 'center',
    alignItems:     'center',
    gap:            6,
  },
  registerText: {
    color:    Colors.textSecondary,
    fontSize: 15,
  },
  registerLink: {
    color:      Colors.primary,
    fontWeight: '700',
    fontSize:   15,
  },
});