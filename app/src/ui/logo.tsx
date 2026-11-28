import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useColors } from './theme';
import { logo } from './tokens';

/**
 * Locara-Symbol: vier offene, abgerundete Sucher-Ecken (Fokus-Rahmen). Ohne Kachel, Rahmen, Schatten und ohne Schriftzug.
 * Farben je Theme aus den Tokens logoTop/BL/BR (Kontrast-Varianten: dunkler Grund = lila + weiß, heller Grund = lila + dunkel).
 */
export function LocaraMark({ size = logo.size }: { size?: number }) {
  const c = useColors();
  // Mehrere Instanzen (Home + Entdecken liegen gleichzeitig im Speicher) brauchen eigene Verlaufs-IDs.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  const corners = [
    { k: 'tl', d: 'M11 22V18Q11 11 18 11H22', from: [11, 22], to: [22, 11], a: c.logoTop0, b: c.logoTop1 },
    { k: 'tr', d: 'M53 22V18Q53 11 46 11H42', from: [42, 11], to: [53, 22], a: c.logoTop1, b: c.logoTop0 },
    { k: 'bl', d: 'M11 42V46Q11 53 18 53H22', from: [11, 42], to: [22, 53], a: c.logoBL0, b: c.logoBL1 },
    { k: 'br', d: 'M53 42V46Q53 53 46 53H42', from: [53, 42], to: [42, 53], a: c.logoBR1, b: c.logoBR0 },
  ];
  return (
    <View accessible accessibilityRole="header" accessibilityLabel="Locara">
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none">
      <Defs>
        {corners.map((p) => (
          <LinearGradient key={p.k} id={`${id}${p.k}`} x1={p.from[0]} y1={p.from[1]} x2={p.to[0]} y2={p.to[1]} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={p.a} />
            <Stop offset="1" stopColor={p.b} />
          </LinearGradient>
        ))}
      </Defs>
      {corners.map((p) => <Path key={p.k} d={p.d} stroke={`url(#${id}${p.k})`} strokeWidth={6} strokeLinecap="round" />)}
    </Svg>
    </View>
  );
}
