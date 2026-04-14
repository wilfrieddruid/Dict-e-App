// src/components/common/Button.tsx
import React from 'react';
import {
  TouchableOpacity, Text, ActivityIndicator,
  StyleSheet, ViewStyle, TextStyle,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../../theme/colors';

interface Props {
  title:      string;
  onPress:    () => void;
  loading?:   boolean;
  disabled?:  boolean;
  variant?:   'primary' | 'secondary' | 'outline' | 'danger';
  size?:      'sm' | 'md' | 'lg';
  style?:     ViewStyle;
  textStyle?: TextStyle;
  icon?:      React.ReactNode;
}

export default function Button({
  title, onPress, loading = false,
  disabled = false, variant = 'primary',
  size = 'md', style, textStyle, icon,
}: Props) {
  const isDisabled = disabled || loading;

  const sizeStyles = {
    sm: { paddingVertical: 10, paddingHorizontal: 16, borderRadius: 10 },
    md: { paddingVertical: 14, paddingHorizontal: 24, borderRadius: 12 },
    lg: { paddingVertical: 18, paddingHorizontal: 32, borderRadius: 14 },
  };

  const textSizes = {
    sm: 13, md: 15, lg: 17,
  };

  if (variant === 'primary') {
    return (
      <TouchableOpacity
        onPress={onPress}
        disabled={isDisabled}
        activeOpacity={0.85}
        style={[{ borderRadius: sizeStyles[size].borderRadius }, style]}
      >
        <LinearGradient
          colors={isDisabled ? ['#B0BEC5', '#90A4AE'] : ['#4A90E2', '#357ABD']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.base, sizeStyles[size]]}
        >
          {loading ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              {icon}
              <Text style={[
                styles.textPrimary,
                { fontSize: textSizes[size] },
                textStyle,
              ]}>
                {title}
              </Text>
            </>
          )}
        </LinearGradient>
      </TouchableOpacity>
    );
  }

  const variantStyles = {
    secondary: {
      bg:   Colors.secondary,
      text: '#fff',
    },
    outline: {
      bg:     'transparent',
      text:   Colors.primary,
      border: Colors.primary,
    },
    danger: {
      bg:   Colors.error,
      text: '#fff',
    },
  };

  const vs = variantStyles[variant as keyof typeof variantStyles];

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={isDisabled}
      activeOpacity={0.85}
      style={[
        styles.base,
        sizeStyles[size],
        {
          backgroundColor: isDisabled ? '#B0BEC5' : vs.bg,
          borderWidth:     variant === 'outline' ? 1.5 : 0,
          borderColor:     variant === 'outline' ? vs.border : undefined,
          opacity:         isDisabled ? 0.7 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          color={variant === 'outline' ? Colors.primary : '#fff'}
          size="small"
        />
      ) : (
        <>
          {icon}
          <Text style={[
            styles.textBase,
            { fontSize: textSizes[size], color: vs.text },
            textStyle,
          ]}>
            {title}
          </Text>
        </>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection:  'row',
    alignItems:     'center',
    justifyContent: 'center',
    gap:            8,
  },
  textPrimary: {
    color:      '#fff',
    fontWeight: '700',
  },
  textBase: {
    fontWeight: '700',
  },
});