// Tata letak akar: memuat font, membaca data dari HP, lalu menampilkan navigasi.
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold } from '@expo-google-fonts/inter';
import { JetBrainsMono_400Regular, JetBrainsMono_600SemiBold, JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono';
import { Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold } from '@expo-google-fonts/outfit';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { useAplikasi } from '@/store/aplikasi';
import { warna } from '@/theme';

SplashScreen.preventAutoHideAsync();

export default function TataLetakAkar() {
  const [fontSiap, galatFont] = useFonts({
    Outfit_600SemiBold,
    Outfit_700Bold,
    Outfit_800ExtraBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    JetBrainsMono_400Regular,
    JetBrainsMono_600SemiBold,
    JetBrainsMono_700Bold,
    ...MaterialCommunityIcons.font,
  });
  const muat = useAplikasi((s) => s.muat);

  useEffect(() => {
    void muat();
  }, [muat]);

  useEffect(() => {
    if (fontSiap || galatFont) void SplashScreen.hideAsync();
  }, [fontSiap, galatFont]);

  if (!fontSiap && !galatFont) return null;

  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: warna.latar }, animation: 'slide_from_right' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="sambutan" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="materi/[slug]" />
        <Stack.Screen name="visualisasi/[slug]" />
        <Stack.Screen name="tebak/[slug]" />
        <Stack.Screen name="kuis/[slug]" />
        <Stack.Screen name="hasil" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="profil" />
        <Stack.Screen name="notifikasi" />
      </Stack>
    </>
  );
}
