// // src/navigation/TabNavigator.tsx
// import React from 'react';
// import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
// import { Ionicons } from '@expo/vector-icons';
// import HomeScreen        from '../screens/home/HomeScreen';
// import MultiplayerScreen from '../screens/multiplayer/MultiplayerScreen';
// import ProfileScreen     from '../screens/profile/ProfileScreen';
// import { Colors }        from '../theme/colors';

// export type TabParams = {
//   Accueil:     undefined;
//   Multijoueur: undefined;
//   Profil:      undefined;
// };

// const Tab = createBottomTabNavigator<TabParams>();

// export default function TabNavigator() {
//   return (
//     <Tab.Navigator
//       screenOptions={({ route }) => ({
//         headerShown:             false,
//         tabBarActiveTintColor:   Colors.primary,
//         tabBarInactiveTintColor: Colors.textSecondary,
//         tabBarStyle: {
//           backgroundColor: Colors.cardBackground,
//           borderTopColor:  Colors.border,
//           borderTopWidth:  1,
//           height:          65,
//           paddingBottom:   10,
//           paddingTop:      6,
//         },
//         tabBarLabelStyle: {
//           fontSize:   11,
//           fontWeight: '600',
//         },
//         tabBarIcon: ({ focused, color, size }) => {
//           const icons: Record<string, [string, string]> = {
//             Accueil:     ['home',            'home-outline'],
//             Multijoueur: ['game-controller', 'game-controller-outline'],
//             Profil:      ['person-circle',   'person-circle-outline'],
//           };
//           const [active, inactive] = icons[route.name];
//           return (
//             <Ionicons
//               name={(focused ? active : inactive) as any}
//               size={size}
//               color={color}
//             />
//           );
//         },
//       })}
//     >
//       <Tab.Screen name="Accueil"     component={HomeScreen} />
//       <Tab.Screen name="Multijoueur" component={MultiplayerScreen} />
//       <Tab.Screen name="Profil"      component={ProfileScreen} />
//     </Tab.Navigator>
//   );
// }




// src/navigation/TabNavigator.tsx
import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity,
  StyleSheet, Animated, Dimensions,
} from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Svg, { Path }     from 'react-native-svg';
import { Ionicons }      from '@expo/vector-icons';
import HomeScreen        from '../screens/home/HomeScreen';
import MultiplayerScreen from '../screens/multiplayer/MultiplayerScreen';
import ProfileScreen     from '../screens/profile/ProfileScreen';
import { Colors }        from '../theme/colors';

const { width } = Dimensions.get('window');

export type TabParams = {
  Accueil:     undefined;
  Multijoueur: undefined;
  Profil:      undefined;
};

const Tab   = createBottomTabNavigator<TabParams>();
const TAB_W = width / 3;
const BAR_H = 90;

const TABS = [
  { name: 'Accueil',     icon: 'home',            iconOff: 'home-outline'            },
  { name: 'Multijoueur', icon: 'game-controller', iconOff: 'game-controller-outline' },
  { name: 'Profil',      icon: 'person-circle',   iconOff: 'person-circle-outline'   },
];

function CustomTabBar({ state, navigation }: any) {
  const curveX = useRef(
    new Animated.Value(TAB_W * state.index + TAB_W / 2)
  ).current;

  useEffect(() => {
    Animated.spring(curveX, {
      toValue:         TAB_W * state.index + TAB_W / 2,
      useNativeDriver: false,
      tension:         60,
      friction:        10,
    }).start();
  }, [state.index]);

  return (
    <AnimatedCurvedBar
      state={state}
      navigation={navigation}
      curveX={curveX}
    />
  );
}

