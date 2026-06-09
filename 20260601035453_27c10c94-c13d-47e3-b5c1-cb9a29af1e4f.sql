-- Ensure pgcrypto for crypt/gen_salt
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Make sure base site_settings row exists
INSERT INTO public.site_settings (id) VALUES ('main')
ON CONFLICT (id) DO NOTHING;

-- Create fixed admin user if missing, and grant admin role
DO $$
DECLARE
  v_uid uuid;
BEGIN
  SELECT id INTO v_uid FROM auth.users WHERE email = 'admin@takallam.app';
  IF v_uid IS NULL THEN
    v_uid := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password,
      email_confirmed_at, created_at, updated_at,
      raw_app_meta_data, raw_user_meta_data,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
      'admin@takallam.app', crypt('771977', gen_salt('bf')),
      now(), now(), now(),
      '{"provider":"email","providers":["email"]}'::jsonb, '{}'::jsonb,
      '', '', '', ''
    );
    INSERT INTO auth.identities (
      id, user_id, identity_data, provider, provider_id,
      last_sign_in_at, created_at, updated_at
    ) VALUES (
      gen_random_uuid(), v_uid,
      jsonb_build_object('sub', v_uid::text, 'email', 'admin@takallam.app'),
      'email', v_uid::text,
      now(), now(), now()
    );
  ELSE
    -- Keep password in sync in case it was changed
    UPDATE auth.users
       SET encrypted_password = crypt('771977', gen_salt('bf')),
           email_confirmed_at = COALESCE(email_confirmed_at, now()),
           updated_at = now()
     WHERE id = v_uid;
  END IF;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_uid, 'admin'::public.app_role)
  ON CONFLICT DO NOTHING;
END $$;

-- Hide legacy bottom launcher (gear moves to top bar via client-side gate)
UPDATE public.site_settings SET admin_launcher_hidden = true WHERE id = 'main';
