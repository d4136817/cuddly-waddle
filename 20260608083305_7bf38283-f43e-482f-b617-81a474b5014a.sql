ALTER TABLE public.site_settings
ADD COLUMN IF NOT EXISTS testimonials jsonb NOT NULL DEFAULT '[
  {"name":"أم يوسف","role":"القاهرة","text":"ابني يوسف بدأ ينطق كلمات جديدة كل يوم. البرنامج غيّر حياتنا فعلًا."},
  {"name":"أم ملك","role":"الإسكندرية","text":"الإشراف من الأخصائية مطمئن جدًا، وملك أصبحت تتفاعل أكثر مع التدريبات."},
  {"name":"أم حمزة","role":"الجيزة","text":"أفضل 50 جنيه أنفقتها في حياتي. حمزة تحسّن خلال أسبوعين فقط."}
]'::jsonb;