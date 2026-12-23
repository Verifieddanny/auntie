import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useState } from 'react';
import { AnimatedSplash } from '@/features/splash/AnimatedSplash';

SplashScreen.preventAutoHideAsync(); // keep the still picture until we're ready

export default function RootLayout() {
  const [splashDone, setSplashDone] = useState(false);

  if (!splashDone) return <AnimatedSplash onDone={() => setSplashDone(true)} />;

  return (
    <Stack
      screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFC531' } }}
    />
  );
}