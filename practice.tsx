import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useCategories, type Item } from "@/lib/categories";
import { MicButton } from "@/components/MicButton";
import { Confetti } from "@/components/Confetti";
import { useProfile } from "@/lib/profile";
import { speak } from "@/lib/speech";
import { Volume2, RefreshCw } from "lucide-react";

export const Route = createFileRoute("/practice")({
  component: PracticePage,
  head: () => ({
    meta: [
      { title: "تدريب النطق — تَكَلَّم" },
      { name: "description", content: "جلسات تدريب نطق عشوائية ومتنوعة لتحسين مهارات التخاطب." },
    ],
  }),
});

function PracticePage() {
  const { addPoints } = useProfile();
  const { categories, loading } = useCategories();
  const all = useMemo(
    () => categories.filter((c) => !c.hidden).flatMap((c) => c.items),
    [categories],
  );
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [item, setItem] = useState<Item | null>(null);
  const [score, setScore] = useState({ ok: 0, total: 0 });
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [confetti, setConfetti] = useState(0);

  useEffect(() => {
    if (!all.length) {
      setItem(null);
      return;
    }

    setItem((current) => current ?? all[Math.floor(Math.random() * all.length)]);
  }, [all]);

  const target = lang === "ar" ? (item?.ar ?? "") : (item?.en ?? "");

  const next = () => {
    if (!all.length) return;
    setItem(all[Math.floor(Math.random() * all.length)]);
    setFeedback(null);
  };

  const onResult = (ok: boolean, _s: number, t: string) => {
    setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), total: s.total + 1 }));
    if (ok) {
      addPoints(15);
      setConfetti((c) => c + 1);
      setFeedback({ ok: true, text: "ممتاز! 👏" });
      setTimeout(next, 1200);
    } else {
      setFeedback({ ok: false, text: `سمعتك: "${t}". حاول مجددًا.` });
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Confetti trigger={confetti} />
      <div className="text-center mb-6">
        <h1 className="text-4xl font-extrabold">🎤 تدريب الميكروفون</h1>
        <p className="text-muted-foreground mt-1">جلسة تدريب نطق متطورة بكلمات عشوائية</p>
      </div>

      <div className="flex items-center justify-center gap-2 mb-6">
        <button
          onClick={() => setLang("ar")}
          className={`px-4 h-9 rounded-full font-bold text-sm ${lang === "ar" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
        >
          العربية
        </button>
        <button
          onClick={() => setLang("en")}
          className={`px-4 h-9 rounded-full font-bold text-sm ${lang === "en" ? "bg-primary text-primary-foreground" : "bg-muted"}`}
        >
          English
        </button>
      </div>

      {!item ? (
        <div className="rounded-[2rem] border border-border bg-card p-8 text-center shadow-soft">
          <div className="text-xl font-extrabold">
            {loading ? "جاري تجهيز التدريب…" : "لا توجد كلمات متاحة الآن"}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {loading
              ? "يتم تحميل المحتوى التعليمي لهذه الصفحة."
              : "أضف كلمات من لوحة التحكم ثم أعد المحاولة."}
          </p>
        </div>
      ) : (
        <>
          <div className="rounded-[2rem] bg-gradient-hero text-primary-foreground p-10 shadow-pop text-center">
            <div className="text-9xl animate-float-y">{item.emoji}</div>
            <div className="mt-4 text-5xl font-extrabold">{target}</div>
            <button
              onClick={() => speak(target, { lang: lang === "ar" ? "ar-SA" : "en-US" })}
              className="mt-4 px-5 h-12 rounded-full bg-white text-primary font-extrabold shadow-pop inline-flex items-center gap-2"
            >
              <Volume2 className="w-5 h-5" /> استمع
            </button>
          </div>

          <div className="mt-6 grid sm:grid-cols-[1fr_auto_1fr] gap-4 items-center">
            <Stat label="إجابات صحيحة" value={score.ok} />
            <div className="flex justify-center">
              <MicButton target={target} lang={lang} onResult={onResult} />
            </div>
            <Stat label="مجموع المحاولات" value={score.total} align="right" />
          </div>

          {feedback && (
            <div
              className={`mt-4 rounded-2xl p-4 text-center font-bold ${feedback.ok ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}
            >
              {feedback.text}
            </div>
          )}

          <div className="mt-6 text-center">
            <button
              onClick={next}
              className="px-6 h-12 rounded-full bg-card border border-border font-bold inline-flex items-center gap-2 hover:bg-muted"
            >
              <RefreshCw className="w-4 h-4" /> كلمة جديدة
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  align = "left",
}: {
  label: string;
  value: number;
  align?: "left" | "right";
}) {
  return (
    <div
      className={`bg-card border border-border rounded-2xl p-3 ${align === "right" ? "text-right" : ""}`}
    >
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="text-2xl font-extrabold">{value}</div>
    </div>
  );
}
