import { useId } from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useColors } from './theme';
import { logo } from './tokens';

/**
 * Locara-Symbol: zwei offene, abgerundete Sucher-Ecken (Frame-Entwurf). Ohne Kachel, Rahmen oder Schatten.
 * Geometrie aus locara-logo.svg; Farben je Theme aus den Tokens logoA0…logoB1. Kein Schriftzug neben dem Symbol.
 */
export function LocaraMark({ size = logo.size }: { size?: number }) {
  const c = useColors();
  // Mehrere Instanzen (Home + Entdecken liegen gleichzeitig im Speicher) brauchen eigene Verlaufs-IDs.
  const id = useId().replace(/[^a-zA-Z0-9]/g, '');
  return (
    <Svg width={size} height={size} viewBox="-3 0 64 64" fill="none" accessible accessibilityRole="header" accessibilityLabel="Locara">
      <Defs>
        <LinearGradient id={`${id}a`} x1="12" y1="22" x2="39" y2="8" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={c.logoA0} />
          <Stop offset="1" stopColor={c.logoA1} />
        </LinearGradient>
        <LinearGradient id={`${id}b`} x1="12" y1="40" x2="33" y2="56" gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={c.logoB0} />
          <Stop offset="1" stopColor={c.logoB1} />
        </LinearGradient>
      </Defs>
      <Path d="M15 24V19Q15 11 23 11H43" stroke={`url(#${id}a)`} strokeWidth={9} strokeLinecap="round" />
      <Path d="M15 40V45Q15 53 23 53H35" stroke={`url(#${id}b)`} strokeWidth={9} strokeLinecap="round" />
    </Svg>
  );
}
