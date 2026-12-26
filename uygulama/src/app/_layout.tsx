import { DefaultTheme, DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { UygulamaSaglayici, useUygulama } from '../lib/uygulama';
import { YAZI } from '../lib/tema';

function Kok() {
  const { R, koyu } = useUygulama();
  const temel = koyu ? DarkTheme : DefaultTheme;
  const tema = {
    ...temel,
    colors: {
      ...temel.colors,
      background: R.arkaplan,
      card: R.arkaplan,
      text: R.murekkep,
      border: R.tan,
      primary: R.terracotta,
      notification: R.terracotta,
    },
  };
  const baslik = {
    headerStyle: { backgroundColor: R.arkaplan },
    headerShadowVisible: false,
    // Sunucu çıktısında ekran genişliği 0'dır; kütüphane başlık kutusuna `genişlik - 32` (negatif) verip hydration
    // uyuşmazlığı yaratıyordu. Üst sınırı sabit tutuyoruz.
    headerTitleContainerStyle: { maxWidth: '100%' as const },
    headerTintColor: R.olive,
    headerTitleStyle: { color: R.murekkep, fontWeight: '700' as const, fontFamily: YAZI.baslik, fontSize: 20 },
    contentStyle: { backgroundColor: R.arkaplan },
  };
  return (
    <ThemeProvider value={tema}>
      <Stack>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="tarif/[id]" options={{ title: 'Tarif Detayı', headerBackTitle: 'Geri', ...baslik }} />
        <Stack.Screen name="favoriler" options={{ title: 'Favoriler', headerBackTitle: 'Geri', ...baslik }} />
        <Stack.Screen name="fiyatlar" options={{ title: 'Malzeme Fiyatları', headerBackTitle: 'Geri', ...baslik }} />
        <Stack.Screen name="paralel" options={{ title: 'Paralel Pişirme', headerBackTitle: 'Geri', ...baslik }} />
        <Stack.Screen name="zaman-makinesi" options={{ title: 'Zaman Makinesi', headerBackTitle: 'Geri', ...baslik }} />
        <Stack.Screen name="+not-found" options={{ title: 'Sayfa Bulunamadı', ...baslik }} />
      </Stack>
      <StatusBar style={koyu ? 'light' : 'dark'} backgroundColor={R.arkaplan} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <UygulamaSaglayici>
      <Kok />
    </UygulamaSaglayici>
  );
}
