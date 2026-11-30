import { Ionicons } from '@expo/vector-icons';
import Tabs from 'expo-router/js-tabs';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';
import { farben } from '../../ui/theme';

type IconName = ComponentProps<typeof Ionicons>['name'];
const icon = (name: IconName) => ({ color, size }: { color: ColorValue; size: number }) => (
  <Ionicons name={name} color={String(color ?? farben.textLeise)} size={size} />
);

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerStyle: { backgroundColor: farben.dunkel },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        tabBarActiveTintColor: farben.dunkel,
        tabBarInactiveTintColor: farben.textLeise,
        tabBarActiveBackgroundColor: '#FFF4D6',
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Rechner', tabBarIcon: icon('calculator-outline') }} />
      <Tabs.Screen name="pruefbuch" options={{ title: 'Prüfbuch', tabBarIcon: icon('clipboard-outline') }} />
      <Tabs.Screen name="ablegereife" options={{ title: 'Ablegereife', tabBarIcon: icon('warning-outline') }} />
      <Tabs.Screen name="wissen" options={{ title: 'Tabellen', tabBarIcon: icon('book-outline') }} />
    </Tabs>
  );
}
