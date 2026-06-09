
-- Add image_url + audio_url to categories
ALTER TABLE public.categories
  ADD COLUMN IF NOT EXISTS image_url text,
  ADD COLUMN IF NOT EXISTS audio_url text;

-- Add audio_url to items (image_url already exists)
ALTER TABLE public.items
  ADD COLUMN IF NOT EXISTS audio_url text;

-- Public media bucket for category/item images + custom voice recordings
INSERT INTO storage.buckets (id, name, public)
VALUES ('media', 'media', true)
ON CONFLICT (id) DO UPDATE SET public = true;

-- Anyone can read media (public bucket)
DROP POLICY IF EXISTS "Public read media" ON storage.objects;
CREATE POLICY "Public read media" ON storage.objects
  FOR SELECT USING (bucket_id = 'media');

-- Only admins can write/update/delete media
DROP POLICY IF EXISTS "Admins write media" ON storage.objects;
CREATE POLICY "Admins write media" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'media' AND private.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins update media" ON storage.objects;
CREATE POLICY "Admins update media" ON storage.objects
  FOR UPDATE USING (bucket_id = 'media' AND private.has_role(auth.uid(), 'admin'::app_role));

DROP POLICY IF EXISTS "Admins delete media" ON storage.objects;
CREATE POLICY "Admins delete media" ON storage.objects
  FOR DELETE USING (bucket_id = 'media' AND private.has_role(auth.uid(), 'admin'::app_role));
