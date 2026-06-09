
CREATE TABLE public.user_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  role text NOT NULL DEFAULT '',
  text text NOT NULL,
  rating int NOT NULL DEFAULT 5,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.user_reviews TO anon, authenticated;
GRANT ALL ON public.user_reviews TO service_role;

ALTER TABLE public.user_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read reviews" ON public.user_reviews FOR SELECT USING (true);
CREATE POLICY "Anyone can insert reviews" ON public.user_reviews
  FOR INSERT WITH CHECK (
    length(trim(name)) BETWEEN 1 AND 80
    AND length(trim(text)) BETWEEN 3 AND 600
    AND rating BETWEEN 1 AND 5
  );
CREATE POLICY "Admins can delete reviews" ON public.user_reviews
  FOR DELETE USING (public.has_role(auth.uid(), 'admin'));
