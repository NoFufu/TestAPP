import { useId } from 'react';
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
    { k: 'tl', d: 'M11 25V19Q11 11 19 11H25', from: [11, 25], to: [25, 11], a: c.logoTop0, b: c.logoTop1 },
    { k: 'tr', d: 'M53 25V19Q53 11 45 11H39', from: [39, 11], to: [53, 25], a: c.logoTop1, b: c.logoTop0 },
    { k: 'bl', d: 'M11 39V45Q11 53 19 53H25', from: [11, 39], to: [25, 53], a: c.logoBL0, b: c.logoBL1 },
    { k: 'br', d: 'M53 39V45Q53 53 45 53H39', from: [53, 39], to: [39, 53], a: c.logoBR1, b: c.logoBR0 },
  ];
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" fill="none" accessible accessibilityRole="header" accessibilityLabel="Locara">
      <Defs>
        {corners.map((p) => (
          <LinearGradient key={p.k} id={`${id}${p.k}`} x1={p.from[0]} y1={p.from[1]} x2={p.to[0]} y2={p.to[1]} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={p.a} />
            <Stop offset="1" stopColor={p.b} />
          </LinearGradient>
        ))}
      </Defs>
      {corners.map((p) => <Path key={p.k} d={p.d} stroke={`url(#${id}${p.k})`} strokeWidth={7} strokeLinecap="round" />)}
    </Svg>
  );
}
