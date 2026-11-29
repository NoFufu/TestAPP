import { BarlowCondensed_500Medium, BarlowCondensed_600SemiBold, BarlowCondensed_700Bold, useFonts } from '@expo-google-fonts/barlow-condensed';
import { SplashScreen, Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AuthProvider } from '../src/lib/auth';
import { StoreProvider } from '../src/store';
import { useColors } from '../src/ui';

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const c = useColors();
  const [loaded, error] = useFonts({ BarlowCondensed_500Medium, BarlowCondensed_600SemiBold, BarlowCondensed_700Bold });
  useEffect(() => { if (loaded || error) SplashScreen.hideAsync().catch(() => {}); }, [loaded, error]);
  if (!loaded && !error) return null;
  return (
    <AuthProvider>
    <StoreProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.paper } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="spot/[id]" options={{ presentation: 'modal' }} />
        <Stack.Screen name="search" options={{ presentation: 'modal' }} />
        <Stack.Screen name="chat/[uid]" />
        <Stack.Screen name="send-spot" options={{ presentation: 'modal' }} />
        <Stack.Screen name="login" options={{ presentation: 'modal' }} />
        <Stack.Screen name="add-photo" options={{ presentation: 'modal' }} />
        <Stack.Screen name="mine" options={{ presentation: "modal" }} />
        <Stack.Screen name="edit-spot" options={{ presentation: "modal" }} />
        <Stack.Screen name="report" options={{ presentation: "modal" }} />
        <Stack.Screen name="review" options={{ presentation: "modal" }} />
        <Stack.Screen name="add-to-list" options={{ presentation: "modal" }} />
        <Stack.Screen name="list/[id]" options={{ presentation: "modal" }} />
        <Stack.Screen name="shared/[token]" options={{ presentation: "modal" }} />
        <Stack.Screen name="guide/[key]" options={{ presentation: "modal" }} />
        <Stack.Screen name="collection/[key]" options={{ presentation: "modal" }} />
        <Stack.Screen name="start-photos" options={{ presentation: "modal" }} />
        <Stack.Screen name="feedback" options={{ presentation: "modal" }} />
      </Stack>
    </StoreProvider>
    </AuthProvider>
  );
}
