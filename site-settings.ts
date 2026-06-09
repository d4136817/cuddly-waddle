import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

export interface Testimonial {
  name: string;
  role: string;
  text: string;
}

export interface SiteSettings {
  site_name: string;
  welcome_message: string;
  hero_description: string;
  footer_text: string;
  broadcast: string | null;
  broadcast_at: string | null;
  admin_launcher_hidden: boolean;
  specialist_name: string;
  specialist_title: string;
  specialist_portrait_url: string | null;
  welcome_badge: string;
  welcome_subtitle: string;
  credentials: string[];
  // Subscription
  subscription_enabled: boolean;
  subscription_price: number;
  subscription_currency: string;
  payment_phone: string;
  whatsapp_phone: string;
  subscription_offer_title: string;
  subscription_offer_text: string;
  subscription_instructions: string;
  subscription_cta_label: string;
  subscription_payment_methods: string;
  subscription_footer_note: string;
  testimonials: Testimonial[];
}

const DEFAULTS: SiteSettings = {
  site_name: "تَكَلَّم",
  welcome_message: "مرحباً بك في رحلة التخاطب",
  hero_description: "اختر القسم المناسب، استمع للنطق الصحيح، ثم كرر الكلمة خطوة بخطوة.",
  footer_text: "برنامج تخاطب متخصص — إعداد وإشراف أ/ سارة أيمن علي إسماعيل",
  broadcast: null,
  broadcast_at: null,
  admin_launcher_hidden: false,
  specialist_name: "سارة أيمن علي إسماعيل",
  specialist_title: "أخصائية تربية خاصة وصحة نفسية وتخاطب",
  specialist_portrait_url: null,
  welcome_badge: "برنامج تخاطب وتربية خاصة — مبني على أُسس علمية",
  welcome_subtitle:
    "رحلة احترافية لتنمية مهارات النطق والتواصل لدى طفلك — بإشراف مباشر من أخصائية التربية الخاصة والصحة النفسية والتخاطب.",
  credentials: [],
  subscription_enabled: true,
  subscription_price: 50,
  subscription_currency: "EGP",
  payment_phone: "01000000000",
  whatsapp_phone: "201000000000",
  subscription_offer_title: "العضوية الشهرية — 50 جنيه فقط",
  subscription_offer_text:
    "اشترك في منصة تَكَلَّم واحصل على وصول كامل لمدة 30 يومًا إلى مكتبة التدريبات، جلسات النطق التفاعلية، ألعاب الذكاء، الإنجازات والشهادات الرسمية — تحت إشراف مباشر من أخصائية تخاطب معتمدة. باقة واحدة، سعر واحد، بدون أي رسوم خفية.",
  subscription_instructions:
    "خطوات الدفع: 1) حوّل المبلغ عبر فودافون كاش أو إنستا باي على الرقم الموضح. 2) التقط صورة واضحة لإيصال التحويل. 3) أدخل رقمك وارفع الإيصال ثم أرسل عبر واتساب — وسيتم تفعيل اشتراكك خلال دقائق بعد مراجعة الإدارة.",
  subscription_cta_label: "ابدأ الاشتراك الآن",
  subscription_payment_methods: "فودافون كاش • إنستا باي",
  subscription_footer_note:
    "هل لديك اشتراك فعّال بالفعل؟ أدخل نفس رقم هاتفك في الخطوة الثانية وسيتم التعرّف على اشتراكك تلقائيًا.",
  testimonials: [
    { name: "أم يوسف", role: "القاهرة", text: "ابني يوسف بدأ ينطق كلمات جديدة كل يوم. البرنامج غيّر حياتنا فعلًا." },
    { name: "أم ملك", role: "الإسكندرية", text: "الإشراف من الأخصائية مطمئن جدًا، وملك أصبحت تتفاعل أكثر مع التدريبات." },
    { name: "أم حمزة", role: "الجيزة", text: "أفضل 50 جنيه أنفقتها في حياتي. حمزة تحسّن خلال أسبوعين فقط." },
  ],
};

const COLS =
  "site_name,welcome_message,hero_description,footer_text,broadcast,broadcast_at,admin_launcher_hidden,specialist_name,specialist_title,specialist_portrait_url,welcome_badge,welcome_subtitle,credentials,subscription_enabled,subscription_price,subscription_currency,payment_phone,whatsapp_phone,subscription_offer_title,subscription_offer_text,subscription_instructions,subscription_cta_label,subscription_payment_methods,subscription_footer_note,testimonials";

export function useSiteSettings() {
  const [settings, setSettings] = useState<SiteSettings>(DEFAULTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const load = async () => {
      const { data } = await supabase
        .from("site_settings")
        .select(COLS)
        .eq("id", "main")
        .maybeSingle();
      if (active && data) {
        const row = data as any;
        setSettings({
          ...DEFAULTS,
          ...row,
          credentials: Array.isArray(row.credentials) ? row.credentials : [],
          testimonials: Array.isArray(row.testimonials) ? row.testimonials : DEFAULTS.testimonials,
        });
      }
      if (active) setLoading(false);
    };
    load();
    const ch = supabase
      .channel(`site-settings-watch-${Math.random().toString(36).slice(2)}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "site_settings" },
        () => load()
      )
      .subscribe();
    return () => {
      active = false;
      supabase.removeChannel(ch);
    };
  }, []);

  return { settings, loading };
}

export async function updateSiteSettings(patch: Partial<SiteSettings>) {
  const { error } = await supabase
    .from("site_settings")
    .update({ ...patch, updated_at: new Date().toISOString() } as any)
    .eq("id", "main");
  if (error) throw error;
}

export async function sendBroadcast(message: string) {
  await updateSiteSettings({
    broadcast: message,
    broadcast_at: new Date().toISOString(),
  });
}
