import { Link, useRouterState } from "@tanstack/react-router";
import { useAuth } from "@/lib/use-auth";
import { useSiteSettings } from "@/lib/site-settings";

/**
 * رابط نصي يظهر أسفل الشاشة الرئيسية فقط قبل إنشاء أول مدير.
 * بعد تسجيل أول مدير يختفي نهائياً من الواجهة.
 */
export function FloatingAdminButton() {
  const { loading } = useAuth();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { settings, loading: settingsLoading } = useSiteSettings();

  if (loading || settingsLoading) return null;
  if (path.startsWith("/admin")) return null;
  if (settings.admin_launcher_hidden) return null;

  return (
    <div className="fixed bottom-0 inset-x-0 z-40 pb-3 pt-2 flex justify-center pointer-events-none">
      <Link
        to="/admin"
        className="pointer-events-auto px-5 h-10 inline-flex items-center gap-2 rounded-full text-sm font-bold text-white shadow-2xl hover:scale-105 active:scale-95 transition-all"
        style={{ background: "linear-gradient(135deg,#7c3aed 0%,#ec4899 100%)" }}
      >
        <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse" />
        التحكم في الموقع
      </Link>
    </div>
  );
}
