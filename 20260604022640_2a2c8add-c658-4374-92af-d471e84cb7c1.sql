
ALTER TABLE public.site_settings
  ADD COLUMN IF NOT EXISTS specialist_name text NOT NULL DEFAULT 'سارة أيمن علي إسماعيل',
  ADD COLUMN IF NOT EXISTS specialist_title text NOT NULL DEFAULT 'أخصائية تربية خاصة وصحة نفسية وتخاطب',
  ADD COLUMN IF NOT EXISTS specialist_portrait_url text,
  ADD COLUMN IF NOT EXISTS welcome_badge text NOT NULL DEFAULT 'برنامج تخاطب وتربية خاصة — مبني على أُسس علمية',
  ADD COLUMN IF NOT EXISTS welcome_subtitle text NOT NULL DEFAULT 'رحلة احترافية لتنمية مهارات النطق والتواصل لدى طفلك — بإشراف مباشر من أخصائية التربية الخاصة والصحة النفسية والتخاطب.',
  ADD COLUMN IF NOT EXISTS credentials jsonb NOT NULL DEFAULT '[
    "ليسانس آداب — قسم اجتماع، جامعة دمنهور",
    "الدبلومة العامة في التربية",
    "الدبلومة المهنية في التربية الخاصة",
    "الدبلومة الخاصة في الصحة النفسية",
    "باحثة ماجستير في الصحة النفسية",
    "دورة التخاطب — كلية التربية، جامعة دمنهور",
    "دبلومة تأهيل معتمدة من التضامن الاجتماعي",
    "شهادات معتمدة من المجلس القومي للمرأة",
    "عضوة وحدة التضامن الاجتماعي — جامعة دمنهور",
    "مسؤولة لجنة ذوي الهمم — مركز المحمودية"
  ]'::jsonb;
