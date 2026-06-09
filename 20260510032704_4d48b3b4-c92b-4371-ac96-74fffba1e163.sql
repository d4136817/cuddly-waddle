CREATE TABLE public.site_settings (
  id text PRIMARY KEY DEFAULT 'main',
  site_name text NOT NULL DEFAULT 'تَكَلَّم',
  welcome_message text NOT NULL DEFAULT 'مرحباً بك في رحلة التخاطب',
  broadcast text,
  broadcast_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view site settings" ON public.site_settings FOR SELECT USING (true);
CREATE POLICY "Admins can update site settings" ON public.site_settings FOR UPDATE USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can insert site settings" ON public.site_settings FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.site_settings (id) VALUES ('main') ON CONFLICT DO NOTHING;

ALTER PUBLICATION supabase_realtime ADD TABLE public.site_settings;