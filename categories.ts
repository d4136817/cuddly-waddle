// DB-backed categories store with realtime sync.
// Same public types/exports as before, but source of truth is Lovable Cloud.
import { useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Item {
  id?: string;
  ar: string;
  en: string;
  emoji?: string | null;
  imageUrl?: string | null;
  audioUrl?: string | null;
  hint?: string | null;
  sound?: string | null;
}

export type LevelTag = 1 | 2 | 3;

export interface Category {
  id?: string;
  slug: string;
  titleAr: string;
  titleEn: string;
  emoji: string;
  gradient: string;
  bg?: string;
  imageUrl?: string | null;
  audioUrl?: string | null;
  description: string;
  level: LevelTag;
  hidden?: boolean;
  items: Item[];
}

// ============================================================
// In-memory cache + subscribers (so non-hook code can stay sync)
// ============================================================
let cache: Category[] = [];
let loaded = false;
let loadingPromise: Promise<void> | null = null;
const subs = new Set<() => void>();
function notify() { subs.forEach((fn) => fn()); }

function rowsToCategories(catRows: any[], itemRows: any[]): Category[] {
  const itemsByCat = new Map<string, Item[]>();
  for (const r of itemRows) {
    const list = itemsByCat.get(r.category_id) ?? [];
    list.push({
      id: r.id,
      ar: r.ar,
      en: r.en,
      emoji: r.emoji,
      imageUrl: r.image_url,
      audioUrl: r.audio_url,
      hint: r.hint,
      sound: r.sound_text,
    });
    itemsByCat.set(r.category_id, list);
  }
  return catRows
    .sort((a, b) => a.sort_order - b.sort_order)
    .map((c) => ({
      id: c.id,
      slug: c.slug,
      titleAr: c.title_ar,
      titleEn: c.title_en ?? "",
      emoji: c.emoji ?? "✨",
      gradient: c.gradient ?? "bg-gradient-hero",
      bg: c.bg ?? undefined,
      imageUrl: c.image_url ?? null,
      audioUrl: c.audio_url ?? null,
      description: c.description ?? "",
      level: (c.level ?? 1) as LevelTag,
      hidden: !c.visible,
      items: itemsByCat.get(c.id) ?? [],
    }));
}

export async function loadCategories(force = false): Promise<Category[]> {
  if (loaded && !force) return cache;
  if (loadingPromise && !force) { await loadingPromise; return cache; }
  loadingPromise = (async () => {
    const [{ data: cats, error: ce }, { data: items, error: ie }] = await Promise.all([
      supabase.from("categories").select("*"),
      supabase.from("items").select("*").order("sort_order"),
    ]);
    if (ce) console.error("categories load:", ce);
    if (ie) console.error("items load:", ie);
    cache = rowsToCategories(cats ?? [], items ?? []);
    loaded = true;
    notify();
  })();
  await loadingPromise;
  loadingPromise = null;
  return cache;
}

// Realtime: refresh on any change to categories/items
let realtimeStarted = false;
function startRealtime() {
  if (realtimeStarted || typeof window === "undefined") return;
  realtimeStarted = true;
  const channel = supabase
    .channel("content-sync")
    .on("postgres_changes", { event: "*", schema: "public", table: "categories" }, () => loadCategories(true))
    .on("postgres_changes", { event: "*", schema: "public", table: "items" }, () => loadCategories(true))
    .subscribe();
  // not unsubscribed — single-page app
  void channel;
}

// ============================================================
// React hooks
// ============================================================
function subscribe(cb: () => void) { subs.add(cb); return () => { subs.delete(cb); }; }
function getSnapshot() { return cache; }
function getServerSnapshot() { return cache; }

export function useCategories(): { categories: Category[]; loading: boolean } {
  const list = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    if (!loaded) loadCategories();
    startRealtime();
  }, []);
  return { categories: list, loading: !loaded };
}

export function useCategory(slug: string): Category | undefined {
  const { categories } = useCategories();
  return categories.find((c) => c.slug === slug);
}

// ============================================================
// Sync helpers (return current cache snapshot)
// ============================================================
export function getAllCategories(): Category[] { return cache.filter((c) => !c.hidden); }
export function getAllCategoriesIncludingHidden(): Category[] { return cache; }
export const getCategory = (slug: string) => cache.find((c) => c.slug === slug);
export const categoriesByLevel = (level: LevelTag) => getAllCategories().filter((c) => c.level === level);
export const categories = cache; // legacy

// ============================================================
// Admin mutations (require admin RLS — fail silently for non-admins)
// ============================================================
function snake(c: Partial<Category>) {
  const out: any = {};
  if (c.slug !== undefined) out.slug = c.slug;
  if (c.titleAr !== undefined) out.title_ar = c.titleAr;
  if (c.titleEn !== undefined) out.title_en = c.titleEn;
  if (c.emoji !== undefined) out.emoji = c.emoji;
  if (c.gradient !== undefined) out.gradient = c.gradient;
  if (c.bg !== undefined) out.bg = c.bg;
  if (c.imageUrl !== undefined) out.image_url = c.imageUrl;
  if (c.audioUrl !== undefined) out.audio_url = c.audioUrl;
  if (c.description !== undefined) out.description = c.description;
  if (c.level !== undefined) out.level = c.level;
  if (c.hidden !== undefined) out.visible = !c.hidden;
  return out;
}

export async function updateCategory(slug: string, patch: Partial<Category>) {
  const cat = cache.find((c) => c.slug === slug);
  if (!cat?.id) return;
  const { error } = await (supabase.from("categories") as any).update(snake(patch)).eq("id", cat.id);
  if (error) throw error;
  if (patch.items) await replaceItems(cat.id, patch.items);
  await loadCategories(true);
}

export async function replaceItems(categoryId: string, items: Item[]) {
  const { error: delErr } = await supabase.from("items").delete().eq("category_id", categoryId);
  if (delErr) throw delErr;
  if (!items.length) return;
  const rows = items.map((it, i) => ({
    category_id: categoryId,
    ar: it.ar, en: it.en,
    emoji: it.emoji ?? null,
    image_url: it.imageUrl ?? null,
    audio_url: it.audioUrl ?? null,
    hint: it.hint ?? null,
    sound_text: it.sound ?? null,
    sort_order: i * 10,
  }));
  const { error } = await (supabase.from("items") as any).insert(rows);
  if (error) throw error;
}

export async function deleteCategory(slug: string) {
  const cat = cache.find((c) => c.slug === slug);
  if (!cat?.id) return;
  const { error } = await supabase.from("categories").delete().eq("id", cat.id);
  if (error) throw error;
  await loadCategories(true);
}

export async function addCategory(c: Omit<Category, "id">) {
  const { error } = await supabase.from("categories").insert({
    ...snake(c), slug: c.slug, title_ar: c.titleAr,
  });
  if (error) throw error;
  await loadCategories(true);
}

export async function addItem(categoryId: string, it: Item) {
  const { error } = await supabase.from("items").insert({
    category_id: categoryId,
    ar: it.ar, en: it.en, emoji: it.emoji ?? null,
    image_url: it.imageUrl ?? null, hint: it.hint ?? null, sound_text: it.sound ?? null,
  });
  if (error) throw error;
  await loadCategories(true);
}

export async function deleteItem(itemId: string) {
  const { error } = await supabase.from("items").delete().eq("id", itemId);
  if (error) throw error;
  await loadCategories(true);
}
