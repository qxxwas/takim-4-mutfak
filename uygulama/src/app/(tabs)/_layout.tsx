import { Tabs } from 'expo-router';
import { Gezinme, NavSaglayici } from '../../lib/gezinme';
import { useUygulama } from '../../lib/uygulama';

export default function TabLayout() {
  const { R } = useUygulama();
  return (
    <NavSaglayici>
      <Tabs
        tabBar={(props) => <Gezinme {...(props as unknown as Parameters<typeof Gezinme>[0])} />}
        screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: R.arkaplan } }}
      >
        <Tabs.Screen name="index" options={{ title: 'Ana Sayfa' }} />
        <Tabs.Screen name="tarifler" options={{ title: 'Tarifler' }} />
        <Tabs.Screen name="elindekiler" options={{ title: 'Elimdekiler' }} />
        <Tabs.Screen name="alisveris" options={{ title: 'Alışveriş' }} />
        <Tabs.Screen name="stok" options={{ title: 'Stok' }} />
        <Tabs.Screen name="sor" options={{ title: 'Sor' }} />
      </Tabs>
    </NavSaglayici>
  );
}
