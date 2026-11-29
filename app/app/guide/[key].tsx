import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { router, useLocalSearchParams } from 'expo-router';
import { useMemo } from 'react';
import { Linking, ScrollView, StyleSheet, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GuideBanner } from '../../src/components/GuideCard';
import { ListSpots } from '../../src/components/ListView';
import { catInfo, fmtDist } from '../../src/data/spots';
import { guideCover, instagramUrl, resolveGuide, useGuides } from '../../src/lib/guides';
import { useStore } from '../../src/store';
import { Avatar, Button, GlowPress, IconButton, LocaraMark, T, hit, radius, space, useColors } from '../../src/ui';

/** Guide: Einleitung, Autor, die Spots der Reihe nach mit Foto und Tipp, am Ende die Karte. */
export default function GuideScreen() {
  const c = useColors();
  const { width } = useWindowDimensions();
  const { key } = useLocalSearchParams<{ key: string }>();
  const { guides } = useGuides();
  const { spots, saved, toggleSave } = useStore();
  const guide = guides.find((g) => g.key === key);
  const items = useMemo(() => (guide ? resolveGuide(guide, spots) : []), [guide, spots]);
  const ig = instagramUrl(guide?.creator?.instagram);
  const imgW = width - space.lg * 2;

  return (
    <SafeAreaView edges={['top', 'bottom']} style={{ flex: 1, backgroundColor: c.paper }}>
      <View style={st.top}>
        <IconButton icon="chevron-down" label="Schließen" onPress={() => router.back()} />
        <T variant="name" color="asphalt" accessibilityRole="header" numberOfLines={1} style={{ flex: 1 }}>{guide?.title ?? 'Guide'}</T>
      </View>
      {!guide || !items.length ? (
        <T color="asphalt" style={st.pad}>{guide ? 'Die Spots dieses Guides sind gerade nicht verfügbar.' : 'Guide wird geladen …'}</T>
      ) : (
        <ScrollView contentContainerStyle={{ gap: space.lg, paddingBottom: space.xxl }}>
          <View style={st.pad}><GuideBanner guide={guide} cover={guideCover(items)} count={items.length} compact /></View>

          <View style={[st.pad, st.author]}>
            {guide.creator ? <Avatar size={hit} ring="accent" source={guide.creator.avatar_url ? { uri: guide.creator.avatar_url } : undefined}
              initials={guide.creator.username?.slice(0, 1).toUpperCase()} /> : <LocaraMark size={hit} />}
            <View style={{ flex: 1 }}>
              <T variant="name">{guide.creator?.username ? `@${guide.creator.username}` : 'Locara-Team'}</T>
              <T variant="small" color="asphalt" numberOfLines={2}>{guide.creator?.bio || (guide.creator ? 'Creator' : 'Ausgewählt vom Locara-Team')}</T>
            </View>
            {ig ? <Button label="Instagram" icon="logo-instagram" variant="secondary" onPress={() => Linking.openURL(ig)} /> : null}
          </View>

          {guide.intro ? (
            <View style={[st.pad, { gap: space.xs }]}>
              <T variant="label" color="asphalt">Inspiration</T>
              <T>{guide.intro}</T>
            </View>
          ) : null}

          {items.map(({ spot, tip, photo }, i) => (
            <View key={spot.id} style={[st.pad, { gap: space.sm }]}>
              <GlowPress rounded={radius.card} onPress={() => router.push(`/spot/${spot.id}`)} accessibilityRole="button"
                accessibilityLabel={`Platz ${i + 1}: ${spot.name}. Öffnen`}>
                <Image source={photo} contentFit="cover" transition={150}
                  style={{ width: imgW, height: imgW * 1.1, borderRadius: radius.card, backgroundColor: c.fill }} />
                <View style={[st.rank, { backgroundColor: c.accent }]}><T variant="stat" color="onAccent">{i + 1}</T></View>
              </GlowPress>
              <View style={st.row}>
                <View style={{ flex: 1 }}>
                  <T variant="sign" numberOfLines={1}>{spot.name}</T>
                  <T variant="small" color="asphalt" numberOfLines={1}>{spot.area || spot.city} · {catInfo(spot.cats[0]).label} · {fmtDist(spot.dist)}</T>
                </View>
                <IconButton icon={saved.has(spot.id) ? 'bookmark' : 'bookmark-outline'} color={saved.has(spot.id) ? c.cherry : c.ink}
                  label={saved.has(spot.id) ? `${spot.name} aus Merkliste entfernen` : `${spot.name} merken`} onPress={() => toggleSave(spot.id)} />
              </View>
              {tip ? (
                <View style={[st.tip, { backgroundColor: c.surface }]}>
                  <Ionicons name="bulb-outline" size={18} color={c.accent} />
                  <T variant="small" style={{ flex: 1 }}>{tip}</T>
                </View>
              ) : null}
            </View>
          ))}

          <ListSpots spots={items.map((x) => x.spot)} mapOnly />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingHorizontal: space.sm },
  pad: { paddingHorizontal: space.lg },
  author: { flexDirection: 'row', alignItems: 'center', gap: space.md },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  rank: { position: 'absolute', top: space.md, left: space.md, minWidth: space.xxl, height: space.xxl, borderRadius: space.xxl / 2, alignItems: 'center', justifyContent: 'center', paddingHorizontal: space.sm },
  tip: { flexDirection: 'row', gap: space.sm, padding: space.md, borderRadius: radius.thumb, alignItems: 'flex-start' },
});
