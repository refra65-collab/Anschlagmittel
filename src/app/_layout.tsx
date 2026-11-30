import { Stack } from 'expo-router/stack';
import { StatusBar } from 'expo-status-bar';
import { farben } from '../ui/theme';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: farben.dunkel },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: farben.hintergrund },
          headerBackTitle: 'Zurück',
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="pruefbuch/neu" options={{ title: 'Anschlagmittel erfassen' }} />
        <Stack.Screen name="pruefbuch/[id]" options={{ title: 'Anschlagmittel' }} />
        <Stack.Screen name="pruefbuch/pruefung" options={{ title: 'Prüfung eintragen' }} />
      </Stack>
    </>
  );
}
