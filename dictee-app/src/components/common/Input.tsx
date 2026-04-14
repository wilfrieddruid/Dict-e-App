// src/components/common/Input.tsx
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, TextInputProps, ViewStyle,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../../theme/colors';

interface Props extends TextInputProps {
  label?:       string;
  error?:       string;
  icon?:        keyof typeof Ionicons.glyphMap;
  containerStyle?: ViewStyle;
  isPassword?:  boolean;
}

export default function Input({
  label, error, icon,
  containerStyle, isPassword = false,
  ...props
}: Props) {
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused,    setIsFocused]    = useState(false);

  return (
    <View style={[styles.container, containerStyle]}>
      {/* Label */}
      {label && (
        <Text style={styles.label}>{label}</Text>
      )}

      {/* Input wrapper */}
      <View style={[
        styles.inputWrapper,
        isFocused && styles.inputFocused,
        error     && styles.inputError,
      ]}>
        {/* Icône gauche */}
        {icon && (
          <Ionicons
            name={icon}
            size={18}
            color={isFocused ? Colors.primary : Colors.textSecondary}
            style={styles.iconLeft}
          />
        )}

        {/* Champ texte */}
        <TextInput
          {...props}
          style={[styles.input, props.style]}
          placeholderTextColor={Colors.textLight}
          secureTextEntry={isPassword && !showPassword}
          onFocus={(e) => {
            setIsFocused(true);
            props.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            props.onBlur?.(e);
          }}
        />

        {/* Icône œil (mot de passe) */}
        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword(prev => !prev)}
            style={styles.eyeButton}
          >
            <Ionicons
              name={showPassword ? 'eye-off-outline' : 'eye-outline'}
              size={18}
              color={Colors.textSecondary}
            />
          </TouchableOpacity>
        )}
      </View>

      {/* Message d'erreur */}
      {error && (
        <View style={styles.errorRow}>
          <Ionicons
            name="alert-circle"
            size={13}
            color={Colors.error}
          />
          <Text style={styles.errorText}>{error}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    fontSize:   13,
    fontWeight: '600',
    color:      Colors.textPrimary,
  },
  inputWrapper: {
    flexDirection:   'row',
    alignItems:      'center',
    backgroundColor: Colors.inputBackground,
    borderRadius:    12,
    borderWidth:     1.5,
    borderColor:     Colors.border,
    paddingHorizontal: 14,
    height:          52,
  },
  inputFocused: {
    borderColor:     Colors.primary,
    backgroundColor: '#EEF5FF',
  },
  inputError: {
    borderColor: Colors.error,
  },
  iconLeft: {
    marginRight: 10,
  },
  input: {
    flex:      1,
    fontSize:  15,
    color:     Colors.textPrimary,
    height:    52,
  },
  eyeButton: {
    padding:    4,
    marginLeft: 8,
  },
  errorRow: {
    flexDirection: 'row',
    alignItems:    'center',
    gap:           4,
  },
  errorText: {
    fontSize: 12,
    color:    Colors.error,
  },
});