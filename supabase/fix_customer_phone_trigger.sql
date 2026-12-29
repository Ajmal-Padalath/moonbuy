-- ============================================================================
-- Moonbuy (Shine Heaven) - Fix Customer Phone Number Sync on Auth Signup
-- Run this in Supabase Dashboard -> SQL Editor
-- ============================================================================

-- 1. Ensure public.customers allows client upserts/updates (matching existing RLS style)
DROP POLICY IF EXISTS "Allow public select on customers" ON public.customers;
CREATE POLICY "Allow public select on customers" ON public.customers FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on customers" ON public.customers;
CREATE POLICY "Allow public insert on customers" ON public.customers FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on customers" ON public.customers;
CREATE POLICY "Allow public update on customers" ON public.customers FOR UPDATE USING (true);

-- 2. Update handle_new_user() to read phone from raw_user_meta_data->>'phone' as well as new.phone
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
DECLARE
    resolved_name TEXT;
    resolved_phone TEXT;
BEGIN
    resolved_name := COALESCE(
        NULLIF(TRIM(new.raw_user_meta_data->>'full_name'), ''),
        NULLIF(TRIM(new.raw_user_meta_data->>'name'), ''),
        split_part(new.email, '@', 1)
    );

    resolved_phone := NULLIF(TRIM(COALESCE(
        NULLIF(new.phone, ''),
        new.raw_user_meta_data->>'phone',
        new.raw_user_meta_data->>'phone_number',
        ''
    )), '');

    INSERT INTO public.customers (id, name, email, phone)
    VALUES (
        new.id,
        resolved_name,
        new.email,
        resolved_phone
    )
    ON CONFLICT (email) DO UPDATE SET
        name = COALESCE(NULLIF(TRIM(EXCLUDED.name), ''), public.customers.name),
        phone = COALESCE(NULLIF(TRIM(EXCLUDED.phone), ''), public.customers.phone),
        updated_at = timezone('utc'::text, now());

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Trigger on both INSERT and UPDATE of auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE OF raw_user_meta_data, phone ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 4. Backfill any existing public.customers rows with NULL phone from auth.users metadata or orders
UPDATE public.customers c
SET
    phone = NULLIF(TRIM(COALESCE(
        NULLIF(u.phone, ''),
        u.raw_user_meta_data->>'phone',
        u.raw_user_meta_data->>'phone_number',
        ''
    )), ''),
    updated_at = timezone('utc'::text, now())
FROM auth.users u
WHERE (c.id = u.id OR LOWER(c.email) = LOWER(u.email))
  AND (c.phone IS NULL OR TRIM(c.phone) = '')
  AND NULLIF(TRIM(COALESCE(
        NULLIF(u.phone, ''),
        u.raw_user_meta_data->>'phone',
        u.raw_user_meta_data->>'phone_number',
        ''
    )), '') IS NOT NULL;
