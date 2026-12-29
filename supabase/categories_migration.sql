-- ====================================================================
-- Moonbuy ECOMMERCE - CATEGORIES TABLE & SEED MIGRATION
-- Creates public.categories table, RLS policies, and seeds
-- default jewellery categories idempotently.
-- ====================================================================

-- 1. CREATE CATEGORIES TABLE
CREATE TABLE IF NOT EXISTS public.categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    image TEXT,
    display_order INTEGER DEFAULT 0,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. INDEXES
CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active ON public.categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_order ON public.categories(display_order ASC);

-- 3. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public select on categories" ON public.categories;
CREATE POLICY "Allow public select on categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on categories" ON public.categories;
CREATE POLICY "Allow public insert on categories" ON public.categories FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on categories" ON public.categories;
CREATE POLICY "Allow public update on categories" ON public.categories FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete on categories" ON public.categories;
CREATE POLICY "Allow public delete on categories" ON public.categories FOR DELETE USING (true);

-- 4. SEED DEFAULT CATEGORIES (IDEMPOTENT)
INSERT INTO public.categories (
    id, name, slug, description, image, display_order, is_active
) VALUES
(
    'necklaces',
    'Necklaces & Chokers',
    'necklaces',
    'Exquisite bridal & festival necklace sets, handcrafted with micro gold plating and CZ stones.',
    NULL,
    1,
    true
),
(
    'earrings',
    'Earrings & Jhumkas',
    'earrings',
    'Stunning drop earrings, chandelier statement pieces, and traditional jhumkas.',
    NULL,
    2,
    true
),
(
    'bracelets',
    'Bracelets & Bangles',
    'bracelets',
    'Intricately designed crystal charm bracelets and royal bangle sets.',
    NULL,
    3,
    true
),
(
    'rings',
    'Rings & Bands',
    'rings',
    'Statement cocktail rings and solitaire diamond-simulated bands.',
    NULL,
    4,
    true
),
(
    'anklets',
    'Anklets & Payals',
    'anklets',
    'Elegant multi-layered gold polish anklets with delicate charm accents.',
    NULL,
    5,
    true
),
(
    'gift-sets',
    'Gift Sets & Combos',
    'gift-sets',
    'Thoughtfully curated luxury imitation jewellery gift boxes for special occasions.',
    NULL,
    6,
    true
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    slug = EXCLUDED.slug,
    description = EXCLUDED.description,
    image = COALESCE(public.categories.image, EXCLUDED.image),
    display_order = EXCLUDED.display_order,
    is_active = EXCLUDED.is_active,
    updated_at = timezone('utc'::text, now());
