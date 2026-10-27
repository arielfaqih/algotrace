// Semua ikon aplikasi memakai MaterialCommunityIcons dari @expo/vector-icons
// (sudah termasuk di Expo Go). Daftar nama ikon: https://icons.expo.fyi
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import type { ComponentProps } from 'react';
import type { ColorValue } from 'react-native';

export type NamaIkon = ComponentProps<typeof MaterialCommunityIcons>['name'];

type Props = {
  nama: NamaIkon | string;
  ukuran?: number;
  warna?: ColorValue;
};

export function Ikon({ nama, ukuran = 20, warna = '#161B2A' }: Props) {
  return <MaterialCommunityIcons name={nama as NamaIkon} size={ukuran} color={warna as string} />;
}
