// Empat tab utama: Beranda, Materi, Kuis, Progres.
import { Redirect, Tabs } from 'expo-router';
import { Ikon } from '@/components/Ikon';
import { GagalMemuat } from '@/components/Keadaan';
import { useAplikasi } from '@/store/aplikasi';
import { font, warna } from '@/theme';

export default function TataLetakTab() {
  const status = useAplikasi((s) => s.status);
  const profil = useAplikasi((s) => s.profil);

  if (status === 'gagal') return <GagalMemuat />;
  // Pengguna baru diarahkan ke layar sambutan untuk mengisi nama panggilan.
  if (status === 'siap' && !profil) return <Redirect href="/sambutan" />;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: warna.primer,
        tabBarInactiveTintColor: warna.teksSekunder,
        tabBarLabelStyle: { fontFamily: font.teksSedang, fontSize: 13 },
        tabBarStyle: { backgroundColor: warna.putih, borderTopColor: warna.garis, height: 68, paddingTop: 6 },
        sceneStyle: { backgroundColor: warna.latar },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Beranda', tabBarIcon: ({ color, focused }) => <Ikon nama={focused ? 'home' : 'home-outline'} ukuran={26} warna={color} /> }}
      />
      <Tabs.Screen
        name="materi"
        options={{
          title: 'Materi',
          tabBarIcon: ({ color, focused }) => <Ikon nama={focused ? 'book-open-page-variant' : 'book-open-page-variant-outline'} ukuran={26} warna={color} />,
        }}
      />
      <Tabs.Screen name="kuis" options={{ title: 'Kuis', tabBarIcon: ({ color }) => <Ikon nama="bullseye" ukuran={26} warna={color} /> }} />
      <Tabs.Screen name="progres" options={{ title: 'Progres', tabBarIcon: ({ color }) => <Ikon nama="trending-up" ukuran={26} warna={color} /> }} />
    </Tabs>
  );
}
