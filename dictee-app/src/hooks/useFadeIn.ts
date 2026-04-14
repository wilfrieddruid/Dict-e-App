// src/hooks/useFadeIn.ts
import { useEffect, useRef } from 'react';
import { Animated }          from 'react-native';

export function useFadeIn(delay = 0) {
  const opacity     = useRef(new Animated.Value(0)).current;
  const translateY  = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue:         1,
        duration:        400,
        delay,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue:         0,
        delay,
        tension:         80,
        friction:        10,
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return {
    style: {
      opacity,
      transform: [{ translateY }],
    },
  };
}