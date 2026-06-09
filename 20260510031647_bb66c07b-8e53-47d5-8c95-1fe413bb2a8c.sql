-- Allow anon + authenticated to execute has_role (needed by RLS policies on categories/items)
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO anon, authenticated;

-- Public function: returns true if any admin exists in the system
CREATE OR REPLACE FUNCTION public.admin_exists()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin'::public.app_role)
$$;

GRANT EXECUTE ON FUNCTION public.admin_exists() TO anon, authenticated;