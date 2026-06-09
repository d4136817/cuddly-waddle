ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS subscription_cta_label TEXT NOT NULL DEFAULT 'ابدأ الاشتراك الآن',
  ADD COLUMN IF NOT EXISTS subscription_payment_methods TEXT NOT NULL DEFAULT 'فودافون كاش • إنستا باي',
  ADD COLUMN IF NOT EXISTS subscription_footer_note TEXT NOT NULL DEFAULT 'هل لديك اشتراك فعّال بالفعل؟ أدخل نفس رقم هاتفك في الخطوة الثانية وسيتم التعرّف على اشتراكك تلقائيًا.';