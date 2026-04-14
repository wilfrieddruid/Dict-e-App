
// src/navigation/AppNavigator.tsx
import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View } from 'react-native';

import AuthNavigator       from './AuthNavigator';
import TabNavigator        from './TabNavigator';
import StatisticsScreen    from '../screens/profile/StatisticsScreen';
import LevelDetailScreen   from '../screens/dictation/LevelDetailScreen';
import DictationScreen     from '../screens/dictation/DictationScreen';
import ResultsScreen       from '../screens/dictation/ResultsScreen';
import HistoryScreen from '../screens/profile/HistoryScreen';
import SettingsScreen from '../screens/profile/SettingsScreen';

import { useAppDispatch, useAppSelector } from '../store/store';
import { loadStoredAuth }  from '../store/slices/authSlice';
import { Colors }          from '../theme/colors';

const Stack = createNativeStackNavigator();

function AppStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false  }}>
      <Stack.Screen name="Tabs"        component={TabNavigator} />
      <Stack.Screen name="Statistics"  component={StatisticsScreen} />
      <Stack.Screen name="LevelDetail" component={LevelDetailScreen} />
      <Stack.Screen name="Dictation"   component={DictationScreen} />
      <Stack.Screen name="Results"     component={ResultsScreen} />
      <Stack.Screen name="History" component={HistoryScreen} />
      <Stack.Screen name="Settings" component={SettingsScreen} />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, isLoading } = useAppSelector(
    (s) => s.auth
  );

  useEffect(() => {
    dispatch(loadStoredAuth());
  }, []);

  if (isLoading) {
    return (
      <View style={{
        flex:            1,
        justifyContent:  'center',
        alignItems:      'center',
        backgroundColor: Colors.background,
      }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppStack /> : <AuthNavigator />}
    </NavigationContainer>
  );
}