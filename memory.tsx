import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useCategories } from "@/lib/categories";
import { useProfile } from "@/lib/profile";
import { Confetti } from "@/components/Confetti";
import { speak } from "@/lib/speech";

export const Route = createFileRoute("/memory")({
  component: MemoryGame,
  head: () => ({
    meta: [
      { title: "لعبة الذاكرة — تَكَلَّم" },
      {
        name: "description",
        content: "لعبة مطابقة الصور لتقوية الذاكرة البصرية وربط الأشياء بأسمائها.",
      },
    ],
  }),
});

interface Card {
  id: number;
  emoji: string;
  ar: string;
  matched: boolean;
}

function shuffle<T>(arr: T[]) {
  return [...arr].sort(() => Math.random() - 0.5);
}

function MemoryGame() {
  const { addPoints, awardBadge } = useProfile();
  const { categories, loading } = useCategories();
  const [size, setSize] = useState(6);
  const [cards, setCards] = useState<Card[]>([]);
  const [open, setOpen] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [confetti, setConfetti] = useState(0);

  const pool = useMemo(
    () =>
      categories
        .filter((c) => !c.hidden)
        .flatMap((c) => c.items.map((i) => ({ emoji: i.emoji ?? "✨", ar: i.ar }))),
    [categories],
  );

  const start = (n: number) => {
    setSize(n);
    if (!pool.length) {
      setCards([]);
      setOpen([]);
      setMoves(0);
      return;
    }
    const picks = shuffle(pool).slice(0, n);
    const deck: Card[] = shuffle([...picks, ...picks]).map((p, i) => ({
      id: i,
      emoji: p.emoji ?? "✨",
      ar: p.ar,
      matched: false,
    }));
    setCards(deck);
    setOpen([]);
    setMoves(0);
  };

  useEffect(() => {
    if (pool.length) start(size);
  }, [pool]);

  useEffect(() => {
    if (open.length === 2) {
      const [a, b] = open;
      setMoves((m) => m + 1);
      if (cards[a].emoji === cards[b].emoji) {
        setTimeout(() => {
          setCards((cs) => cs.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c)));
          setOpen([]);
          addPoints(5);
          speak(cards[a].ar);
        }, 500);
      } else {
        setTimeout(() => setOpen([]), 900);
      }
    }
  }, [open, cards, addPoints]);

  const won = cards.length > 0 && cards.every((c) => c.matched);
  useEffect(() => {
    if (won) {
      setConfetti((c) => c + 1);
      addPoints(30);
      awardBadge("بطل الذاكرة");
    }
  }, [won, addPoints, awardBadge]);

  const cols =
    size <= 6
      ? "grid-cols-4"
      : size <= 8
        ? "grid-cols-4 sm:grid-cols-4"
        : "grid-cols-4 sm:grid-cols-5";

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Confetti trigger={confetti} />
      <div className="text-center mb-6">
        <h1 className="text-4xl font-extrabold">🧠 لعبة الذاكرة</h1>
        <p className="text-muted-foreground mt-1">طابق البطاقات المتشابهة وارفع نقاطك!</p>
      </div>

      <div className="flex items-center justify-center gap-2 mb-5">
        {[6, 8, 10].map((n) => (
          <button
            key={n}
            onClick={() => start(n)}
            className={`px-4 h-10 rounded-full font-bold ${size === n ? "bg-primary text-primary-foreground" : "bg-muted"}`}
          >
            {n} أزواج
          </button>
        ))}
        <span className="ms-3 text-sm text-muted-foreground">
          المحاولات: <b className="text-foreground">{moves}</b>
        </span>
      </div>

      {!cards.length ? (
        <div className="rounded-3xl border border-border bg-card p-8 text-center shadow-soft">
          <div className="text-xl font-extrabold">
            {loading ? "جاري تجهيز اللعبة…" : "لا توجد بطاقات متاحة الآن"}
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {loading
              ? "يتم تحميل كلمات اللعبة من المحتوى التعليمي."
              : "أضف كلمات للأقسام من لوحة التحكم ثم أعد المحاولة."}
          </p>
        </div>
      ) : (
        <div className={`grid ${cols} gap-3`}>
          {cards.map((c, i) => {
            const isOpen = open.includes(i) || c.matched;
            return (
              <button
                key={c.id}
                onClick={() => !isOpen && open.length < 2 && setOpen((o) => [...o, i])}
                className="aspect-square relative [perspective:1000px]"
                aria-label="بطاقة"
              >
                <div
                  className={`absolute inset-0 rounded-2xl transition-transform duration-500 [transform-style:preserve-3d] ${isOpen ? "[transform:rotateY(180deg)]" : ""}`}
                >
                  <div className="absolute inset-0 rounded-2xl bg-gradient-hero shadow-soft grid place-items-center text-3xl text-primary-foreground [backface-visibility:hidden]">
                    ❓
                  </div>
                  <div
                    className={`absolute inset-0 rounded-2xl shadow-soft grid place-items-center text-5xl [backface-visibility:hidden] [transform:rotateY(180deg)] ${c.matched ? "bg-success/30" : "bg-card"}`}
                  >
                    {c.emoji}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {won && (
        <div className="mt-6 text-center rounded-3xl bg-gradient-sun text-accent-foreground p-6 shadow-pop animate-pop-in">
          <div className="text-5xl">🏆</div>
          <div className="text-2xl font-extrabold mt-2">رائع! أكملت اللعبة في {moves} محاولة</div>
          <button
            onClick={() => start(size)}
            className="mt-4 px-6 h-12 rounded-full bg-primary text-primary-foreground font-bold"
          >
            العب مرة أخرى
          </button>
        </div>
      )}
    </div>
  );
}
