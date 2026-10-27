// Logo AlgoTrace dari tim UI/UX.
// File PNG (logo.png, logo@2x.png, logo@3x.png) dibuat dari assets/sumber-svg.
// React Native otomatis memilih @2x/@3x sesuai kepadatan layar, jadi logo tetap tajam.
import { Image } from 'react-native';

const LOGO = require('@/assets/images/logo.png');
const LOGO_LENGKAP = require('@/assets/images/logo-lengkap.png');
const RASIO_LOGO_LENGKAP = 246 / 72;

/** Logo kotak (tanpa tulisan). */
export function Logo({ ukuran = 48 }: { ukuran?: number }) {
  return <Image source={LOGO} style={{ width: ukuran, height: ukuran }} resizeMode="contain" />;
}

/** Logo dengan tulisan "AlgoTrace" dan "INFORMATIKA SMA/SMK". */
export function LogoLengkap({ lebar = 246 }: { lebar?: number }) {
  return (
    <Image
      source={LOGO_LENGKAP}
      style={{ width: lebar, maxWidth: '100%', height: undefined, aspectRatio: RASIO_LOGO_LENGKAP }}
      resizeMode="contain"
      accessibilityRole="image"
      accessibilityLabel="AlgoTrace, Informatika SMA/SMK"
    />
  );
}
