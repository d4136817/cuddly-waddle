
-- Subscription settings on site_settings
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS subscription_enabled boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS subscription_price integer NOT NULL DEFAULT 50,
  ADD COLUMN IF NOT EXISTS subscription_currency text NOT NULL DEFAULT 'EGP',
  ADD COLUMN IF NOT EXISTS payment_phone text NOT NULL DEFAULT '01000000000',
  ADD COLUMN IF NOT EXISTS whatsapp_phone text NOT NULL DEFAULT '201000000000',
  ADD COLUMN IF NOT EXISTS subscription_offer_title text NOT NULL DEFAULT 'اشتراك شهري بـ 50 جنيه فقط',
  ADD COLUMN IF NOT EXISTS subscription_offer_text text NOT NULL DEFAULT 'افتح كل ميزات منصة تَكَلَّم لطفلك لمدة 30 يومًا كاملة — جلسات تخاطب احترافية، ألعاب ذاكرة، تدريب نطق، شهادات وإنجازات — كل ذلك بأقل من سعر فنجان قهوة.',
  ADD COLUMN IF NOT EXISTS subscription_instructions text NOT NULL DEFAULT 'حوّل المبلغ عن طريق فودافون كاش / إنستا باي إلى الرقم الموضح، التقط صورة لإيصال التحويل، ثم أرسلها عبر واتساب بضغطة واحدة لتفعيل اشتراكك خلال دقائق.';

-- Subscription requests
CREATE TABLE IF NOT EXISTS public.subscription_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  phone text NOT NULL,
  profile_name text,
  amount integer NOT NULL DEFAULT 50,
  screenshot_url text,
  note text,
  status text NOT NULL DEFAULT 'pending', -- pending | approved | rejected
  expires_at timestamptz,
  approved_at timestamptz,
  rejected_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS subscription_requests_phone_idx ON public.subscription_requests (phone);
CREATE INDEX IF NOT EXISTS subscription_requests_status_idx ON public.subscription_requests (status);

GRANT SELECT, INSERT, UPDATE ON public.subscription_requests TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_requests TO authenticated;
GRANT ALL ON public.subscription_requests TO service_role;

ALTER TABLE public.subscription_requests ENABLE ROW LEVEL SECURITY;

-- Anyone can create a request (anonymous users submitting payment)
CREATE POLICY "anyone can create subscription requests"
  ON public.subscription_requests FOR INSERT TO anon, authenticated
  WITH CHECK (true);

-- Anyone can read requests (needed to check own subscription by phone; phone numbers are not highly sensitive here)
CREATE POLICY "anyone can read subscription requests"
  ON public.subscription_requests FOR SELECT TO anon, authenticated
  USING (true);

-- Only admins can update/delete (approve/reject)
CREATE POLICY "admins manage subscription requests"
  ON public.subscription_requests FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "admins delete subscription requests"
  ON public.subscription_requests FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE TRIGGER trg_subscription_requests_updated
  BEFORE UPDATE ON public.subscription_requests
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
