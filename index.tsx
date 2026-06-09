import React, { useEffect } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useCategories, type Category } from "@/lib/categories";
import { useProfile } from "@/lib/profile";
import { useSiteSettings } from "@/lib/site-settings";
import { WikiImage } from "@/components/WikiImage";
import { getCategoryImageTerm } from "@/lib/wiki-image";
import { Brain, Trophy, Mic2, BookOpen, Volume2, GraduationCap, Megaphone, Flame, Target, Lightbulb, TrendingUp, Quote, Heart, Smile, Sun, Gift, Rocket, Compass, Leaf, Coffee, Feather, CalendarCheck, Check, CircleDot, Sparkles, X } from "lucide-react";
import { speak } from "@/lib/speech";
import { getStoredPhone, useSubscriptionStatus } from "@/lib/subscription";
import heroImg from "@/assets/hero-therapy.jpg";

export const Route = createFileRoute("/")({
  component: HomePage,
  head: () => ({
    meta: [
      { title: "الرئيسية — تَكَلَّم" },
      { name: "description", content: "برنامج تخاطب متخصص للأطفال — مستويات وأقسام تدريبية بالعربية والإنجليزية." },
    ],
  }),
});

function HomePage() {
  const { profile, hydrated } = useProfile();
  const { categories: allRaw, loading } = useCategories();
  const { settings } = useSiteSettings();
  const navigate = useNavigate();
  const phone = typeof window !== "undefined" ? getStoredPhone() : null;
  const sub = useSubscriptionStatus(phone);

  // Treat any approved request with a future expires_at as active (handles brief loader/realtime gaps).
  const latestActive = sub.latest && sub.latest.status === "approved" && sub.latest.expires_at && new Date(sub.latest.expires_at) > new Date()
    ? sub.latest
    : null;
  const activeSub = sub.active ?? latestActive;

  useEffect(() => {
    if (!hydrated) return;
    if (!profile) {
      navigate({ to: "/welcome" });
      return;
    }
    if (!sub.loading && !activeSub) {
      navigate({ to: "/subscribe" });
    }
  }, [hydrated, profile, sub.loading, activeSub, navigate]);

  if (!profile || sub.loading || !activeSub) return null;

  const all = allRaw.filter((c) => !c.hidden);
  const totalDone = Object.values(profile.completed).reduce((a, b) => a + b, 0);
  const levelCats = all.filter((c) => c.level === profile.level);

  const levelLabel =
    profile.level === 1
      ? "المستوى الأول — انتباه وتقليد وأصوات"
      : profile.level === 2
      ? "المستوى الثاني — كلمات بسيطة وفهم وطلب"
      : "المستوى الثالث — تكوين جمل وأسئلة";

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-4 py-5 sm:py-8">
      {settings.broadcast && (
        <div className="mb-4 rounded-2xl border border-primary/30 bg-primary/10 text-primary px-4 py-3 flex items-start gap-2 animate-pop-in">
          <Megaphone className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="text-sm font-bold">{settings.broadcast}</div>
        </div>
      )}
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl shadow-soft mb-8 border border-border">
        <img
          src={heroImg}
          alt="جلسة تخاطب متخصصة مع طفل"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-background via-background/85 to-background/40" />

        <div className="relative grid lg:grid-cols-2 gap-5 sm:gap-8 items-center p-4 sm:p-8 lg:p-12">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 px-3 h-8 rounded-full bg-card border border-border text-xs font-bold text-muted-foreground">
              <GraduationCap className="w-4 h-4 text-primary" />
              {settings.site_name}
            </div>
            <h1 className="mt-4 text-xl sm:text-3xl lg:text-5xl font-extrabold leading-tight break-words">
              مرحباً {profile.name} {profile.avatar}
              <br />
              <span className="text-primary">{settings.welcome_message}</span>
            </h1>
            <p className="mt-3 max-w-xl text-xs sm:text-sm lg:text-base text-muted-foreground">
              {levelLabel}. {settings.hero_description}
            </p>
            <div className="mt-4 sm:mt-5 flex flex-wrap gap-2 sm:gap-3">
              <Link
                to="/category/$slug"
                params={{ slug: levelCats[0]?.slug ?? all[0]?.slug ?? "babbling" }}
                className="px-3 sm:px-5 h-10 sm:h-12 rounded-xl bg-primary text-primary-foreground font-bold shadow-soft grid place-items-center hover:bg-primary/90 transition text-xs sm:text-base"
              >
                ابدأ التدريب
              </Link>
              <Link to="/practice" className="px-3 sm:px-5 h-10 sm:h-12 rounded-xl bg-card border border-border font-bold grid place-items-center hover:bg-muted transition text-xs sm:text-base">
                <Mic2 className="w-4 h-4 inline ml-2" /> تدريب الميكروفون
              </Link>
              <button
                onClick={() => speak(`أهلاً ${profile.name}، هيّا نبدأ`)}
                className="px-3 sm:px-5 h-10 sm:h-12 rounded-xl bg-card border border-border font-bold grid place-items-center hover:bg-muted transition text-xs sm:text-base"
              >
                <Volume2 className="w-4 h-4 inline ml-2" /> استمع
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:gap-3 min-w-0">
            <StatCard label="النقاط" value={profile.points} />
            <StatCard label="النجوم" value={profile.stars} />
            <StatCard label="أيام متتالية" value={profile.streak} />
            <StatCard label="دروس منجزة" value={totalDone} />
          </div>
        </div>
      </section>

      {/* QUICK LINKS */}
      <section className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4 mb-8">
        <FeatureLink to="/memory" title="لعبة الذاكرة" desc="جذب الانتباه وتقوية الذاكرة" icon={<Brain />} />
        <FeatureLink to="/practice" title="تدريب الميكروفون" desc="جلسات نطق فردية مركّزة" icon={<Mic2 />} />
        <FeatureLink to="/achievements" title="الإنجازات" desc="تابعي تقدّم طفلك" icon={<Trophy />} />
      </section>

      {/* DAILY GOAL + STREAK */}
      <section className="grid lg:grid-cols-3 gap-3 sm:gap-4 mb-8">
        <div className="lg:col-span-2 relative overflow-hidden rounded-2xl p-5 sm:p-6 border border-border bg-gradient-to-br from-primary/10 via-card to-secondary/10 shadow-soft">
          <div className="absolute -top-10 -end-10 w-40 h-40 rounded-full bg-primary/15 blur-3xl pointer-events-none" />
          <div className="relative flex items-start gap-3 mb-3">
            <div className="w-11 h-11 rounded-xl bg-primary text-primary-foreground grid place-items-center shadow-soft">
              <Target className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-bold text-primary">هدف اليوم</div>
              <div className="font-extrabold text-base sm:text-lg leading-tight">
                أكمل 3 تدريبات لتفتح إنجاز اليوم 🎯
              </div>
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-primary tabular-nums">
              {Math.min(totalDone, 3)}/3
            </div>
          </div>
          <div className="relative h-3 rounded-full bg-background border border-border overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-primary to-secondary transition-all duration-700"
              style={{ width: `${Math.min((totalDone / 3) * 100, 100)}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground font-bold">
            <span>تحدّي يومي يجدّد كل صباح</span>
            <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <TrendingUp className="w-3 h-3" /> +10 نقاط لكل تدريب
            </span>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl p-5 border border-amber-500/30 bg-gradient-to-br from-amber-500/15 to-orange-500/10 shadow-soft">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-orange-500 text-white grid place-items-center shadow-pop">
              <Flame className="w-6 h-6" />
            </div>
            <div className="flex-1">
              <div className="text-[11px] font-bold text-amber-700 dark:text-amber-400">سلسلة متواصلة</div>
              <div className="font-extrabold text-2xl tabular-nums">{profile.streak} يوم 🔥</div>
            </div>
          </div>
          <div className="mt-3 text-[11px] text-muted-foreground font-bold leading-relaxed">
            {profile.streak >= 7
              ? "أنت بطل! استمر في هذا الإنجاز الرائع"
              : "تدرّب اليوم لتحافظ على سلسلتك ولا تضيّعها"}
          </div>
        </div>
      </section>

      {/* WEEKLY PLAN — 7-day streak calendar */}
      <section className="mb-8">
        <WeeklyPlan streak={profile.streak} />
      </section>

      {/* TIP + QUOTE */}
      <section className="grid sm:grid-cols-2 gap-3 sm:gap-4 mb-10">

        <DailyTip />

        <div className="relative overflow-hidden rounded-2xl p-5 border border-border bg-gradient-to-br from-secondary/10 to-card shadow-soft">
          <Quote className="absolute top-3 end-3 w-8 h-8 text-secondary/30" />
          <div className="text-[11px] font-bold text-secondary mb-2 inline-flex items-center gap-1">
            <Feather className="w-3 h-3" /> اقتباس ملهم
          </div>
          <p className="text-sm font-bold leading-relaxed text-foreground/90">
            "كل كلمة جديدة يقولها طفلك هي انتصار يستحق الاحتفال — استمر، فأنت تصنع المستحيل."
          </p>
          <div className="mt-3 text-[11px] text-muted-foreground font-bold">— فريق تَكَلَّم</div>
        </div>
      </section>



      {/* CURRENT LEVEL */}
      <section className="mb-10">
        <div className="flex items-end justify-between mb-4 sm:mb-5">
          <div>
            <div className="text-xs font-bold text-primary mb-1">مخصص لمستواك</div>
            <h2 className="text-xl sm:text-3xl font-extrabold">{levelLabel}</h2>
          </div>
          <BookOpen className="w-5 sm:w-6 h-5 sm:h-6 text-muted-foreground" />
        </div>
        <CategoryGrid items={levelCats} />
      </section>

      {/* ALL CATEGORIES */}
      <section>
        <div className="flex items-end justify-between mb-4 sm:mb-5">
          <div>
            <h2 className="text-xl sm:text-3xl font-extrabold">كل الأقسام</h2>
            <p className="text-muted-foreground text-xs sm:text-sm">{all.length} قسم تعليمي</p>
          </div>
        </div>
        <CategoryGrid items={all} />
      </section>

      <footer className="mt-12 py-6 text-center text-xs text-muted-foreground border-t border-border">
        {settings.footer_text}
        {loading && all.length === 0 && <div className="mt-1 opacity-60">جاري تحميل المحتوى…</div>}
      </footer>
    </div>
  );
}

function WeeklyPlan({ streak }: { streak: number }) {
  const days = ["سبت", "أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"];
  const today = new Date().getDay();
  const todayIdx = (today + 1) % 7;
  return (
    <div className="relative overflow-hidden rounded-2xl p-5 sm:p-6 border border-border bg-card shadow-soft">
      <div className="absolute -top-10 -end-10 w-48 h-48 rounded-full bg-primary/5 blur-3xl pointer-events-none" />
      <div className="relative flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-primary/10 text-primary grid place-items-center shadow-soft">
            <CalendarCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="font-extrabold text-base sm:text-lg leading-tight">خطة الأسبوع</div>
            <div className="text-[11px] text-muted-foreground font-bold">سلسلة تدريبات يومية — استمر للحفاظ على الزخم</div>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-extrabold text-primary px-3 h-7 rounded-full bg-primary/10">
          <Flame className="w-3.5 h-3.5 text-amber-500" /> {streak} يوم
        </div>
      </div>
      <div className="relative grid grid-cols-7 gap-1 sm:gap-2">
        {days.map((d, i) => {
          const isToday = i === todayIdx;
          const isDone = i < todayIdx && i >= todayIdx - Math.min(streak, todayIdx);
          const isPast = i < todayIdx;
          return (
            <div key={d} className="flex flex-col items-center gap-2">
              <div className="text-[10px] sm:text-[11px] font-bold text-muted-foreground">{d}</div>
              <div
                className={`w-full aspect-square rounded-xl grid place-items-center transition-all duration-300 ${
                  isDone
                    ? "bg-emerald-500 text-white shadow-soft scale-100"
                    : isToday
                    ? "bg-primary text-primary-foreground shadow-pop scale-105 ring-2 ring-primary/20 ring-offset-2 ring-offset-card"
                    : isPast
                    ? "bg-muted/80 text-muted-foreground/40"
                    : "bg-background border border-dashed border-border/60 text-muted-foreground/30"
                }`}
              >
                {isDone ? (
                  <Check className="w-4 h-4 sm:w-5 sm:h-5" strokeWidth={3} />
                ) : isToday ? (
                  <CircleDot className="w-5 h-5 sm:w-6 sm:h-6" strokeWidth={2.5} />
                ) : (
                  <span className="text-sm sm:text-base font-extrabold">{i + 1}</span>
                )}
              </div>
              {isToday && (
                <div className="h-1 w-6 rounded-full bg-primary/40" />
              )}
              {isDone && !isToday && (
                <div className="h-1 w-6 rounded-full bg-emerald-500/40" />
              )}
              {!isDone && !isToday && (
                <div className="h-1 w-6 rounded-full bg-muted" />
              )}
            </div>
          );
        })}
      </div>
      <div className="relative mt-5 pt-4 border-t border-border/50 flex items-center justify-between">
        <div className="text-[11px] text-muted-foreground font-bold">
          {streak >= 7
            ? "أسبوع مثالي! استمر في هذا الإنجاز الرائع"
            : `أكمل ${7 - streak} أيام لإتمام أسبوع مثالي`}
        </div>
        <div className="flex items-center gap-1 text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400">
          <TrendingUp className="w-3 h-3" /> {Math.round((streak / 7) * 100)}%
        </div>
      </div>
    </div>
  );
}

function DailyTip() {
  const [dismissed, setDismissed] = React.useState(false);
  React.useEffect(() => {
    const key = "tip-dismissed-" + new Date().toDateString();
    if (localStorage.getItem(key)) setDismissed(true);
  }, []);
  if (dismissed) return null;

  const tips = [
    "خصّص 10 دقائق يوميًا فقط لجلسة هادئة مع طفلك بدون مشتتات — التكرار اليومي القصير أقوى من جلسات طويلة متفرقة.",
    "تحدث مع طفلك بصوتٍ مرتفع وواضح، وكرّر الكلمة ثلاث مرات على الأقل — التكرار يبني الذاكرة السمعية.",
    "اشرِطْ طفلك بالتعبيرات الوجهية المُبالغ فيها، فالأطفال يتعلمون من مشاهدة الوجه أكثر من الكلام.",
    "استخدم ألعاب المكعبات والألغاز البسيطة لتعزيز التركيز والانتباه قبل بدء جلسة النطق.",
    "احتفِلْ بأصغر إنجاز: كل كلمة جديدة يقولها طفلك تستحق تصفيقًا وتشجيعًا.",
    "قلّل من وقت الشاشات (تلفاز/جوال) — كل ساعة أمام الشاشة تقلل فرص التفاعل اللفظي بنسبة ملحوظة.",
    "اسأل طفلك أسئلة بسيطة تتطلب إجابة نعم/لا لتعزيز فهم اللغة قبل إنتاجها.",
    "غنِّ الأغاني والأناشيد مع طفلك؛ الإيقاع والتنغيم يسهّلان تعلم الأصوات والكلمات.",
    "اقرأ قصة مصورة يوميًا مع طفلك، واشرطْه بإسماء الأشياء في الصور.",
    "اجعل البيئة حول طفلك غنية بالكلام: صفِّ ما تفعله أثناء الطبخ أو اللعب بصوت مسموع.",
    "شجّع طفلك على التقليد: قدّم له حركات بسيطة باليد والفم واطلب منه تقليدك.",
    "استخدم إشارات اليد (إشارة) بجانب الكلمة؛ الإشارات تسرّع فهم المعنى وتقلل الإحباط.",
    "لا تصحح أخطاء النطق بشكل مباشر، بل كرّر الكلمة الصحيحة بشكل طبيعي وإيجابي.",
    "أطعِمْ طفلك أطعمة متنوعة القوام (طريّة، متماسكة، مقرمشة) لتقوية عضلات الفك واللسان.",
    "لعبة التخيّيْم (Peekaboo) ممتازة لتعلم الانتظار والتفاعل الاجتماعي مع الأطفال الصغار.",
    "خصّص ركنًا هادئًا في البيت للتخاطب، مع إضاءة مريحة ووسائل بصرية ملونة.",
    "اشرك طفلك في الأعمال المنزلية البسيطة (ترتيب، توزيع) مع تسمية كل شيء يمسكه.",
    "استخدم أصوات الحيوانات والأدوات المنزلية؛ الأصوات المؤثرات تجذب انتباه الطفل وتشجعه على التقليد.",
    "كن صبورًا: تطور الكلام يحتاج وقتًا، وكل طفل له وتيرته الخاصة.",
    "سجّل صوت طفلك وأعد تشغيله له؛ سماع صوته يعزز الوعي الذاتي ويحفزه على التحدث أكثر.",
    "استخدم كلمات بسيطة وقصيرة في البداية، وزد التعقيد تدريجيًا مع تحسن مستواه.",
    "شجّع تواصل العين: حدّق في عيني طفلك عند الحديث معه لتعزيز التواصل الاجتماعي.",
    "لا تملأ الصمت: اترك فجوات زمنية قصيرة بعد سؤالك ليعطي طفلك فرصة للرد.",
    "استخدم صورًا حقيقية أو رموز تواصل بصرية (PECS) لدعم فهم الكلمات للأطفال غير الناطقين.",
    "استمتع باللعب الحر يوميًا؛ اللعب هو لغة الطفل الطبيعية وأفضل طريقة للتعلم.",
    "ناقش مع الطفل يومه قبل النوم بكلمات بسيطة: ماذا فعلت؟ ماذا أكلت؟ مع من لعبت؟",
    "استخدم الألوان والأشكال في الأنشطة اليومية لتعزيز المفردات اللغوية والتركيز البصري.",
    "شجّع طفلك على طلب ما يريد بالإشارة أولًا، ثم بالكلمة، ثم بالجملة القصيرة تدريجيًا.",
    "اجعل التخاطب متعة وليس واجبًا: ابتسم، اضحك، واشعر طفلك بالأمان والحب أثناء الجلسة.",
    "ثابِرْ ولا تستسلم: كل جلسة قصيرة اليوم تُبنِي مستقبلًا كلاميًا مشرقًا لطفلك غدًا.",
    "اشرك الأشقاء والأقارب في التخاطب؛ كل شخص جديد يضيف للطفل نماذج كلامية متنوعة.",
  ];

  const today = new Date();
  const daySeed = today.getDate() + today.getMonth() * 31 + today.getFullYear() * 365;
  const idx = daySeed % tips.length;
  const Icon = icons[idx % icons.length];
  const colorClass = colors[idx % colors.length];

  return (
    <div className="relative overflow-hidden rounded-2xl p-5 border border-border bg-card shadow-soft animate-pop-in">
      <div className="absolute -top-8 -start-8 w-32 h-32 rounded-full bg-primary/5 blur-2xl pointer-events-none" />
      <button
        onClick={() => {
          const key = "tip-dismissed-" + new Date().toDateString();
          localStorage.setItem(key, "1");
          setDismissed(true);
        }}
        className="absolute top-3 left-3 w-7 h-7 rounded-full bg-muted/50 text-muted-foreground grid place-items-center hover:bg-muted hover:text-foreground transition"
        aria-label="إخفاء"
      >
        <X className="w-3.5 h-3.5" />
      </button>
      <div className="relative flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl grid place-items-center shadow-soft ${colorClass}`}>
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <div className="font-extrabold text-sm sm:text-base">نصيحة اليوم</div>
          <div className="text-[11px] text-muted-foreground font-bold">جديدة كل يوم</div>
        </div>
      </div>
      <p className="text-sm text-muted-foreground leading-relaxed font-medium">{tips[idx]}</p>
    </div>
  );
}

