
// // App.tsx
// import React from 'react';
// import { Provider } from 'react-redux';
// import { StatusBar } from 'expo-status-bar';
// import { store } from './src/store/store';
// import AppNavigator from './src/navigation/AppNavigator';

// export default function App() {
//   return (
//     <Provider store={store}>
//       <StatusBar style="auto" />
//       <AppNavigator />
//     </Provider>
//   );
// }

// App.tsx — version finale avec splash
import React, { useEffect, useState } from 'react';
import { Provider }            from 'react-redux';
import { StatusBar }           from 'expo-status-bar';
import * as SplashScreen       from 'expo-splash-screen';
import * as Font               from 'expo-font';
import { View, Text, StyleSheet } from 'react-native';
import { store }               from './src/store/store';
import AppNavigator            from './src/navigation/AppNavigator';

// Garde le splash affiché pendant le chargement
SplashScreen.preventAutoHideAsync();

export default function App() {
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    async function prepare() {
      try {
        // Simule un chargement minimal (fonts, config, etc.)
        await new Promise(resolve => setTimeout(resolve, 800));
      } catch (e) {
        console.warn(e);
      } finally {
        setAppReady(true);
        await SplashScreen.hideAsync();
      }
    }
    prepare();
  }, []);

  if (!appReady) return null;

  return (
    <Provider store={store}>
      <StatusBar style="light" />
      <AppNavigator />
    </Provider>
  );
}