// navigation/AppNavigator.tsx – D1: three bottom tabs (icon + word) and a stack for detail / Comfort view.
import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { DefaultTheme, NavigationContainer, type Theme as NavTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { StatusBar } from 'expo-status-bar';
import { useMemo } from 'react';
import { useTheme } from '../hooks/useSettings';
import { ArtworkDetailScreen } from '../screens/ArtworkDetailScreen';
import { ComfortViewScreen } from '../screens/ComfortViewScreen';
import { SavedScreen } from '../screens/SavedScreen';
import { SearchScreen } from '../screens/SearchScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AppTabBar } from './AppTabBar';
import { LABEL_FONT_SIZE, TAB_ICON_SIZE } from './tabBarLayout';
import type { RootStackParamList, TabParamList } from './types';

const Tab = createBottomTabNavigator<TabParamList>();
const Stack = createNativeStackNavigator<RootStackParamList>();

const TAB_ICONS: Record<keyof TabParamList, [keyof typeof Ionicons.glyphMap, keyof typeof Ionicons.glyphMap]> = {
  Search: ['search', 'search-outline'],
  Saved: ['heart', 'heart-outline'],
  Settings: ['settings', 'settings-outline'],
};

function Tabs() {
  const t = useTheme();
  return (
    <Tab.Navigator
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color }) => (
          <Ionicons name={TAB_ICONS[route.name][focused ? 0 : 1]} size={TAB_ICON_SIZE} color={color} />
        ),
        tabBarActiveTintColor: t.colors.primary,
        tabBarInactiveTintColor: t.colors.textSecondary,
        tabBarLabelStyle: { fontSize: LABEL_FONT_SIZE, fontWeight: '700' },
        // Labels follow the phone's font size (Raili); AppTabBar makes room for them.
        tabBarAllowFontScaling: true,
        tabBarStyle: {
          backgroundColor: t.colors.surface,
          borderTopColor: t.colors.border,
          borderTopWidth: t.borderWidth,
        },
      })}
    >
      <Tab.Screen name="Search" component={SearchScreen} options={{ tabBarAccessibilityLabel: 'Search' }} />
      <Tab.Screen name="Saved" component={SavedScreen} options={{ tabBarAccessibilityLabel: 'Saved works' }} />
      <Tab.Screen name="Settings" component={SettingsScreen} options={{ tabBarAccessibilityLabel: 'Settings' }} />
    </Tab.Navigator>
  );
}

export function AppNavigator() {
  const t = useTheme();
  const navTheme: NavTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: t.name === 'highContrast',
      colors: {
        ...DefaultTheme.colors,
        primary: t.colors.primary,
        background: t.colors.background,
        card: t.colors.surface,
        text: t.colors.text,
        border: t.colors.border,
      },
    }),
    [t],
  );

  return (
    <NavigationContainer theme={navTheme}>
      <StatusBar style={t.statusBar} />
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Tabs" component={Tabs} />
        <Stack.Screen name="ArtworkDetail" component={ArtworkDetailScreen} />
        <Stack.Screen
          name="ComfortView"
          component={ComfortViewScreen}
          options={{ presentation: 'fullScreenModal', animation: 'fade' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
