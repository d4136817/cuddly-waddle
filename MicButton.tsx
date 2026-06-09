import { useState } from "react";
import { listenOnce } from "@/lib/speech";
import { Mic, Loader2 } from "lucide-react";

interface Props {
  target: string;
  lang?: "ar" | "en";
  onResult: (ok: boolean, score: number, transcript: string) => void;
  size?: "sm" | "lg";
}

export function MicButton({ target, lang = "ar", onResult, size = "lg" }: Props) {
  const [state, setState] = useState<"idle" | "listening" | "ok" | "fail">("idle");
  const [err, setErr] = useState<string | null>(null);

  const start = async () => {
    setErr(null);
    setState("listening");
    try {
      const r = await listenOnce(target, lang);
      setState(r.ok ? "ok" : "fail");
      onResult(r.ok, r.score, r.transcript);
      setTimeout(() => setState("idle"), 1400);
    } catch (e: any) {
      setState("idle");
      setErr(e?.message || "حدث خطأ");
    }
  };

  const cls = size === "lg" ? "w-20 h-20 text-3xl" : "w-12 h-12 text-lg";
  const color =
    state === "ok" ? "bg-success text-success-foreground" :
    state === "fail" ? "bg-destructive text-destructive-foreground" :
    state === "listening" ? "bg-destructive text-destructive-foreground animate-mic-pulse" :
    "bg-gradient-hero text-primary-foreground";

  return (
    <div className="flex flex-col items-center gap-2">
      <button
        onClick={start}
        disabled={state === "listening"}
        className={`grid place-items-center rounded-full shadow-pop transition-transform hover:scale-110 active:scale-95 ${cls} ${color}`}
        aria-label="اضغط للتحدث"
      >
        {state === "listening" ? <Loader2 className="animate-spin w-7 h-7" /> : <Mic />}
      </button>
      {err && <span className="text-xs text-destructive max-w-[14rem] text-center">{err}</span>}
    </div>
  );
}
