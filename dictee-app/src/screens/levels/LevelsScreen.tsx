// src/screens/levels/LevelsScreen.tsx
import React from 'react';
import { View, Text } from 'react-native';
import { Colors } from '../../theme/colors';
export default function LevelsScreen() {
  return (
    <View style={{ flex: 1, justifyContent: 'center', 
                   alignItems: 'center', backgroundColor: Colors.background }}>
      <Text style={{ color: Colors.textPrimary }}>Levels Screen</Text>
    </View>
  );
}