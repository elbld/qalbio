BEGIN;
CREATE TABLE IF NOT EXISTS public.qalbio_ads (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 150),
 placement text NOT NULL CHECK (placement IN ('home','article','sidebar','cards')),
 image_url text NOT NULL CHECK (image_url LIKE 'https://zuvacdzcqvtbtyvzipvj.supabase.co/storage/v1/object/public/qalbio-media/%'),
 target_url text NOT NULL CHECK (target_url ~ '^https://[^[:space:]]+$'),
 enabled boolean NOT NULL DEFAULT false,
 starts_at timestamptz NOT NULL DEFAULT now(),
 ends_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 CHECK (ends_at IS NULL OR ends_at > starts_at)
);
CREATE TABLE IF NOT EXISTS public.qalbio_adsense_settings (
 id integer PRIMARY KEY CHECK(id=1),
 publisher text NOT NULL DEFAULT '' CHECK(publisher='' OR publisher ~ '^ca-pub-[0-9]{16}$'),
 home_unit text NOT NULL DEFAULT '' CHECK(home_unit ~ '^[0-9]*$'),
 article_unit text NOT NULL DEFAULT '' CHECK(article_unit ~ '^[0-9]*$'),
 sidebar_unit text NOT NULL DEFAULT '' CHECK(sidebar_unit ~ '^[0-9]*$')
);
INSERT INTO public.qalbio_adsense_settings(id) VALUES(1) ON CONFLICT DO NOTHING;
ALTER TABLE public.qalbio_ads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.qalbio_adsense_settings ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.qalbio_ads, public.qalbio_adsense_settings FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.qalbio_ads TO authenticated;
GRANT SELECT, UPDATE ON public.qalbio_adsense_settings TO authenticated;
DROP POLICY IF EXISTS qalbio_ads_admin ON public.qalbio_ads;
CREATE POLICY qalbio_ads_admin ON public.qalbio_ads FOR ALL TO authenticated USING (public.qalbio_is_admin()) WITH CHECK (public.qalbio_is_admin());
DROP POLICY IF EXISTS qalbio_adsense_admin ON public.qalbio_adsense_settings;
CREATE POLICY qalbio_adsense_admin ON public.qalbio_adsense_settings FOR ALL TO authenticated USING (public.qalbio_is_admin()) WITH CHECK (public.qalbio_is_admin());
CREATE OR REPLACE FUNCTION public.qalbio_active_ads_v331()
RETURNS TABLE(id uuid,title text,placement text,image_url text,target_url text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$
 SELECT a.id,a.title,a.placement,a.image_url,a.target_url FROM public.qalbio_ads a
 WHERE a.enabled AND a.starts_at <= now() AND (a.ends_at IS NULL OR a.ends_at > now())
 ORDER BY a.created_at DESC LIMIT 100;
$$;
REVOKE ALL ON FUNCTION public.qalbio_active_ads_v331() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.qalbio_active_ads_v331() TO anon,authenticated;
COMMIT;
SELECT relname, relrowsecurity FROM pg_class WHERE oid IN ('public.qalbio_ads'::regclass,'public.qalbio_adsense_settings'::regclass);
