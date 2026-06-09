import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type TherapyType =
  | "general"
  | "articulation"
  | "stuttering"
  | "language-delay"
  | "autism"
  | "vocabulary"
  | "comprehension"
  | "social"
  | "voice"
  | "reading"
  | "writing"
  | "memory"
  | "attention"
  | "hearing"
  | "down-syndrome"
  | "adhd"
  | "math"
  | "feeding";

export type Level = 1 | 2 | 3;

export interface ChildProfile {
  name: string;
  age?: number;
  therapy: TherapyType;
  level: Level;
  assessment?: {
    speaks: boolean;
    points: boolean;
    looks: boolean;
    respondsToName?: boolean;
    imitatesSounds?: boolean;
    followsInstructions?: boolean;
    playsWithOthers?: boolean;
    usesShortSentences?: boolean;
    understandsQuestions?: boolean;
    showsEmotions?: boolean;
    recognizesObjects?: boolean;
  };
  history?: Record<string, string>;
  avatar: string; // emoji
  points: number;
  stars: number;
  streak: number;
  lastActive: string;
  badges: string[];
  completed: Record<string, number>; // slug -> count
  createdAt: string;
}

const KEY = "talky.profile.v1";

function readProfile(): ChildProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ChildProfile) : null;
  } catch {
    return null;
  }
}

interface Ctx {
  profile: ChildProfile | null;
  hydrated: boolean;
  saveProfile: (p: ChildProfile) => void;
  addPoints: (n: number, reason?: string) => void;
  recordCompletion: (slug: string) => void;
  awardBadge: (b: string) => void;
  reset: () => void;
}

const ProfileCtx = createContext<Ctx | null>(null);

export function ProfileProvider({ children }: { children: ReactNode }) {
  // Always start null on both server and client to avoid hydration mismatch.
  const [profile, setProfile] = useState<ChildProfile | null>(null);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const p = readProfile();
    if (p) setProfile(p);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated && profile) localStorage.setItem(KEY, JSON.stringify(profile));
  }, [profile, hydrated]);

  const saveProfile = (p: ChildProfile) => setProfile(p);

  const addPoints = (n: number) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const points = prev.points + n;
      const stars = Math.floor(points / 50);
      const badges = new Set(prev.badges);
      if (points >= 100) badges.add("نجم متألق");
      if (points >= 300) badges.add("بطل التخاطب");
      if (points >= 600) badges.add("أسطورة الكلام");
      return { ...prev, points, stars, badges: Array.from(badges) };
    });
  };

  const recordCompletion = (slug: string) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const completed = { ...prev.completed, [slug]: (prev.completed[slug] || 0) + 1 };
      return { ...prev, completed, lastActive: new Date().toISOString() };
    });
  };

  const awardBadge = (b: string) =>
    setProfile((prev) => {
      if (!prev) return prev;
      if (prev.badges.includes(b)) return prev;
      return { ...prev, badges: [...prev.badges, b] };
    });

  const reset = () => {
    localStorage.removeItem(KEY);
    setProfile(null);
  };

  return (
    <ProfileCtx.Provider value={{ profile, hydrated, saveProfile, addPoints, recordCompletion, awardBadge, reset }}>
      {children}
    </ProfileCtx.Provider>
  );
}

export function useProfile() {
  const ctx = useContext(ProfileCtx);
  if (!ctx) throw new Error("useProfile must be used inside ProfileProvider");
  return ctx;
}
