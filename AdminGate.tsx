import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { Settings, X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

const ADMIN_EMAIL = "admin@takallam.app";

/**
 * Small gear icon (no label) shown in the top bar for everyone.
 * Clicking it opens a password prompt. Correct password (managed by admin)
 * signs the user into the shared admin account and opens the control panel.
 */
export function AdminGate() {
  const [open, setOpen] = useState(false);
  const [pwd, setPwd] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const navigate = useNavigate();

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwd.trim()) return;
    setBusy(true);
    setErr("");
    const { error } = await supabase.auth.signInWithPassword({
      email: ADMIN_EMAIL,
      password: pwd.trim(),
    });
    setBusy(false);
    if (error) {
      setErr("كلمة المرور غير صحيحة");
      return;
    }
    setOpen(false);
    setPwd("");
    navigate({ to: "/admin" });
  };

  return (
    <>
      <button
        type="button"
        onClick={() => { setOpen(true); setErr(""); setPwd(""); }}
        aria-label="إعدادات الموقع"
        title="إعدادات"
        className="grid w-10 h-10 place-items-center rounded-full bg-card border border-border text-muted-foreground hover:text-primary hover:bg-muted transition"
      >
        <Settings className="w-4 h-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-[100] grid place-items-center bg-black/50 backdrop-blur-sm p-4 animate-pop-in"
          onClick={() => !busy && setOpen(false)}
        >
          <form
            onClick={(e) => e.stopPropagation()}
            onSubmit={submit}
            className="w-full max-w-sm rounded-3xl bg-card border border-border shadow-pop p-6 relative"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3 left-3 w-8 h-8 grid place-items-center rounded-full hover:bg-muted"
              aria-label="إغلاق"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 grid place-items-center mb-3">
              <Settings className="w-6 h-6 text-primary" />
            </div>
            <h2 className="text-lg font-extrabold text-center">إعدادات الموقع</h2>
            <p className="text-xs text-muted-foreground text-center mt-1">
              أدخل كلمة المرور للوصول إلى لوحة التحكم
            </p>
            <input
              autoFocus
              type="password"
              value={pwd}
              onChange={(e) => setPwd(e.target.value)}
              placeholder="كلمة المرور"
              dir="ltr"
              className="mt-5 w-full h-12 px-4 rounded-xl border border-border bg-background text-center text-lg tracking-widest"
            />
            {err && <div className="mt-2 text-xs text-destructive text-center">{err}</div>}
            <button
              type="submit"
              disabled={busy || !pwd.trim()}
              className="mt-4 w-full h-12 rounded-xl bg-primary text-primary-foreground font-extrabold disabled:opacity-50 inline-flex items-center justify-center gap-2"
            >
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              دخول
            </button>
          </form>
        </div>
      )}
    </>
  );
}