const icons = [Lightbulb, Heart, Smile, Sun, Gift, Rocket, Compass, Leaf, Coffee, Sparkles];
const colors = [
  "bg-amber-500/15 text-amber-600 dark:text-amber-400",
  "bg-rose-500/15 text-rose-600 dark:text-rose-400",
  "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
  "bg-orange-500/15 text-orange-600 dark:text-orange-400",
  "bg-pink-500/15 text-pink-600 dark:text-pink-400",
  "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
  "bg-sky-500/15 text-sky-600 dark:text-sky-400",
  "bg-green-500/15 text-green-600 dark:text-green-400",
  "bg-yellow-600/15 text-yellow-700 dark:text-yellow-400",
  "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-400",
];

function CategoryGrid({ items }: { items: Category[] }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {items.map((c) => (
        <Link
          key={c.slug}
          to="/category/$slug"
          params={{ slug: c.slug }}
          className="group relative overflow-hidden rounded-2xl p-0 border border-border shadow-soft hover:shadow-pop hover:-translate-y-0.5 transition-all bg-card"
        >
          <div
            className="h-24 sm:h-28 w-full relative overflow-hidden"
            style={{ background: c.bg ?? undefined }}
          >
            {!c.bg && <div className={`absolute inset-0 ${c.gradient}`} />}
            {c.imageUrl ? (
              <img src={c.imageUrl} alt={c.titleAr} className="absolute inset-0 w-full h-full object-cover opacity-90" />
            ) : (
              <WikiImage
                term={getCategoryImageTerm(c.slug, c.titleEn)}
                alt={c.titleAr}
                className="absolute inset-0"
                imgClassName="w-full h-full object-cover opacity-90"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
            <div className="absolute bottom-2 right-3 text-4xl sm:text-5xl drop-shadow-lg">{c.emoji}</div>
          </div>
          <div className="p-3 sm:p-4">
            <div className="font-extrabold text-base sm:text-lg leading-tight">{c.titleAr}</div>
            <div className="text-[11px] sm:text-xs text-muted-foreground">{c.titleEn}</div>
            <div className="text-[11px] sm:text-xs text-muted-foreground/80 mt-1.5 line-clamp-2">{c.description}</div>
            <div className="mt-2 sm:mt-3 flex items-center gap-2">
              <span className="inline-flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary/10 text-primary">
                مستوى {c.level}
              </span>
              <span className="text-[10px] text-muted-foreground">{c.items.length} كلمة</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-card/95 backdrop-blur border border-border rounded-xl p-3 sm:p-4 shadow-soft">
      <div className="text-2xl sm:text-3xl font-extrabold text-primary">{value}</div>
      <div className="text-[11px] sm:text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

function FeatureLink({ to, title, desc, icon }: { to: string; title: string; desc: string; icon: React.ReactNode }) {
  return (
    <Link to={to} className="relative overflow-hidden rounded-2xl p-4 sm:p-5 bg-card border border-border shadow-soft hover:shadow-pop hover:-translate-y-0.5 transition-all">
      <div className="w-10 sm:w-12 h-10 sm:h-12 grid place-items-center rounded-xl bg-primary/10 text-primary mb-2 sm:mb-3">{icon}</div>
      <div className="font-extrabold text-sm sm:text-lg">{title}</div>
      <div className="text-xs sm:text-sm text-muted-foreground line-clamp-2">{desc}</div>
    </Link>
  );
}
