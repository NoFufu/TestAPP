import { useCallback, useEffect, useState } from 'react';
import { AI_SPOT_IDS, PHOTO_SPOT_IDS } from '../data/images';
import type { Spot, SpotImage } from '../data/spots';
import { photoUrl, supabase } from './supabase';

export type Creator = { id: string; username: string | null; avatar_url: string | null; instagram: string | null; bio: string };
export type GuideSpot = { spotId: number; position: number; tip: string; photo: SpotImage | null };
/** creator = null: Guide vom Locara-Team. */
export type Guide = { id: number; key: string; title: string; city: string; intro: string; creator: Creator | null; spots: GuideSpot[] };

const HANDLE = /^[A-Za-z0-9._]{1,30}$/;
/** Instagram-Link aus dem Namen bauen (nie eine gespeicherte URL öffnen). */
export const instagramUrl = (handle: string | null | undefined) => (handle && HANDLE.test(handle) ? `https://www.instagram.com/${handle}/` : null);

export async function loadGuides(): Promise<Guide[]> {
  const { data, error } = await supabase.from('guides')
    .select('id, key, title, city, intro, creator_id, guide_spots (spot_id, position, tip, photo_id)')
    .eq('status', 'live').order('created_at', { ascending: false });
  if (error) throw error;
  const rows = data ?? [];
  const creatorIds = [...new Set(rows.map((g) => g.creator_id).filter((x): x is string => !!x))];
  const photoIds = [...new Set(rows.flatMap((g) => (g.guide_spots ?? []).map((s: { photo_id: number | null }) => s.photo_id)).filter((x): x is number => x != null))];

  const [cr, pr, ph] = await Promise.all([
    creatorIds.length ? supabase.from('creators').select('user_id, instagram, bio').in('user_id', creatorIds) : { data: [] },
    creatorIds.length ? supabase.from('profiles').select('id, username, avatar_url').in('id', creatorIds) : { data: [] },
    photoIds.length ? supabase.from('spot_photos').select('id, storage_path').in('id', photoIds) : { data: [] },
  ]);
  const creators = new Map<string, Creator>();
  for (const c of (cr.data ?? []) as { user_id: string; instagram: string | null; bio: string }[]) {
    const p = ((pr.data ?? []) as { id: string; username: string | null; avatar_url: string | null }[]).find((x) => x.id === c.user_id);
    creators.set(c.user_id, { id: c.user_id, username: p?.username ?? null, avatar_url: p?.avatar_url ?? null, instagram: c.instagram, bio: c.bio });
  }
  const paths = new Map(((ph.data ?? []) as { id: number; storage_path: string | null }[]).map((p) => [p.id, p.storage_path]));

  return rows.map((g) => ({
    id: g.id, key: g.key, title: g.title, city: g.city, intro: g.intro,
    creator: g.creator_id ? creators.get(g.creator_id) ?? null : null,
    spots: ((g.guide_spots ?? []) as { spot_id: number; position: number; tip: string; photo_id: number | null }[])
      .sort((a, b) => a.position - b.position)
      .map((s) => {
        const path = s.photo_id != null ? paths.get(s.photo_id) : null;
        return { spotId: s.spot_id, position: s.position, tip: s.tip, photo: path ? { uri: photoUrl(path) } : null };
      }),
  }));
}

let cache: Guide[] | null = null;
/** Guides laden (einmal zwischengespeichert, `reload` holt neu). Fehler → leere Liste, der Feed bleibt ganz normal. */
export function useGuides() {
  const [guides, setGuides] = useState<Guide[]>(cache ?? []);
  const reload = useCallback(() => { loadGuides().then((g) => { cache = g; setGuides(g); }, () => {}); }, []);
  useEffect(reload, [reload]);
  return { guides, reload };
}

/** Spots eines Guides aus den geladenen Spots; was nicht (mehr) da ist, entfällt. Foto des Creators vor Titelbild. */
export function resolveGuide<T extends Spot>(g: Guide, spots: T[]) {
  return g.spots.flatMap((gs) => {
    const s = spots.find((x) => x.id === gs.spotId);
    return s ? [{ spot: s, tip: gs.tip, photo: gs.photo ?? s.images[0] }] : [];
  });
}

/** Titelbild des Guides: ein Spot mit echtem oder KI-Foto zuerst (sieht besser aus als ein Platzhalter), sonst der erste. */
export function guideCover(items: { spot: { id: number }; photo: SpotImage }[]): SpotImage {
  return (items.find((x) => PHOTO_SPOT_IDS.has(x.spot.id) || AI_SPOT_IDS.has(x.spot.id)) ?? items[0]).photo;
}
