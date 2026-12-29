-- ============================================================================
-- Moonbuy (Shine Heaven) - Shipping Settings Migration
-- Run this in Supabase Dashboard -> SQL Editor
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.shipping_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    shipping_charge NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    label TEXT NOT NULL DEFAULT 'Shipping Charge',
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Seed default configuration row (idempotent)
INSERT INTO public.shipping_settings (id, shipping_charge, label, is_enabled)
VALUES ('default', 0.00, 'Shipping Charge', true)
ON CONFLICT (id) DO NOTHING;

-- Enable Row Level Security (RLS)
ALTER TABLE public.shipping_settings ENABLE ROW LEVEL SECURITY;

-- Policies (allow public read and admin/client updates matching existing schema)
DROP POLICY IF EXISTS "Allow public read on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public read on shipping_settings"
    ON public.shipping_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public insert on shipping_settings"
    ON public.shipping_settings FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public update on shipping_settings"
    ON public.shipping_settings FOR UPDATE USING (true);
