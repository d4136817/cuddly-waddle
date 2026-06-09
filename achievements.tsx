import { createFileRoute } from "@tanstack/react-router";
import { useProfile } from "@/lib/profile";
import { useCategories } from "@/lib/categories";

export const Route = createFileRoute("/achievements")({
  component: AchievementsPage,
  head: () => ({
    meta: [
      { title: "الإنجازات — تَكَلَّم" },
      { name: "description", content: "كل النقاط والنجوم والشارات التي حصل عليها طفلك." },
    ],
  }),
});

const allBadges = [
  { id: "مرحبا بك", icon: "👋", desc: "بدأت رحلتك" },
  { id: "إنجاز متميز", icon: "🏅", desc: "100 نقطة" },
  { id: "بطل التخاطب", icon: "🏅", desc: "300 نقطة" },
  { id: "أسطورة الكلام", icon: "👑", desc: "600 نقطة" },
  { id: "بطل الذاكرة", icon: "🧠", desc: "أكملت لعبة الذاكرة" },
];

function AchievementsPage() {
  const { profile, hydrated } = useProfile();
  const { categories, loading } = useCategories();

  if (!hydrated || !profile) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-8">
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
          <div className="text-xl font-extrabold">جاري تحميل الإنجازات…</div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <div className="text-6xl">{profile.avatar}</div>
        <h1 className="text-4xl font-extrabold mt-3">إنجازات {profile.name}</h1>
        <p className="text-muted-foreground">استمر! كل تدريب يقربك من جائزة جديدة 💜</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <Card label="النقاط" value={profile.points} icon="🏅" bg="bg-gradient-sun" />
        <Card label="النجوم" value={profile.stars} icon="🏆" bg="bg-gradient-candy" />
        <Card label="أيام متتالية" value={profile.streak} icon="🔥" bg="bg-gradient-grass" />
        <Card
          label="إجمالي الدروس"
          value={Object.values(profile.completed).reduce((a, b) => a + b, 0)}
          icon="📚"
          bg="bg-gradient-sky"
        />
      </div>

      <h2 className="text-2xl font-extrabold mb-4">الشارات</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 mb-10">
        {allBadges.map((b) => {
          const earned = profile.badges.includes(b.id);
          return (
            <div
              key={b.id}
              className={`rounded-3xl p-5 text-center border-2 transition ${earned ? "bg-gradient-sun border-accent shadow-pop" : "bg-muted border-border opacity-60"}`}
            >
              <div className={`text-5xl ${earned ? "" : "grayscale"}`}>{b.icon}</div>
              <div className="font-extrabold mt-2">{b.id}</div>
              <div className="text-xs text-muted-foreground">{b.desc}</div>
            </div>
          );
        })}
      </div>

      <h2 className="text-2xl font-extrabold mb-4">تقدمك في الأقسام</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {categories
          .filter((c) => !c.hidden)
          .map((c) => {
            const done = profile.completed[c.slug] || 0;
            const pct = Math.min(100, Math.round((done / c.items.length) * 100));
            return (
              <div
                key={c.slug}
                className="bg-card border border-border rounded-2xl p-4 flex items-center gap-3"
              >
                <div
                  className={`w-14 h-14 rounded-2xl ${c.gradient} grid place-items-center text-3xl shrink-0 text-primary-foreground`}
                >
                  {c.emoji}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between font-bold">
                    <span>{c.titleAr}</span>
                    <span className="text-muted-foreground text-sm">
                      {done}/{c.items.length}
                    </span>
                  </div>
                  <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full bg-gradient-hero" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {!loading && categories.filter((c) => !c.hidden).length === 0 && (
        <div className="mt-4 rounded-2xl border border-border bg-card p-4 text-center text-sm text-muted-foreground">
          لا توجد أقسام ظاهرة حالياً لعرض التقدم فيها.
        </div>
      )}
    </div>
  );
}

function Card({
  label,
  value,
  icon,
  bg,
}: {
  label: string;
  value: number;
  icon: string;
  bg: string;
}) {
  return (
    <div className={`rounded-3xl p-5 text-primary-foreground shadow-soft ${bg}`}>
      <div className="text-3xl">{icon}</div>
      <div className="text-4xl font-extrabold mt-1">{value}</div>
      <div className="text-sm opacity-90">{label}</div>
    </div>
  );
}
