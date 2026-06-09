import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
  useRouterState,
  Navigate,
} from "@tanstack/react-router";

import appCss from "../styles.css?url";
import { ProfileProvider, useProfile } from "@/lib/profile";
import { AuthProvider } from "@/lib/use-auth";
import { TopBar } from "@/components/TopBar";
import { useSiteSettings } from "@/lib/site-settings";
import { getStoredPhone, useSubscriptionStatus } from "@/lib/subscription";
import { Toaster } from "@/components/ui/sonner";


function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <div className="text-7xl">🦜</div>
        <h1 className="text-5xl font-extrabold mt-4">٤٠٤</h1>
        <p className="mt-2 text-muted-foreground">لم نعثر على هذه الصفحة</p>
        <Link to="/" className="inline-block mt-6 px-6 h-12 leading-[3rem] rounded-full bg-gradient-hero text-primary-foreground font-bold shadow-pop">
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold">حدث خطأ غير متوقع</h1>
        <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
        <button
          onClick={() => { router.invalidate(); reset(); }}
          className="mt-6 inline-flex items-center justify-center rounded-full bg-primary px-6 h-11 text-sm font-bold text-primary-foreground"
        >
          إعادة المحاولة
        </button>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "تَكَلَّم — منصة تعليم التخاطب التفاعلية للأطفال" },
      { name: "description", content: "منصة تعليمية تفاعلية لمساعدة الأطفال على تطوير مهارات التخاطب من خلال ألعاب وتدريبات ممتعة." },
      { name: "theme-color", content: "#7c3aed" },
      { property: "og:title", content: "تَكَلَّم — منصة تعليم التخاطب التفاعلية للأطفال" },
      { name: "twitter:title", content: "تَكَلَّم — منصة تعليم التخاطب التفاعلية للأطفال" },
      { property: "og:description", content: "منصة تعليمية تفاعلية لمساعدة الأطفال على تطوير مهارات التخاطب من خلال ألعاب وتدريبات ممتعة." },
      { name: "twitter:description", content: "منصة تعليمية تفاعلية لمساعدة الأطفال على تطوير مهارات التخاطب من خلال ألعاب وتدريبات ممتعة." },
      { property: "og:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3983c4c2-b86d-4be8-8c28-c740fb832615/id-preview-990dfcfe--1239c90f-aaf2-402b-8f32-e582aa445e80.lovable.app-1778153655964.png" },
      { name: "twitter:image", content: "https://pub-bb2e103a32db4e198524a2e9ed8f35b4.r2.dev/3983c4c2-b86d-4be8-8c28-c740fb832615/id-preview-990dfcfe--1239c90f-aaf2-402b-8f32-e582aa445e80.lovable.app-1778153655964.png" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:type", content: "website" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800;900&family=Tajawal:wght@400;500;700;800&display=swap" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function Splash({ label = "جاري التحميل…" }: { label?: string }) {
  return (
    <div className="min-h-screen grid place-items-center bg-background px-4">
      <div className="text-center">
        <div className="text-6xl mb-3 animate-bounce">🦜</div>
        <div className="text-2xl font-extrabold bg-gradient-hero bg-clip-text text-transparent">
          تَكَلَّم
        </div>
        <div className="mt-2 text-sm text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function Gate() {
  const { profile, hydrated } = useProfile();
  const { settings, loading: settingsLoading } = useSiteSettings();
  const path = useRouterState({ select: (s) => s.location.pathname });
  const phone = hydrated ? getStoredPhone() : null;
  const sub = useSubscriptionStatus(phone);

  if (path.startsWith("/admin")) return <Outlet />;
  if (!hydrated) return <Splash label="جاري تجهيز رحلتك…" />;
  if (!profile && path !== "/welcome") return <Navigate to="/welcome" />;
  if (profile && path === "/welcome") {
    // After welcome, route subscription-required users to /subscribe first
    if (settings.subscription_enabled && !sub.active) return <Navigate to="/subscribe" />;
    return <Navigate to="/" />;
  }

  if (profile && settings.subscription_enabled) {
    const allowed = path === "/subscribe";
    if (settingsLoading || sub.loading) {
      if (!allowed) return <Splash label="جاري التحقق من الاشتراك…" />;
    } else if (!sub.active && !allowed) {
      return <Navigate to="/subscribe" />;
    }
  }

  return (
    <>
      <TopBar />
      <Outlet />
    </>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <ProfileProvider>
          <Gate />
          <Toaster position="top-center" richColors closeButton />
        </ProfileProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}
