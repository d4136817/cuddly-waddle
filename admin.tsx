import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  useCategories,
  updateCategory,
  deleteCategory,
  addCategory,
  type Category,
  type LevelTag,
  type Item,
} from "@/lib/categories";
import { useAuth } from "@/lib/use-auth";
import { useSiteSettings, updateSiteSettings, sendBroadcast } from "@/lib/site-settings";
import {
  usePendingRequests,
  approveSubscriptionRequest,
  rejectSubscriptionRequest,
  deleteSubscriptionRequest,
  type SubscriptionRequest,
} from "@/lib/subscription";
import { Plus, Trash2, Eye, EyeOff, Save, ArrowRight, Pencil, X, LogOut, Megaphone, Settings as Cog, Wallet, CheckCircle2, XCircle, Clock, Phone, MessageCircle, Image as ImageIcon, ExternalLink } from "lucide-react";
import { ImagePicker, AudioPicker } from "@/components/MediaInputs";
import { GraduationCap } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({
    meta: [
      { title: "لوحة التحكم — تَكَلَّم" },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
});

function AdminPage() {
  const { session, isAdmin, loading, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!session || !isAdmin)) {
      navigate({ to: "/admin/login" });
    }
  }, [session, isAdmin, loading, navigate]);

  if (loading || !session || !isAdmin) {
    return <div className="min-h-screen grid place-items-center text-muted-foreground text-sm">جاري التحقق…</div>;
  }
  return <AdminDashboard onLogout={async () => { await signOut(); navigate({ to: "/admin/login" }); }} />;
}

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const { categories: list } = useCategories();
  const [editing, setEditing] = useState<Category | null>(null);
  const [creating, setCreating] = useState(false);
  const [filter, setFilter] = useState("");

  const filtered = list.filter((c) =>
    !filter || c.titleAr.includes(filter) || c.titleEn.toLowerCase().includes(filter.toLowerCase()) || c.slug.includes(filter)
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 bg-card/80 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-hero grid place-items-center text-lg">⚙️</div>
            <div>
              <div className="font-extrabold text-base sm:text-lg leading-none">لوحة التحكم</div>
              <div className="text-[10px] sm:text-xs text-muted-foreground">إدارة المحتوى التعليمي</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/" className="px-3 h-9 rounded-lg bg-card border border-border text-sm font-bold hover:bg-muted flex items-center gap-1">
              <ArrowRight className="w-4 h-4" /> الموقع
            </Link>
            <button onClick={onLogout} className="px-3 h-9 rounded-lg bg-card border border-border text-sm hover:bg-destructive hover:text-destructive-foreground flex items-center gap-1">
              <LogOut className="w-3.5 h-3.5" /> خروج
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-3 sm:px-4 py-4 sm:py-6">
        <SiteSettingsPanel />
        <PaymentSettingsPanel />
        <TestimonialsPanel />
        <SubscriptionRequestsPanel />


        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 mb-5">
          <Stat label="إجمالي الأقسام" value={list.length} />
          <Stat label="مفعّلة" value={list.filter((c) => !c.hidden).length} />
          <Stat label="مخفية" value={list.filter((c) => c.hidden).length} />
          <Stat label="إجمالي الكلمات" value={list.reduce((s, c) => s + c.items.length, 0)} />
        </div>

        <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4">
          <input
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="ابحث عن قسم…"
            className="flex-1 h-11 px-4 rounded-xl border border-border bg-card"
          />
          <button
            onClick={() => setCreating(true)}
            className="h-11 px-4 rounded-xl bg-primary text-primary-foreground font-bold flex items-center gap-2 justify-center"
          >
            <Plus className="w-4 h-4" /> قسم جديد
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map((c) => (
            <div key={c.slug} className={`rounded-2xl border border-border bg-card overflow-hidden ${c.hidden ? "opacity-60" : ""}`}>
              <div className="h-16 relative" style={{ background: c.bg ?? undefined }}>
                <div className="absolute inset-0 bg-black/10" />
                <div className="absolute bottom-1 right-3 text-3xl drop-shadow">{c.emoji}</div>
              </div>
              <div className="p-3">
                <div className="font-extrabold truncate">{c.titleAr}</div>
                <div className="text-[11px] text-muted-foreground truncate">{c.titleEn} • {c.items.length} كلمة • مستوى {c.level}</div>
                <div className="mt-3 flex items-center gap-1.5">
                  <button
                    onClick={() => setEditing(c)}
                    className="flex-1 h-9 rounded-lg bg-primary/10 text-primary text-xs font-bold flex items-center gap-1 justify-center hover:bg-primary/20"
                  >
                    <Pencil className="w-3.5 h-3.5" /> تعديل
                  </button>
                  <button
                    onClick={async () => { await updateCategory(c.slug, { hidden: !c.hidden }); }}
                    className="h-9 px-3 rounded-lg bg-card border border-border text-xs hover:bg-muted"
                    title={c.hidden ? "إظهار" : "إخفاء"}
                  >
                    {c.hidden ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={async () => { if (confirm(`حذف ${c.titleAr}؟`)) await deleteCategory(c.slug); }}
                    className="h-9 px-3 rounded-lg bg-card border border-border text-xs hover:bg-destructive hover:text-destructive-foreground"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {editing && <EditorModal category={editing} onClose={() => setEditing(null)} />}
      {creating && <CreatorModal onClose={() => setCreating(false)} />}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="bg-card border border-border rounded-xl p-3">
      <div className="text-2xl font-extrabold text-primary">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}

function SiteSettingsPanel() {
  const { settings, loading } = useSiteSettings();
  const [name, setName] = useState(settings.site_name);
  const [welcome, setWelcome] = useState(settings.welcome_message);
  const [heroDescription, setHeroDescription] = useState(settings.hero_description);
  const [footerText, setFooterText] = useState(settings.footer_text);
  const [bcast, setBcast] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  // Login screen / specialist
  const [specName, setSpecName] = useState(settings.specialist_name);
  const [specTitle, setSpecTitle] = useState(settings.specialist_title);
  const [specPortrait, setSpecPortrait] = useState<string | null>(settings.specialist_portrait_url);
  const [welcomeBadge, setWelcomeBadge] = useState(settings.welcome_badge);
  const [welcomeSubtitle, setWelcomeSubtitle] = useState(settings.welcome_subtitle);
  const [creds, setCreds] = useState<string[]>(settings.credentials);

  useEffect(() => {
    setName(settings.site_name);
    setWelcome(settings.welcome_message);
    setHeroDescription(settings.hero_description);
    setFooterText(settings.footer_text);
    setSpecName(settings.specialist_name);
    setSpecTitle(settings.specialist_title);
    setSpecPortrait(settings.specialist_portrait_url);
    setWelcomeBadge(settings.welcome_badge);
    setWelcomeSubtitle(settings.welcome_subtitle);
    setCreds(settings.credentials);
  }, [settings]);

  const saveBasics = async () => {
    setSaving(true); setMsg("");
    try {
      await updateSiteSettings({
        site_name: name.trim() || "تَكَلَّم",
        welcome_message: welcome.trim() || "أهلاً بك",
        hero_description: heroDescription.trim() || "اختر القسم المناسب، استمع للنطق الصحيح، ثم كرر الكلمة خطوة بخطوة.",
        footer_text: footerText.trim() || "برنامج تخاطب متخصص — إعداد وإشراف أ/ سارة أيمن علي إسماعيل",
      });
      setMsg("تم الحفظ ✓");
    } catch (e: any) { setMsg("خطأ: " + (e?.message ?? e)); }
    finally { setSaving(false); setTimeout(() => setMsg(""), 2500); }
  };

  const launch = async () => {
    if (!bcast.trim()) return;
    setSaving(true); setMsg("");
    try { await sendBroadcast(bcast.trim()); setBcast(""); setMsg("تم إرسال الرسالة لكل الزوار 📢"); }
    catch (e: any) { setMsg("خطأ: " + (e?.message ?? e)); }
    finally { setSaving(false); setTimeout(() => setMsg(""), 3000); }
  };

  const clearBcast = async () => {
    setSaving(true);
    try { await updateSiteSettings({ broadcast: null, broadcast_at: null }); setMsg("تم مسح الرسالة"); }
    finally { setSaving(false); setTimeout(() => setMsg(""), 2000); }
  };

  const saveLogin = async () => {
    setSaving(true); setMsg("");
    try {
      await updateSiteSettings({
        specialist_name: specName.trim() || "—",
        specialist_title: specTitle.trim() || "",
        specialist_portrait_url: specPortrait,
        welcome_badge: welcomeBadge.trim(),
        welcome_subtitle: welcomeSubtitle.trim(),
        credentials: creds.map((c) => c.trim()).filter(Boolean),
      });
      setMsg("تم حفظ شاشة تسجيل الدخول ✓");
    } catch (e: any) { setMsg("خطأ: " + (e?.message ?? e)); }
    finally { setSaving(false); setTimeout(() => setMsg(""), 2500); }
  };

  return (
    <section className="mb-6 bg-card border border-border rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary grid place-items-center"><Cog className="w-4 h-4" /></div>
        <div>
          <div className="font-extrabold">إعدادات الموقع</div>
          <div className="text-[11px] text-muted-foreground">يطبَّق فوريًا لجميع المستخدمين</div>
        </div>
        {msg && <div className="ms-auto text-xs font-bold text-primary">{msg}</div>}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <label className="block">
          <div className="text-xs font-bold text-muted-foreground mb-1">اسم الموقع</div>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
        </label>
        <label className="block">
          <div className="text-xs font-bold text-muted-foreground mb-1">رسالة الترحيب الرئيسية</div>
          <input value={welcome} onChange={(e) => setWelcome(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
        </label>
        <label className="block sm:col-span-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">وصف الشاشة الرئيسية</div>
          <textarea value={heroDescription} onChange={(e) => setHeroDescription(e.target.value)} rows={3} className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm resize-none" />
        </label>
        <label className="block sm:col-span-2">
          <div className="text-xs font-bold text-muted-foreground mb-1">نص أسفل الموقع</div>
          <input value={footerText} onChange={(e) => setFooterText(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
        </label>
      </div>
      <button onClick={saveBasics} disabled={saving || loading} className="mt-3 h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50">
        <Save className="w-4 h-4" /> حفظ
      </button>

      <div className="mt-5 pt-5 border-t border-border">
        <div className="flex items-center gap-2 mb-2">
          <Megaphone className="w-4 h-4 text-primary" />
          <div className="font-bold text-sm">إرسال رسالة انطلاق / إعلان عام</div>
        </div>
        <p className="text-[11px] text-muted-foreground mb-2">تظهر فورًا أعلى الشاشة الرئيسية لكل زوار الموقع.</p>
        <div className="flex flex-col sm:flex-row gap-2">
          <input value={bcast} onChange={(e) => setBcast(e.target.value)} placeholder="مثال: انطلق برنامج تَكَلَّم رسميًا اليوم 🎉" className="flex-1 h-11 px-3 rounded-xl border border-border bg-background text-sm" />
          <button onClick={launch} disabled={saving || !bcast.trim()} className="h-11 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-bold disabled:opacity-50">إرسال للجميع</button>
        </div>
        {settings.broadcast && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-primary/30 bg-primary/5 p-3">
            <div className="flex-1 text-sm"><span className="text-[10px] font-bold text-primary block mb-0.5">الرسالة الحالية:</span>{settings.broadcast}</div>
            <button onClick={clearBcast} disabled={saving} className="text-xs h-8 px-3 rounded-lg bg-card border border-border hover:bg-destructive hover:text-destructive-foreground">مسح</button>
          </div>
        )}
      </div>

      <div className="mt-5 pt-5 border-t border-border">
        <div className="flex items-center gap-2 mb-3">
          <GraduationCap className="w-4 h-4 text-primary" />
          <div className="font-bold text-sm">شاشة تسجيل الدخول والشهادات</div>
        </div>
        <p className="text-[11px] text-muted-foreground mb-3">
          تتحكم في كل ما يظهر للطفل وذويه عند فتح الموقع لأول مرة: بيانات الأخصائية، صورتها، النصوص، والشهادات.
        </p>

        <div className="grid sm:grid-cols-2 gap-3">
          <label className="block">
            <div className="text-xs font-bold text-muted-foreground mb-1">اسم الأخصائية</div>
            <input value={specName} onChange={(e) => setSpecName(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
          </label>
          <label className="block">
            <div className="text-xs font-bold text-muted-foreground mb-1">الصفة / التخصص</div>
            <input value={specTitle} onChange={(e) => setSpecTitle(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
          </label>
          <label className="block sm:col-span-2">
            <div className="text-xs font-bold text-muted-foreground mb-1">شارة أعلى الشاشة</div>
            <input value={welcomeBadge} onChange={(e) => setWelcomeBadge(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
          </label>
          <label className="block sm:col-span-2">
            <div className="text-xs font-bold text-muted-foreground mb-1">نص التعريف أسفل العنوان</div>
            <textarea value={welcomeSubtitle} onChange={(e) => setWelcomeSubtitle(e.target.value)} rows={2} className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm resize-none" />
          </label>
          <div className="block sm:col-span-2">
            <div className="text-xs font-bold text-muted-foreground mb-1">صورة الأخصائية</div>
            <ImagePicker value={specPortrait} onChange={setSpecPortrait} label="اختر صورة من المعرض" />
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-muted-foreground">الشهادات والمؤهلات ({creds.length})</div>
            <button
              onClick={() => setCreds([...creds, ""])}
              className="text-xs h-8 px-3 rounded-lg bg-primary text-primary-foreground font-bold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> إضافة شهادة
            </button>
          </div>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {creds.map((c, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-muted-foreground w-6 text-center">{i + 1}</span>
                <input
                  value={c}
                  onChange={(e) => setCreds(creds.map((v, idx) => idx === i ? e.target.value : v))}
                  placeholder="مثال: ليسانس آداب — قسم اجتماع، جامعة دمنهور"
                  className="flex-1 h-10 px-3 rounded-lg border border-border bg-background text-sm"
                />
                <button
                  onClick={() => setCreds(creds.filter((_, idx) => idx !== i))}
                  className="h-10 w-10 rounded-lg bg-card border border-border grid place-items-center hover:bg-destructive hover:text-destructive-foreground"
                  aria-label="حذف"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
            {creds.length === 0 && (
              <div className="text-xs text-muted-foreground text-center py-3">لا توجد شهادات. أضف شهادة جديدة لتظهر في شاشة تسجيل الدخول.</div>
            )}
          </div>
        </div>

        <button onClick={saveLogin} disabled={saving || loading} className="mt-4 h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50">
          <Save className="w-4 h-4" /> حفظ شاشة تسجيل الدخول
        </button>
      </div>
    </section>
  );
}


function EditorModal({ category, onClose }: { category: Category; onClose: () => void }) {
  const [titleAr, setTitleAr] = useState(category.titleAr);
  const [titleEn, setTitleEn] = useState(category.titleEn);
  const [emoji, setEmoji] = useState(category.emoji);
  const [description, setDescription] = useState(category.description);
  const [bg, setBg] = useState(category.bg ?? "");
  const [imageUrl, setImageUrl] = useState<string | null>(category.imageUrl ?? null);
  const [audioUrl, setAudioUrl] = useState<string | null>(category.audioUrl ?? null);
  const [items, setItems] = useState<Item[]>(category.items);
  const [saving, setSaving] = useState(false);

  const addItem = () => setItems([...items, { ar: "", en: "", emoji: "✨" }]);
  const updItem = (i: number, patch: Partial<Item>) =>
    setItems(items.map((it, idx) => idx === i ? { ...it, ...patch } : it));
  const delItem = (i: number) => setItems(items.filter((_, idx) => idx !== i));

  const save = async () => {
    setSaving(true);
    try {
      await updateCategory(category.slug, {
        titleAr, titleEn, emoji, description,
        bg: bg || undefined,
        imageUrl, audioUrl,
        items: items.filter((it) => it.ar.trim()),
      });
      onClose();
    } catch (e: any) {
      alert("خطأ في الحفظ: " + (e?.message ?? e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell onClose={onClose} title={`تعديل: ${category.titleAr}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="الاسم بالعربي"><input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className="input" /></Field>
        <Field label="الاسم بالإنجليزي"><input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="input" /></Field>
        <Field label="الأيقونة (إيموجي)"><input value={emoji} onChange={(e) => setEmoji(e.target.value)} className="input text-2xl text-center" /></Field>
        <Field label="خلفية CSS (اختياري)">
          <input value={bg} onChange={(e) => setBg(e.target.value)} placeholder="linear-gradient(...)" className="input text-xs" />
        </Field>
        <Field label="صورة القسم (تظهر في الواجهة)">
          <ImagePicker value={imageUrl} onChange={setImageUrl} label="اختر صورة" />
        </Field>
        <Field label="صوت اسم القسم (يستبدل الذكاء الاصطناعي)">
          <AudioPicker value={audioUrl} onChange={setAudioUrl} />
        </Field>
        <Field label="الوصف" wide><input value={description} onChange={(e) => setDescription(e.target.value)} className="input" /></Field>
      </div>
      {bg && <div className="mt-3 h-16 rounded-xl border border-border" style={{ background: bg }} />}

      <div className="mt-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="font-extrabold">الكلمات ({items.length})</h3>
          <button onClick={addItem} className="text-xs h-8 px-3 rounded-lg bg-primary text-primary-foreground font-bold flex items-center gap-1">
            <Plus className="w-3.5 h-3.5" /> إضافة كلمة
          </button>
        </div>
        <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
          {items.map((it, i) => (
            <div key={i} className="rounded-2xl border border-border bg-background/40 p-3 space-y-2">
              <div className="grid grid-cols-12 gap-2 items-center">
                <input value={it.emoji ?? ""} onChange={(e) => updItem(i, { emoji: e.target.value })} className="input col-span-2 text-center text-xl" />
                <input value={it.ar} onChange={(e) => updItem(i, { ar: e.target.value })} placeholder="عربي" className="input col-span-4" />
                <input value={it.en} onChange={(e) => updItem(i, { en: e.target.value })} placeholder="English" className="input col-span-4" />
                <button onClick={() => delItem(i)} className="col-span-2 h-10 rounded-lg bg-destructive/10 text-destructive grid place-items-center hover:bg-destructive hover:text-destructive-foreground">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-3 items-center">
                <ImagePicker
                  size="sm"
                  value={it.imageUrl ?? null}
                  onChange={(url) => updItem(i, { imageUrl: url })}
                  label="صورة"
                />
                <div className="flex items-center gap-1">
                  <span className="text-[10px] font-bold text-muted-foreground">صوت:</span>
                  <AudioPicker
                    value={it.audioUrl ?? null}
                    onChange={(url) => updItem(i, { audioUrl: url })}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex gap-2">
        <button onClick={save} disabled={saving} className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center gap-2 disabled:opacity-50">
          <Save className="w-4 h-4" /> {saving ? "جاري الحفظ…" : "حفظ التغييرات"}
        </button>
        <button onClick={onClose} className="h-12 px-5 rounded-xl bg-card border border-border font-bold">إلغاء</button>
      </div>
    </ModalShell>
  );
}

function CreatorModal({ onClose }: { onClose: () => void }) {
  const [titleAr, setTitleAr] = useState("");
  const [titleEn, setTitleEn] = useState("");
  const [emoji, setEmoji] = useState("✨");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState<LevelTag>(1);
  const [bg, setBg] = useState("linear-gradient(135deg,#667eea 0%,#764ba2 100%)");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!titleAr.trim()) return;
    setSaving(true);
    try {
      const slug = "custom-" + Date.now();
      await addCategory({
        slug, titleAr, titleEn: titleEn || titleAr, emoji,
        description: description || titleAr,
        bg, gradient: "bg-gradient-hero", level, items: [],
      });
      onClose();
    } catch (e: any) {
      alert("خطأ: " + (e?.message ?? e));
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalShell onClose={onClose} title="إضافة قسم جديد">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Field label="الاسم بالعربي"><input value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className="input" autoFocus /></Field>
        <Field label="الاسم بالإنجليزي"><input value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className="input" /></Field>
        <Field label="الأيقونة"><input value={emoji} onChange={(e) => setEmoji(e.target.value)} className="input text-2xl text-center" /></Field>
        <Field label="المستوى">
          <select value={level} onChange={(e) => setLevel(Number(e.target.value) as LevelTag)} className="input">
            <option value={1}>المستوى الأول</option>
            <option value={2}>المستوى الثاني</option>
            <option value={3}>المستوى الثالث</option>
          </select>
        </Field>
        <Field label="الوصف" wide><input value={description} onChange={(e) => setDescription(e.target.value)} className="input" /></Field>
        <Field label="خلفية CSS" wide><input value={bg} onChange={(e) => setBg(e.target.value)} className="input text-xs" /></Field>
      </div>
      <div className="mt-3 h-20 rounded-xl border border-border" style={{ background: bg }} />
      <div className="mt-5 flex gap-2">
        <button onClick={save} disabled={saving} className="flex-1 h-12 rounded-xl bg-primary text-primary-foreground font-bold disabled:opacity-50">
          {saving ? "..." : "إنشاء القسم"}
        </button>
        <button onClick={onClose} className="h-12 px-5 rounded-xl bg-card border border-border font-bold">إلغاء</button>
      </div>
    </ModalShell>
  );
}

function ModalShell({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-3 sm:p-6 bg-black/50 backdrop-blur-sm" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-card border border-border rounded-3xl p-5 sm:p-6 shadow-pop">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-extrabold">{title}</h2>
          <button onClick={onClose} className="w-9 h-9 rounded-full bg-muted grid place-items-center"><X className="w-4 h-4" /></button>
        </div>
        {children}
      </div>
      <style>{`.input{height:2.6rem;padding:0 .8rem;border-radius:.7rem;border:1px solid var(--border);background:var(--background);width:100%;font-size:.9rem}`}</style>
    </div>
  );
}

function Field({ label, children, wide }: { label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <label className={`block ${wide ? "sm:col-span-2" : ""}`}>
      <div className="text-xs font-bold text-muted-foreground mb-1">{label}</div>
      {children}
    </label>
  );
}

function PaymentSettingsPanel() {
  const { settings, loading } = useSiteSettings();
  const [enabled, setEnabled] = useState(settings.subscription_enabled);
  const [price, setPrice] = useState(settings.subscription_price);
  const [currency, setCurrency] = useState(settings.subscription_currency);
  const [payPhone, setPayPhone] = useState(settings.payment_phone);
  const [waPhone, setWaPhone] = useState(settings.whatsapp_phone);
  const [offerTitle, setOfferTitle] = useState(settings.subscription_offer_title);
  const [offerText, setOfferText] = useState(settings.subscription_offer_text);
  const [instructions, setInstructions] = useState(settings.subscription_instructions);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setEnabled(settings.subscription_enabled);
    setPrice(settings.subscription_price);
    setCurrency(settings.subscription_currency);
    setPayPhone(settings.payment_phone);
    setWaPhone(settings.whatsapp_phone);
    setOfferTitle(settings.subscription_offer_title);
    setOfferText(settings.subscription_offer_text);
    setInstructions(settings.subscription_instructions);
  }, [settings]);

  const save = async () => {
    setSaving(true); setMsg("");
    try {
      await updateSiteSettings({
        subscription_enabled: enabled,
        subscription_price: Number(price) || 50,
        subscription_currency: currency.trim() || "EGP",
        payment_phone: payPhone.trim(),
        whatsapp_phone: waPhone.trim().replace(/[^\d]/g, ""),
        subscription_offer_title: offerTitle.trim(),
        subscription_offer_text: offerText.trim(),
        subscription_instructions: instructions.trim(),
      });
      setMsg("تم الحفظ ✓");
    } catch (e: any) { setMsg("خطأ: " + (e?.message ?? e)); }
    finally { setSaving(false); setTimeout(() => setMsg(""), 2500); }
  };

  return (
    <section className="mb-6 bg-card border border-border rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 grid place-items-center"><Wallet className="w-4 h-4" /></div>
        <div>
          <div className="font-extrabold">إعدادات الاشتراك والدفع</div>
          <div className="text-[11px] text-muted-foreground">السعر، رقم التحويل، رقم واتساب الاستلام، ونصوص العرض</div>
        </div>
        {msg && <div className="ms-auto text-xs font-bold text-primary">{msg}</div>}
      </div>

      <div className="flex items-center gap-3 p-3 rounded-xl bg-background border border-border mb-3">
        <div className="flex-1">
          <div className="font-bold text-sm">تفعيل نظام الاشتراك المدفوع</div>
          <div className="text-[11px] text-muted-foreground">عند الإطفاء يدخل كل المستخدمين مجانًا.</div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" checked={enabled} onChange={(e) => setEnabled(e.target.checked)} className="sr-only peer" />
          <div className="w-11 h-6 bg-muted peer-checked:bg-primary rounded-full transition-all relative after:content-[''] after:absolute after:top-0.5 after:start-0.5 after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-5 rtl:peer-checked:after:-translate-x-5"></div>
        </label>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <label className="block">
          <div className="text-xs font-bold text-muted-foreground mb-1">السعر</div>
          <input type="number" min={1} value={price} onChange={(e) => setPrice(Number(e.target.value))} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
        </label>
        <label className="block">
          <div className="text-xs font-bold text-muted-foreground mb-1">العملة</div>
          <input value={currency} onChange={(e) => setCurrency(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
        </label>
        <div />
        <label className="block sm:col-span-1">
          <div className="text-xs font-bold text-muted-foreground mb-1 flex items-center gap-1"><Phone className="w-3 h-3" /> رقم التحويل (المحفظة)</div>
          <input value={payPhone} onChange={(e) => setPayPhone(e.target.value)} dir="ltr" className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono" />
        </label>
        <label className="block sm:col-span-2">
          <div className="text-xs font-bold text-muted-foreground mb-1 flex items-center gap-1"><MessageCircle className="w-3 h-3" /> رقم واتساب الاستلام (بصيغة دولية بدون +)</div>
          <input value={waPhone} onChange={(e) => setWaPhone(e.target.value)} dir="ltr" placeholder="201001234567" className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm font-mono" />
        </label>
        <label className="block sm:col-span-3">
          <div className="text-xs font-bold text-muted-foreground mb-1">عنوان العرض</div>
          <input value={offerTitle} onChange={(e) => setOfferTitle(e.target.value)} className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm" />
        </label>
        <label className="block sm:col-span-3">
          <div className="text-xs font-bold text-muted-foreground mb-1">وصف العرض</div>
          <textarea value={offerText} onChange={(e) => setOfferText(e.target.value)} rows={2} className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm resize-none" />
        </label>
        <label className="block sm:col-span-3">
          <div className="text-xs font-bold text-muted-foreground mb-1">تعليمات الدفع للمستخدم</div>
          <textarea value={instructions} onChange={(e) => setInstructions(e.target.value)} rows={2} className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm resize-none" />
        </label>
      </div>

      <button onClick={save} disabled={saving || loading} className="mt-3 h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50">
        <Save className="w-4 h-4" /> حفظ إعدادات الدفع
      </button>
    </section>
  );
}

function SubscriptionRequestsPanel() {
  const { items, loading } = usePendingRequests();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [busy, setBusy] = useState<string | null>(null);

  const pendingCount = items.filter((i) => i.status === "pending").length;
  const activeCount = items.filter((i) => i.status === "approved" && i.expires_at && new Date(i.expires_at) > new Date()).length;
  const shown = items.filter((i) => filter === "all" || i.status === filter);

  const act = async (fn: () => Promise<void>, id: string, successMsg: string) => {
    setBusy(id);
    try {
      await fn();
      toast.success(successMsg);
    } catch (e: any) {
      toast.error(e?.message ?? String(e));
    } finally {
      setBusy(null);
    }
  };

  return (
    <section className="mb-6 bg-card border border-border rounded-2xl p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <div className="w-9 h-9 rounded-xl bg-primary/10 text-primary grid place-items-center"><Wallet className="w-4 h-4" /></div>
        <div>
          <div className="font-extrabold">طلبات الاشتراك</div>
          <div className="text-[11px] text-muted-foreground">قبول أو رفض طلبات الدفع. الموافقة تفعّل الاشتراك تلقائيًا لمدة 30 يوم.</div>
        </div>
        <div className="ms-auto flex items-center gap-2 text-[11px]">
          <span className="px-2 py-1 rounded-full bg-amber-500/10 text-amber-700 font-bold">قيد المراجعة: {pendingCount}</span>
          <span className="px-2 py-1 rounded-full bg-emerald-500/10 text-emerald-700 font-bold">مفعّلة: {activeCount}</span>
        </div>
      </div>

      <div className="flex gap-1.5 mb-3 overflow-x-auto">
        {(["pending", "approved", "rejected", "all"] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`h-9 px-3 rounded-lg text-xs font-bold whitespace-nowrap border ${filter === s ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border hover:bg-muted"}`}
          >
            {s === "pending" ? "قيد المراجعة" : s === "approved" ? "مفعّلة" : s === "rejected" ? "مرفوضة" : "الكل"}
          </button>
        ))}
      </div>

      {loading && <div className="text-xs text-muted-foreground text-center py-6">جاري التحميل…</div>}
      {!loading && shown.length === 0 && (
        <div className="text-xs text-muted-foreground text-center py-8 border border-dashed border-border rounded-xl">
          لا توجد طلبات في هذه الحالة.
        </div>
      )}

      <div className="space-y-2">
        {shown.map((r) => (
          <RequestRow key={r.id} r={r} busy={busy === r.id}
            onApprove={() => act(() => approveSubscriptionRequest(r.id), r.id, "تم قبول الاشتراك وتفعيله لمدة 30 يوم ✅")}
            onReject={() => act(() => rejectSubscriptionRequest(r.id), r.id, "تم رفض طلب الاشتراك ❌")}
            onDelete={() => { if (confirm("حذف الطلب نهائيًا؟")) act(() => deleteSubscriptionRequest(r.id), r.id, "تم حذف الطلب 🗑️"); }}
          />
        ))}
      </div>
    </section>
  );
}

function RequestRow({ r, busy, onApprove, onReject, onDelete }: {
  r: SubscriptionRequest; busy: boolean;
  onApprove: () => void; onReject: () => void; onDelete: () => void;
}) {
  const isActive = r.status === "approved" && r.expires_at && new Date(r.expires_at) > new Date();
  const isExpired = r.status === "approved" && r.expires_at && new Date(r.expires_at) <= new Date();
  return (
    <div className="rounded-2xl border border-border bg-background/40 p-3 flex flex-col sm:flex-row gap-3">
      <div className="shrink-0">
        {r.screenshot_url ? (
          <a href={r.screenshot_url} target="_blank" rel="noopener noreferrer" className="block w-20 h-20 rounded-xl overflow-hidden border border-border hover:ring-2 hover:ring-primary">
            <img src={r.screenshot_url} alt="إيصال" className="w-full h-full object-cover" />
          </a>
        ) : (
          <div className="w-20 h-20 rounded-xl border border-dashed border-border grid place-items-center text-muted-foreground bg-card">
            <ImageIcon className="w-5 h-5" />
          </div>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <div className="font-extrabold">{r.profile_name ?? "—"}</div>
          <StatusBadge status={r.status} active={!!isActive} expired={!!isExpired} />
          <div className="text-[11px] text-muted-foreground ms-auto">{new Date(r.created_at).toLocaleString("ar-EG")}</div>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
          <span className="font-mono" dir="ltr">📱 {r.phone}</span>
          <span>💰 {r.amount} ج.م</span>
          {r.expires_at && (
            <span>⏳ {isActive ? "ينتهي" : "انتهى"} {new Date(r.expires_at).toLocaleDateString("ar-EG")}</span>
          )}
          {r.screenshot_url && (
            <a href={r.screenshot_url} target="_blank" rel="noopener noreferrer" className="text-primary inline-flex items-center gap-1 hover:underline">
              <ExternalLink className="w-3 h-3" /> فتح الإيصال
            </a>
          )}
        </div>
        {r.note && <div className="mt-1 text-[11px] text-muted-foreground">📝 {r.note}</div>}
      </div>

      <div className="flex sm:flex-col gap-1.5 shrink-0">
        {r.status !== "approved" && (
          <button onClick={onApprove} disabled={busy} className="h-9 px-3 rounded-lg bg-emerald-500 text-white text-xs font-bold inline-flex items-center gap-1 hover:bg-emerald-600 disabled:opacity-50">
            <CheckCircle2 className="w-3.5 h-3.5" /> قبول
          </button>
        )}
        {r.status !== "rejected" && (
          <button onClick={onReject} disabled={busy} className="h-9 px-3 rounded-lg bg-card border border-border text-xs font-bold hover:bg-destructive hover:text-destructive-foreground inline-flex items-center gap-1 disabled:opacity-50">
            <XCircle className="w-3.5 h-3.5" /> رفض
          </button>
        )}
        <button onClick={onDelete} disabled={busy} className="h-9 px-3 rounded-lg bg-card border border-border text-xs hover:bg-muted inline-flex items-center gap-1 disabled:opacity-50">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

function StatusBadge({ status, active, expired }: { status: string; active: boolean; expired: boolean }) {
  if (status === "pending") return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 inline-flex items-center gap-1"><Clock className="w-3 h-3" /> قيد المراجعة</span>;
  if (status === "rejected") return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-destructive/15 text-destructive inline-flex items-center gap-1"><XCircle className="w-3 h-3" /> مرفوض</span>;
  if (active) return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 inline-flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> مفعّل</span>;
  if (expired) return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted text-muted-foreground inline-flex items-center gap-1"><Clock className="w-3 h-3" /> منتهٍ</span>;
  return <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-muted">{status}</span>;
}


function TestimonialsPanel() {
  const { settings, loading } = useSiteSettings();
  const [items, setItems] = useState(settings.testimonials);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setItems(settings.testimonials);
  }, [settings.testimonials]);

  const update = (i: number, key: "name" | "role" | "text", value: string) => {
    setItems((prev) => prev.map((t, idx) => (idx === i ? { ...t, [key]: value } : t)));
  };
  const remove = (i: number) => setItems((prev) => prev.filter((_, idx) => idx !== i));
  const add = () => setItems((prev) => [...prev, { name: "", role: "", text: "" }]);

  const save = async () => {
    setSaving(true); setMsg("");
    try {
      const cleaned = items
        .map((t) => ({ name: t.name.trim(), role: t.role.trim(), text: t.text.trim() }))
        .filter((t) => t.name && t.text);
      await updateSiteSettings({ testimonials: cleaned });
      setMsg("تم الحفظ ✓");
    } catch (e: any) { setMsg("خطأ: " + (e?.message ?? e)); }
    finally { setSaving(false); setTimeout(() => setMsg(""), 2500); }
  };

  return (
    <section className="mb-6 bg-card border border-border rounded-2xl p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 grid place-items-center">⭐</div>
        <div>
          <div className="font-extrabold">آراء الأمهات</div>
          <div className="text-[11px] text-muted-foreground">تظهر في صفحة الاشتراك. يمكنك إضافة وتعديل وحذف الآراء.</div>
        </div>
        {msg && <div className="ms-auto text-xs font-bold text-primary">{msg}</div>}
      </div>

      <div className="space-y-3">
        {items.map((t, i) => (
          <div key={i} className="rounded-xl border border-border bg-background p-3 space-y-2">
            <div className="grid sm:grid-cols-2 gap-2">
              <input
                value={t.name}
                onChange={(e) => update(i, "name", e.target.value)}
                placeholder="الاسم (مثال: أم يوسف)"
                className="h-10 px-3 rounded-lg border border-border bg-card text-sm"
              />
              <input
                value={t.role}
                onChange={(e) => update(i, "role", e.target.value)}
                placeholder="المدينة أو الوصف (مثال: القاهرة)"
                className="h-10 px-3 rounded-lg border border-border bg-card text-sm"
              />
            </div>
            <textarea
              value={t.text}
              onChange={(e) => update(i, "text", e.target.value)}
              placeholder="نص الرأي…"
              rows={2}
              className="w-full px-3 py-2 rounded-lg border border-border bg-card text-sm resize-none"
            />
            <div className="flex justify-end">
              <button
                onClick={() => remove(i)}
                className="h-8 px-3 rounded-lg bg-card border border-border text-xs hover:bg-destructive hover:text-destructive-foreground inline-flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> حذف
              </button>
            </div>
          </div>
        ))}
        {items.length === 0 && (
          <div className="text-xs text-muted-foreground text-center py-6 border border-dashed border-border rounded-xl">
            لا توجد آراء — أضف أول رأي.
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 mt-3">
        <button onClick={add} className="h-10 px-4 rounded-xl bg-card border border-border text-sm font-bold inline-flex items-center gap-2 hover:bg-muted">
          <Plus className="w-4 h-4" /> إضافة رأي جديد
        </button>
        <button onClick={save} disabled={saving || loading} className="h-10 px-5 rounded-xl bg-primary text-primary-foreground text-sm font-bold inline-flex items-center gap-2 disabled:opacity-50">
          <Save className="w-4 h-4" /> حفظ الآراء
        </button>
      </div>
    </section>
  );
}
