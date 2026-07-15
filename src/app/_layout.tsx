
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';

import { getDb } from '@/db/database';
import { seedInitialData } from '@/db/operations';

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useEffect(() => {
    const initApp = async () => {
      try {
        await getDb();
        await seedInitialData();
      } catch (e) {
        console.error('Error initializing app:', e);
      } finally {
        SplashScreen.hideAsync();
      }
    };
    initApp();
  }, []);

  return (
    <Stack>
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="add-transaction" options={{ presentation: 'modal', title: 'Nueva Transacción', headerStyle: { backgroundColor: '#141B2D' }, headerTintColor: '#fff' }} />
      <Stack.Screen name="add-installment" options={{ presentation: 'modal', title: 'Nueva Compra en Cuotas', headerStyle: { backgroundColor: '#141B2D' }, headerTintColor: '#fff' }} />
    </Stack>
  );
}
