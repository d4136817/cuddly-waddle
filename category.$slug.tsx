import { createFileRoute, Link, useParams } from "@tanstack/react-router";
import { getCategory, useCategory } from "@/lib/categories";
import { useEffect, useMemo, useState } from "react";
import { speak } from "@/lib/speech";
import { useProfile } from "@/lib/profile";
import { MicButton } from "@/components/MicButton";
import { Confetti } from "@/components/Confetti";
import { ChevronRight, ChevronLeft, Volume2, RotateCcw } from "lucide-react";
import { WikiImage } from "@/components/WikiImage";
import { getItemImageTerm, useWikiImage } from "@/lib/wiki-image";

export const Route = createFileRoute("/category/$slug")({
  component: CategoryPage,
  head: ({ params }) => {
    const cat = getCategory(params.slug);
    return {
      meta: [
        { title: `${cat?.titleAr ?? "قسم"} — تَكَلَّم` },
        { name: "description", content: cat?.description ?? "تعلم تفاعلي للأطفال" },
      ],
    };
  },
});

function CategoryPage() {
  const { slug } = useParams({ from: "/category/$slug" });
  const cat = useCategory(slug);
  const { addPoints, recordCompletion, awardBadge } = useProfile();

  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [idx, setIdx] = useState(0);
  const [confetti, setConfetti] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string; score: number } | null>(null);
  const [doneCount, setDoneCount] = useState(0);

  const item = cat?.items[idx];

  useEffect(() => {
    setFeedback(null);
  }, [idx, lang]);

  const target = useMemo(() => (lang === "ar" ? item?.ar : item?.en) ?? "", [item, lang]);

  if (!cat) {
    return <div className="max-w-2xl mx-auto p-10 text-center text-muted-foreground">جاري التحميل…</div>;
  }
  if (!item) {
    return (
      <div className="max-w-2xl mx-auto p-10 text-center">
        <p>القسم فارغ</p>
        <Link to="/" className="text-primary underline">العودة</Link>
      </div>
    );
  }

  const handleResult = (ok: boolean, score: number, transcript: string) => {
    if (ok) {
      addPoints(10);
      recordCompletion(slug);
      setDoneCount((d) => d + 1);
      setConfetti((c) => c + 1);
      setFeedback({ ok: true, text: `أحسنت! قلتها بشكل ممتاز 🎉`, score });
      speak(lang === "ar" ? "أحسنت" : "Great job", { lang: lang === "ar" ? "ar-SA" : "en-US" });
      if (doneCount + 1 >= cat.items.length) awardBadge(`أتممت ${cat.titleAr}`);
    } else {
      setFeedback({ ok: false, text: `حاول مرة أخرى. سمعتك تقول: "${transcript}"`, score });
    }
  };

  const next = () => setIdx((i) => (i + 1) % cat.items.length);
  const prev = () => setIdx((i) => (i - 1 + cat.items.length) % cat.items.length);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <Confetti trigger={confetti} />

      <div className="flex items-center justify-between mb-4">
        <Link to="/" className="text-sm text-muted-foreground hover:text-primary">← الأقسام</Link>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setLang("ar")}
            className={`px-4 h-9 rounded-full font-bold text-sm ${lang === "ar" ? "bg-primary text-primary-foreground shadow-soft" : "bg-muted"}`}
          >
            العربية
          </button>
          <button
            onClick={() => setLang("en")}
            className={`px-4 h-9 rounded-full font-bold text-sm ${lang === "en" ? "bg-primary text-primary-foreground shadow-soft" : "bg-muted"}`}
          >
            English
          </button>
        </div>
      </div>

      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-2 px-3 h-8 rounded-full bg-card border border-border text-sm">
          <span>{cat.emoji}</span>
          <span className="font-bold">{cat.titleAr}</span>
          <span className="text-muted-foreground">— {idx + 1}/{cat.items.length}</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-6">
        {/* FLASHCARD — bularabyapps style */}
        <div
          className="relative overflow-hidden rounded-[2rem] bg-white shadow-pop min-h-[24rem] sm:min-h-[32rem] border-[6px] sm:border-[10px]"
          style={{ borderColor: cat.bg ?? "hsl(var(--primary))" }}
        >
          {/* Top scalloped header with category title */}
          <div
            className="absolute top-0 left-0 right-0 px-6 pt-3 pb-8 text-center"
            style={{
              background: cat.bg ?? "hsl(var(--primary))",
              clipPath: "polygon(0 0, 100% 0, 100% 60%, 92% 75%, 84% 65%, 76% 78%, 68% 65%, 60% 78%, 52% 65%, 44% 78%, 36% 65%, 28% 78%, 20% 65%, 12% 78%, 4% 65%, 0 78%)",
            }}
          >
            <div className="text-2xl sm:text-3xl font-extrabold text-white drop-shadow-md inline-flex items-center gap-2">
              <span>{cat.emoji}</span>
              <span>{cat.titleAr}</span>
            </div>
          </div>

          {/* Nav arrows */}
          <button onClick={prev} className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white shadow-pop border-2 border-border grid place-items-center hover:scale-110 transition" aria-label="السابق">
            <ChevronRight className="w-5 h-5 text-foreground" />
          </button>
          <button onClick={next} className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-11 h-11 rounded-full bg-white shadow-pop border-2 border-border grid place-items-center hover:scale-110 transition" aria-label="التالي">
            <ChevronLeft className="w-5 h-5 text-foreground" />
          </button>

          {/* Body */}
          <div key={idx} className="relative h-full pt-24 sm:pt-28 pb-6 px-6 flex flex-col items-center justify-between animate-pop-in">
            {/* BIG hero image — main focus */}
            <div className="w-full flex-1 flex items-center justify-center my-2">
              <HeroItemImage en={item.en} emoji={item.emoji ?? undefined} imageUrl={item.imageUrl} />
            </div>

            {/* Sentence / word — shown ONCE */}
            <div className="w-full text-center mt-2">
              <div className="text-3xl sm:text-5xl font-extrabold text-foreground drop-shadow-sm leading-tight">
                {target}
              </div>
              <div className="mt-1 text-base sm:text-lg text-muted-foreground">
                {lang === "ar" ? item.en : item.ar}
              </div>
            </div>

            {/* Action buttons */}
            <div className="w-full flex flex-wrap items-center justify-center gap-2 mt-4">
              <button
                onClick={() => speak(target, { lang: lang === "ar" ? "ar-SA" : "en-US", audioUrl: lang === "ar" ? item.audioUrl : null })}
                className="px-5 h-11 rounded-full text-white font-extrabold shadow-pop flex items-center gap-2 hover:scale-105 transition"
                style={{ background: cat.bg ?? "hsl(var(--primary))" }}
              >
                <Volume2 className="w-5 h-5" /> استمع
              </button>
              <button
                onClick={() => speak(target, { lang: lang === "ar" ? "ar-SA" : "en-US", rate: 0.55, pitch: 1.05, audioUrl: lang === "ar" ? item.audioUrl : null })}
                className="px-4 h-11 rounded-full bg-muted text-foreground font-bold border border-border"
              >
                ببطء 🐢
              </button>
              {item.sound && (
                <button
                  onClick={() => speak(item.sound!, { lang: "ar-SA", rate: 0.9 })}
                  className="px-4 h-11 rounded-full bg-muted text-foreground font-bold border border-border"
                >
                  🔊 الصوت
                </button>
              )}
            </div>
            {item.hint && (
              <div className="w-full mt-2 text-sm bg-muted rounded-xl px-3 py-2 text-center text-muted-foreground">

                💡 {item.hint}
              </div>
            )}
          </div>
        </div>

        {/* MIC PANEL */}
        <div className="rounded-[2rem] bg-card border border-border shadow-soft p-6 flex flex-col">
          <h3 className="text-2xl font-extrabold text-center">دورك الآن!</h3>
          <p className="text-center text-muted-foreground mt-1 text-sm">
            اضغط على الميكروفون وقُل: <span className="font-bold text-foreground">{target}</span>
          </p>

          <div className="flex-1 grid place-items-center my-6">
            <MicButton target={target} lang={lang} onResult={handleResult} />
          </div>

          {feedback && (
            <div className={`rounded-2xl p-4 text-center animate-pop-in ${feedback.ok ? "bg-success/15 text-success-foreground" : "bg-destructive/15 text-destructive"}`}>
              <div className="font-bold">{feedback.text}</div>
              <div className="mt-2 h-2 rounded-full bg-background/40 overflow-hidden">
                <div className="h-full bg-current" style={{ width: `${Math.round(feedback.score * 100)}%` }} />
              </div>
              <div className="text-xs mt-1 opacity-80">دقة النطق: {Math.round(feedback.score * 100)}%</div>
            </div>
          )}

          <div className="mt-4 flex items-center justify-between text-sm">
            <button onClick={() => { setIdx(0); setDoneCount(0); }} className="flex items-center gap-1 text-muted-foreground hover:text-primary">
              <RotateCcw className="w-4 h-4" /> إعادة
            </button>
            <div className="text-muted-foreground">
              المنجز: <span className="font-bold text-foreground">{doneCount}</span> / {cat.items.length}
            </div>
          </div>
        </div>
      </div>

      {/* GRID OF ITEMS */}
      <div className="mt-10">
        <h3 className="text-xl font-extrabold mb-3">كل الكلمات</h3>
        <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-6 gap-3">
          {cat.items.map((it, i) => (
            <button
              key={it.ar}
              onClick={() => setIdx(i)}
              className={`aspect-square rounded-2xl overflow-hidden flex flex-col items-center justify-end gap-1 border-2 transition relative ${
                i === idx ? "border-primary scale-105" : "border-border bg-card hover:border-primary/50"
              }`}
            >
              {it.imageUrl ? (
                <img src={it.imageUrl} alt={it.ar} className="absolute inset-0 w-full h-full object-cover" />
              ) : (
                <WikiImage
                  term={getItemImageTerm(it.en)}
                  alt={it.ar}
                  className="absolute inset-0 bg-muted"
                  imgClassName="w-full h-full object-cover"
                  fallback={<div className="w-full h-full grid place-items-center text-4xl">{it.emoji}</div>}
                />
              )}
              <div className="relative z-10 w-full text-xs font-bold bg-black/60 text-white py-1 text-center backdrop-blur-sm">
                {lang === "ar" ? it.ar : it.en}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function HeroItemImage({ en, emoji, imageUrl }: { en: string; emoji?: string; imageUrl?: string | null }) {
  const wikiUrl = useWikiImage(imageUrl ? null : getItemImageTerm(en));
  const url = imageUrl || wikiUrl;
  if (url) {
    return (
      <img
        src={url}
        alt={en}
        className="h-48 sm:h-72 w-auto max-w-full rounded-3xl object-cover shadow-2xl animate-float-y"
      />
    );
  }
  return (
    <div className="text-[10rem] sm:text-[14rem] leading-none drop-shadow-2xl animate-float-y">
      {emoji}
    </div>
  );

}
