import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/use-auth";
import { Lock, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  component: AdminLoginPage,
  head: () => ({
    meta: [
      { title: "تسجيل دخول لوحة التحكم" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
});

function AdminLoginPage() {
  const { signIn, signUp, session, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (session && isAdmin) navigate({ to: "/admin" });
  }, [session, isAdmin, navigate]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setError("");
    const fn = mode === "in" ? signIn : signUp;
    const { error } = await fn(email.trim(), password);
    setBusy(false);
    if (error) setError(error);
    else if (mode === "up") setError("تم إنشاء الحساب. أول حساب يحصل تلقائيًا على صلاحيات الأدمن.");
  };

  return (
    <div className="min-h-screen grid place-items-center px-4 bg-background">
      <div className="w-full max-w-sm">
        <Link to="/" className="text-xs text-muted-foreground inline-flex items-center gap-1 hover:text-primary mb-4">
          <ArrowRight className="w-3 h-3" /> العودة للموقع
        </Link>
        <form
          onSubmit={submit}
          className="bg-card border border-border rounded-3xl p-7 sm:p-8 shadow-pop"
        >
          <div className="w-14 h-14 mx-auto rounded-2xl bg-primary/10 grid place-items-center mb-3">
            <Lock className="w-6 h-6 text-primary" />
          </div>
          <h1 className="text-xl font-extrabold text-center">لوحة تحكم تَكَلَّم</h1>
          <p className="text-xs text-muted-foreground text-center mt-1">
            {mode === "in" ? "سجّل الدخول للمتابعة" : "إنشاء حساب جديد"}
          </p>

          {session && !isAdmin && !loading && (
            <div className="mt-4 text-xs text-destructive bg-destructive/10 rounded-lg p-3 text-center">
              هذا الحساب ليس لديه صلاحيات الأدمن.
            </div>
          )}

          <div className="space-y-3 mt-5">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              required
              placeholder="البريد الإلكتروني"
              className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm"
              dir="ltr"
            />
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              required
              minLength={6}
              placeholder="كلمة السر"
              className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm"
              dir="ltr"
            />
          </div>
          {error && <p className={`text-sm mt-3 text-center ${mode === "up" ? "text-primary" : "text-destructive"}`}>{error}</p>}
          <button
            disabled={busy}
            className="mt-5 w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold disabled:opacity-50"
          >
            {busy ? "..." : mode === "in" ? "دخول" : "إنشاء الحساب"}
          </button>
          <button
            type="button"
            onClick={() => { setMode(mode === "in" ? "up" : "in"); setError(""); }}
            className="mt-3 w-full text-xs text-muted-foreground hover:text-primary"
          >
            {mode === "in" ? "ليس لديك حساب؟ أنشئ حسابًا" : "لديك حساب؟ سجّل الدخول"}
          </button>
        </form>
      </div>
    </div>
  );
}