function AnimatedCurvedBar({ state, navigation, curveX }: any) {
  const [cx, setCx] = React.useState(TAB_W * state.index + TAB_W / 2);

  const floatAnims = useRef(TABS.map(() => new Animated.Value(0))).current;
  const labelAnims = useRef(TABS.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    const id = curveX.addListener(({ value }: { value: number }) => {
      setCx(value);
    });
    return () => curveX.removeListener(id);
  }, []);

  useEffect(() => {
    TABS.forEach((_, i) => {
      const isActive = i === state.index;

      // Icône monte quand active
      Animated.spring(floatAnims[i], {
        toValue:         isActive ? -24 : 0,
        useNativeDriver: true,
        tension:         120,
        friction:        8,
      }).start();

      // Label monte AU-DESSUS de l'icône quand active
      Animated.spring(labelAnims[i], {
        toValue:         isActive ? -52 : 0,
        useNativeDriver: true,
        tension:         120,
        friction:        8,
      }).start();
    });
  }, [state.index]);

  const buildPath = (centerX: number) => {
    const w  = width;
    const h  = BAR_H;
    const r  = 40;
    const cw = 50;
    return [
      `M 0 0`,
      `L ${centerX - cw - 20} 0`,
      `Q ${centerX - cw} 0 ${centerX - r} ${r * 0.6}`,
      `Q ${centerX} ${r * 1.15} ${centerX + r} ${r * 0.6}`,
      `Q ${centerX + cw} 0 ${centerX + cw + 20} 0`,
      `L ${w} 0`,
      `L ${w} ${h}`,
      `L 0 ${h}`,
      `Z`,
    ].join(' ');
  };

  return (
    <View style={styles.container}>

      {/* ── SVG barre blanche avec creux ── */}
      <Svg
        width={width}
        height={BAR_H}
        style={StyleSheet.absoluteFill}
      >
        <Path
          d={buildPath(cx)}
          fill="#ffffff"          // ✅ blanc
        />
      </Svg>

      {/* Ombre portée sur la barre */}
      <View style={styles.shadow} pointerEvents="none" />

      {/* ── Tabs ── */}
      {TABS.map((tab, index) => {
        const isFocused = state.index === index;

        return (
          <TouchableOpacity
            key={tab.name}
            style={styles.tab}
            onPress={() => {
              if (!isFocused) {
                Animated.spring(curveX, {
                  toValue:         TAB_W * index + TAB_W / 2,
                  useNativeDriver: false,
                  tension:         60,
                  friction:        10,
                }).start();
                navigation.navigate(tab.name);
              }
            }}
            activeOpacity={0.8}
          >
            {/* ✅ Label AU-DESSUS de l'icône — monte avec elle */}
            <Animated.Text style={[
              styles.label,
              {
                color:     isFocused ? Colors.primary : Colors.textSecondary,
                fontWeight: isFocused ? '700' : '500',
                transform: [{ translateY: labelAnims[index] }],
                // Caché si inactif (position normale = sous l'icône donc invisible)
                opacity: isFocused ? 1 : 0,
              },
            ]}>
              {tab.name}
            </Animated.Text>

            {/* ✅ Icône — monte dans le creux si active */}
            <Animated.View style={[
              styles.iconWrap,
              {
                transform:       [{ translateY: floatAnims[index] }],
                backgroundColor: isFocused ? Colors.primary : 'transparent',
                shadowColor:     Colors.primary,
                shadowOpacity:   isFocused ? 0.4 : 0,
                shadowRadius:    10,
                shadowOffset:    { width: 0, height: 4 },
                elevation:       isFocused ? 10 : 0,
              },
            ]}>
              <Ionicons
                name={(isFocused ? tab.icon : tab.iconOff) as any}
                size={24}
                color={isFocused ? '#fff' : Colors.textSecondary}
              />
            </Animated.View>

            {/* Label inactif — visible sous l'icône */}
            {!isFocused && (
              <Text style={styles.labelInactive}>{tab.name}</Text>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Accueil"     component={HomeScreen} />
      <Tab.Screen name="Multijoueur" component={MultiplayerScreen} />
      <Tab.Screen name="Profil"      component={ProfileScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection:   'row',
    width:           width,
    height:          BAR_H,
    backgroundColor: 'transparent',
  },

  // Ombre portée sous la barre
  shadow: {
    position:        'absolute',
    top:             0,
    left:            0,
    right:           0,
    height:          4,
    shadowColor:     '#000',
    shadowOffset:    { width: 0, height: -4 },
    shadowOpacity:   0.08,
    shadowRadius:    8,
    elevation:       10,
  },

  tab: {
    flex:           1,
    alignItems:     'center',
    justifyContent: 'flex-end',
    height:         BAR_H,
    paddingBottom:  14,
    zIndex:         10,
  },

  iconWrap: {
    width:          72,
    height:         72,
    borderRadius:   86,
    alignItems:     'center',
    justifyContent: 'center',
  },

  // Label actif — monte AU-DESSUS de l'icône
  label: {
    fontSize:   11,
    position:   'absolute',
    bottom:     1,   // même baseline que l'icône inactive
  },

  // Label inactif — sous l'icône normalement
  labelInactive: {
    fontSize:   10,
    fontWeight: '500',
    color:      Colors.textSecondary,
    marginTop:  2,
  },
});
