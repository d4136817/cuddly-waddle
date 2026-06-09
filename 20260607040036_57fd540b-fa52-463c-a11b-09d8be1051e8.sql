GRANT SELECT, INSERT, UPDATE, DELETE ON public.subscription_requests TO authenticated;
GRANT SELECT, INSERT ON public.subscription_requests TO anon;
GRANT ALL ON public.subscription_requests TO service_role;