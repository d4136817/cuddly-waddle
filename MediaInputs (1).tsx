import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Mic, Square, Trash2, Upload, Play, Pause } from "lucide-react";
import { uploadMedia } from "@/lib/media";

interface ImagePickerProps {
  value?: string | null;
  onChange: (url: string | null) => void;
  label?: string;
  size?: "sm" | "md";
}

export function ImagePicker({ value, onChange, label = "صورة", size = "md" }: ImagePickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const dim = size === "sm" ? "w-14 h-14" : "w-20 h-20";

  const pick = async (f?: File | null) => {
    if (!f) return;
    setBusy(true); setErr("");
    try {
      const url = await uploadMedia(f, "images");
      onChange(url);
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <div className={`${dim} rounded-xl overflow-hidden bg-muted border border-border grid place-items-center shrink-0`}>
        {value ? (
          <img src={value} alt="" className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="w-5 h-5 text-muted-foreground" />
        )}
      </div>
      <div className="flex flex-col gap-1 min-w-0 flex-1">
        <div className="flex gap-1">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="text-xs h-8 px-2 rounded-lg bg-primary/10 text-primary font-bold flex items-center gap-1 hover:bg-primary/20 disabled:opacity-50"
          >
            <Upload className="w-3 h-3" /> {busy ? "..." : label}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange(null)}
              className="text-xs h-8 w-8 rounded-lg bg-card border border-border grid place-items-center hover:bg-destructive hover:text-destructive-foreground"
              title="حذف"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          )}
        </div>
        {err && <div className="text-[10px] text-destructive truncate">{err}</div>}
      </div>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={(e) => pick(e.target.files?.[0])} />
    </div>
  );
}

interface AudioPickerProps {
  value?: string | null;
  onChange: (url: string | null) => void;
}

export function AudioPicker({ value, onChange }: AudioPickerProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const [recording, setRecording] = useState(false);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => () => {
    try { recRef.current?.stream?.getTracks()?.forEach((t) => t.stop()); } catch {}
  }, []);

  const startRec = async () => {
    setErr("");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm;codecs=opus") ? "audio/webm;codecs=opus" : "audio/webm";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunksRef.current = [];
      rec.ondataavailable = (e) => { if (e.data.size) chunksRef.current.push(e.data); };
      rec.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setBusy(true);
        try {
          const url = await uploadMedia(blob, "audio", "webm");
          onChange(url);
        } catch (e: any) {
          setErr(e?.message ?? String(e));
        } finally {
          setBusy(false);
        }
      };
      recRef.current = rec;
      rec.start();
      setRecording(true);
    } catch (e: any) {
      setErr("لا يمكن استخدام الميكروفون: " + (e?.message ?? e));
    }
  };

  const stopRec = () => {
    try { recRef.current?.stop(); } catch {}
    setRecording(false);
  };

  const pickFile = async (f?: File | null) => {
    if (!f) return;
    setBusy(true); setErr("");
    try {
      const url = await uploadMedia(f, "audio");
      onChange(url);
    } catch (e: any) {
      setErr(e?.message ?? String(e));
    } finally {
      setBusy(false);
    }
  };

  const togglePlay = () => {
    if (!value) return;
    if (!audioRef.current) audioRef.current = new Audio(value);
    if (playing) {
      audioRef.current.pause();
      setPlaying(false);
    } else {
      audioRef.current.onended = () => setPlaying(false);
      audioRef.current.play();
      setPlaying(true);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1">
      {!recording ? (
        <button
          type="button"
          onClick={startRec}
          disabled={busy}
          className="text-xs h-8 px-2 rounded-lg bg-primary/10 text-primary font-bold flex items-center gap-1 hover:bg-primary/20 disabled:opacity-50"
        >
          <Mic className="w-3 h-3" /> تسجيل
        </button>
      ) : (
        <button
          type="button"
          onClick={stopRec}
          className="text-xs h-8 px-2 rounded-lg bg-destructive text-destructive-foreground font-bold flex items-center gap-1 animate-pulse"
        >
          <Square className="w-3 h-3" /> إيقاف
        </button>
      )}
      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        disabled={busy}
        className="text-xs h-8 px-2 rounded-lg bg-card border border-border flex items-center gap-1 hover:bg-muted disabled:opacity-50"
      >
        <Upload className="w-3 h-3" /> رفع
      </button>
      {value && (
        <>
          <button
            type="button"
            onClick={togglePlay}
            className="text-xs h-8 w-8 rounded-lg bg-card border border-border grid place-items-center hover:bg-muted"
            title="استمع"
          >
            {playing ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={() => { onChange(null); audioRef.current = null; setPlaying(false); }}
            className="text-xs h-8 w-8 rounded-lg bg-card border border-border grid place-items-center hover:bg-destructive hover:text-destructive-foreground"
            title="حذف"
          >
            <Trash2 className="w-3 h-3" />
          </button>
        </>
      )}
      {busy && <span className="text-[10px] text-muted-foreground">جاري الرفع…</span>}
      {err && <span className="text-[10px] text-destructive">{err}</span>}
      <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
    </div>
  );
}
