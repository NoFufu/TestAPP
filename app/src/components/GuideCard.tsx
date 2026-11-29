import { Image } from 'expo-image';
import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { SpotImage } from '../data/spots';
import type { Guide } from '../lib/guides';
import { Avatar, GlowPress, LocaraMark, T, grid, guideCard, radius, space, useColors } from '../ui';

/** Große Guide-Kachel: ganzes Foto, „TOP n“ groß, Titel, Autor. Gleich im Feed und oben im Guide-Screen. */
export function GuideBanner({ guide, cover, count, compact }: { guide: Guide; cover: SpotImage; count: number; compact?: boolean }) {
  const c = useColors();
  const who = guide.creator?.username ? `@${guide.creator.username}` : 'Locara-Team';
  return (
    <View style={[st.banner, { borderColor: c.accent, height: compact ? guideCard.height - space.xl * 2 : guideCard.height }]}>
      <Image source={cover} contentFit="cover" style={StyleSheet.absoluteFill} />
      <Svg style={StyleSheet.absoluteFill} width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={`guide-${guide.key}`} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#000000" stopOpacity={0.35} />
            <Stop offset="0.45" stopColor="#000000" stopOpacity={0.1} />
            <Stop offset="1" stopColor="#000000" stopOpacity={0.85} />
          </LinearGradient>
        </Defs>
        <Rect x="0" y="0" width="100%" height="100%" fill={`url(#guide-${guide.key})`} />
      </Svg>
      <View style={st.topRow}>
        <T variant="signMeta" color="onPhoto" style={st.label}>GUIDE</T>
        <View style={{ flex: 1 }} />
        <T variant="hero" color="onPhoto" style={st.num}>{count}</T>
        <T variant="signMeta" color="onPhoto" style={st.top}>TOP</T>
      </View>
      <View style={st.bottom}>
        <T variant="title" color="onPhoto" numberOfLines={2}>{guide.title}</T>
        <View style={st.by}>
          {guide.creator ? <Avatar size={guideCard.avatar} source={guide.creator.avatar_url ? { uri: guide.creator.avatar_url } : undefined} ring="accent"
            initials={guide.creator.username?.slice(0, 1).toUpperCase()} /> : <LocaraMark size={guideCard.avatar} />}
          <T variant="label" color="onPhoto">von {who}</T>
        </View>
      </View>
    </View>
  );
}

export function GuideCard({ guide, cover, count }: { guide: Guide; cover: SpotImage; count: number }) {
  return (
    <View style={st.wrap}>
      <GlowPress rounded={radius.card} onPress={() => router.push(`/guide/${guide.key}`)} accessibilityRole="button"
        accessibilityLabel={`Guide: ${guide.title}, ${count} Spots, von ${guide.creator?.username ?? 'Locara-Team'}. Öffnen`}>
        <GuideBanner guide={guide} cover={cover} count={count} />
      </GlowPress>
    </View>
  );
}

const st = StyleSheet.create({
  wrap: { paddingHorizontal: grid.edge, paddingVertical: space.sm },
  banner: { borderRadius: radius.card, overflow: 'hidden', borderWidth: 2, padding: space.lg, justifyContent: 'space-between' },
  topRow: { flexDirection: 'row', alignItems: 'flex-end', gap: space.xs },
  label: { letterSpacing: 2, opacity: 0.9, paddingBottom: space.sm },
  num: { includeFontPadding: false },
  top: { letterSpacing: 2, paddingBottom: space.sm },
  bottom: { gap: space.sm },
  by: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
});
