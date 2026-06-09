import { useEffect, useState } from "react";

const colors = ["#a78bfa", "#f472b6", "#facc15", "#34d399", "#60a5fa", "#fb923c"];

export function Confetti({ trigger }: { trigger: number }) {
  const [pieces, setPieces] = useState<Array<{ id: number; left: number; delay: number; color: string; size: number }>>([]);

  useEffect(() => {
    if (!trigger) return;
    const arr = Array.from({ length: 60 }).map((_, i) => ({
      id: i + trigger * 1000,
      left: Math.random() * 100,
      delay: Math.random() * 0.4,
      color: colors[i % colors.length],
      size: 6 + Math.random() * 10,
    }));
    setPieces(arr);
    const t = setTimeout(() => setPieces([]), 2200);
    return () => clearTimeout(t);
  }, [trigger]);

  if (!pieces.length) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
      {pieces.map((p) => (
        <span
          key={p.id}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            animation: `confetti-fall 1.8s ${p.delay}s ease-in forwards`,
            position: "absolute",
            top: 0,
            borderRadius: 2,
          }}
        />
      ))}
    </div>
  );
}
