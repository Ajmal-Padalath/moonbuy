-- ====================================================================
-- Moonbuy ECOMMERCE - PRODUCTS TABLE & SEED MIGRATION
-- Safely creates products table, RLS policies, and migrates
-- all 8 existing jewellery items from static code to Supabase.
-- ====================================================================

-- 1. CREATE PRODUCTS TABLE
CREATE TABLE IF NOT EXISTS public.products (
    id TEXT PRIMARY KEY,
    slug TEXT UNIQUE NOT NULL,
    name TEXT NOT NULL,
    short_description TEXT,
    description TEXT,
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    offer_price NUMERIC(10, 2),
    category TEXT NOT NULL,
    image TEXT NOT NULL,
    images JSONB DEFAULT '[]'::jsonb,
    in_stock BOOLEAN DEFAULT true,
    stock_quantity INTEGER DEFAULT 10,
    is_featured BOOLEAN DEFAULT false,
    is_new_arrival BOOLEAN DEFAULT false,
    is_best_seller BOOLEAN DEFAULT false,
    sku TEXT,
    tags JSONB DEFAULT '[]'::jsonb,
    specifications JSONB DEFAULT '{}'::jsonb,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. CREATE INDEXES FOR FAST FILTERING AND SEARCH
CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

-- 3. ROW LEVEL SECURITY (RLS)
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

-- Allow public read access (customers & admin)
DROP POLICY IF EXISTS "Allow public select on products" ON public.products;
CREATE POLICY "Allow public select on products" ON public.products FOR SELECT USING (true);

-- Allow insert/update/delete on products
DROP POLICY IF EXISTS "Allow public insert on products" ON public.products;
CREATE POLICY "Allow public insert on products" ON public.products FOR INSERT WITH CHECK (true);

-- Allow updates on products
DROP POLICY IF EXISTS "Allow public update on products" ON public.products;
CREATE POLICY "Allow public update on products" ON public.products FOR UPDATE USING (true);

-- Allow delete on products
DROP POLICY IF EXISTS "Allow public delete on products" ON public.products;
CREATE POLICY "Allow public delete on products" ON public.products FOR DELETE USING (true);

-- Customer table RLS for admin reading
DROP POLICY IF EXISTS "Allow public select on customers" ON public.customers;
CREATE POLICY "Allow public select on customers" ON public.customers FOR SELECT USING (true);

-- 4. MIGRATE EXISTING 8 HARDCODED PRODUCTS SAFELY (IDEMPOTENT)
INSERT INTO public.products (
    id, slug, name, short_description, description, price, offer_price, category,
    image, images, in_stock, stock_quantity, is_featured, is_new_arrival, is_best_seller,
    sku, tags, specifications, is_active
) VALUES
(
    'necklace-001',
    'pearl-elegance-necklace',
    'Pearl Elegance Necklace Set',
    'Handcrafted artisan jewellery mirroring the weight and brilliance of solid gold.',
    'An exceptionally curated premium imitation jewellery piece inspired by royal heritage designs. Featuring a multi-layer rich 22K gold polish, anti-tarnish coating, skin-friendly alloys, and carefully set simulated pearls and CZ crystals.',
    1.00,
    NULL,
    'necklaces',
    '/product-necklace.png',
    '["/product-necklace.png"]'::jsonb,
    true,
    15,
    true,
    false,
    true,
    'SH-NECK-001',
    '["necklace", "pearl", "gold plated", "bridal"]'::jsonb,
    '{"Material": "Premium Copper-Brass Alloy", "Plating": "22K Micro Gold Plating", "Stones": "High-Grade CZ Stones & Glass Pearls", "Occasion": "Bridal, Festival, Cocktail, Casual Luxury", "Care": "Avoid direct contact with perfumes, sweat, and water. Store in airtight zip lock pouches."}'::jsonb,
    true
),
(
    'earring-001',
    'golden-drop-earrings',
    'Golden Drop Jhumka Earrings',
    'Lightweight, high-luster gold drop earrings for traditional and modern wear.',
    'Intricately sculpted golden drop earrings with fine micro-carvings and anti-tarnish protective coating. Ideal for lightweight daily wear or festive occasions.',
    899.00,
    NULL,
    'earrings',
    '/product-ring.png',
    '["/product-ring.png"]'::jsonb,
    true,
    25,
    true,
    false,
    true,
    'SH-EARR-001',
    '["earrings", "gold plated", "jhumka"]'::jsonb,
    '{"Material": "Skin-friendly Alloy", "Plating": "18K Micro Gold Polish", "Stones": "Simulated Crystals", "Weight": "18g per pair"}'::jsonb,
    true
),
(
    'bracelet-001',
    'crystal-charm-bracelet',
    'Crystal Charm Artisan Bracelet',
    'Sparkling CZ charm bracelet with adjustable sizing clasp.',
    'Features precision-cut cubic zirconia crystals clustered along a gold-plated link chain with an adjustable extender hook.',
    799.00,
    599.00,
    'bracelets',
    '/product-bracelet.png',
    '["/product-bracelet.png"]'::jsonb,
    true,
    18,
    true,
    true,
    false,
    'SH-BRAC-001',
    '["bracelet", "crystal", "gold"]'::jsonb,
    '{"Material": "Jewellery Brass", "Plating": "24K Micron Gold Plating", "Stones": "Swiss CZ Crystals"}'::jsonb,
    true
),
(
    'ring-001',
    'diamond-blossom-ring',
    'Diamond Blossom Cocktail Ring',
    'Statement cocktail ring styled with floral CZ diamond setting.',
    'A regal statement ring designed with a blooming floral motif studded with AAA grade simulated diamonds.',
    1099.00,
    899.00,
    'rings',
    '/product-ring.png',
    '["/product-ring.png"]'::jsonb,
    true,
    12,
    true,
    true,
    false,
    'SH-RING-001',
    '["ring", "diamond", "cocktail ring"]'::jsonb,
    '{"Material": "Copper Brass Alloy", "Plating": "Rose Gold & Rhodium Dual Tone", "Size": "Adjustable Band (Fits sizes 6 to 10)"}'::jsonb,
    true
),
(
    'anklet-001',
    'layered-gold-anklet',
    'Layered Gold Payal Anklet',
    'Dual-layered delicate anklet with tiny bell charm drops.',
    'Contemporary double-strand gold anklet with delicate dangling charm beads that softly chime upon motion.',
    649.00,
    499.00,
    'anklets',
    '/product-necklace.png',
    '["/product-necklace.png"]'::jsonb,
    true,
    20,
    false,
    true,
    false,
    'SH-ANKL-001',
    '["anklet", "payal", "gold"]'::jsonb,
    '{"Material": "Hypoallergenic Alloy", "Plating": "Gold Luster Lacquer Polish", "Length": "10 inches + 2 inch extension"}'::jsonb,
    true
),
(
    'gift-001',
    'royal-choker-gift-set',
    'Royal Choker & Earrings Combo Set',
    'Complete luxury bridal choker necklace and matching earrings set in velvet presentation box.',
    'Complete festive jewellery set including a heavy Kundan-style choker necklace, matching drop earrings, and a maang tikka, presented in a luxury velvet box.',
    2599.00,
    1899.00,
    'gift-sets',
    '/product-necklace.png',
    '["/product-necklace.png"]'::jsonb,
    true,
    8,
    false,
    true,
    true,
    'SH-GIFT-001',
    '["gift set", "choker", "bridal combo"]'::jsonb,
    '{"Set Includes": "1 Choker Necklace, 1 Pair Earrings, 1 Maang Tikka", "Plating": "22K Antique Matt Gold", "Stones": "High-Clarity Synthetic Kundan"}'::jsonb,
    true
),
(
    'necklace-002',
    'kundan-heritage-choker',
    'Kundan Heritage Craft Choker',
    'Hand-crafted antique gold polish choker set with emerald drops.',
    'Inspired by traditional Indian craft jewelry, this choker set features fine hand-engraved Kundan work accented by rich faux emerald drop stones.',
    3199.00,
    2499.00,
    'necklaces',
    '/product-necklace.png',
    '["/product-necklace.png"]'::jsonb,
    true,
    6,
    true,
    true,
    true,
    'SH-NECK-002',
    '["necklace", "choker", "kundan", "artisan"]'::jsonb,
    '{"Material": "High-Density Copper Alloy", "Plating": "22K Antique Gold Polish", "Stones": "AAA Kundan & Simulated Emeralds"}'::jsonb,
    true
),
(
    'bracelet-002',
    'meenakari-bangle-duo',
    'Handcrafted Meenakari Bangle Duo',
    'Dual peacock motif handcrafted meenakari bangles.',
    'Pair of openable luxury bangles showcasing intricate hand-enameled Meenakari artwork on anti-tarnish gold polish.',
    1499.00,
    1199.00,
    'bracelets',
    '/product-bracelet.png',
    '["/product-bracelet.png"]'::jsonb,
    true,
    10,
    false,
    true,
    true,
    'SH-BRAC-002',
    '["bangle", "meenakari", "handcrafted"]'::jsonb,
    '{"Craft": "Hand-Enameled Meenakari", "Plating": "24K Gold Luster", "Closure": "Screw Openable Lock (Fits 2.4 to 2.8)"}'::jsonb,
    true
)
ON CONFLICT (id) DO UPDATE SET
    name = EXCLUDED.name,
    slug = EXCLUDED.slug,
    short_description = EXCLUDED.short_description,
    description = EXCLUDED.description,
    price = EXCLUDED.price,
    offer_price = EXCLUDED.offer_price,
    category = EXCLUDED.category,
    image = EXCLUDED.image,
    images = EXCLUDED.images,
    in_stock = EXCLUDED.in_stock,
    stock_quantity = EXCLUDED.stock_quantity,
    is_featured = EXCLUDED.is_featured,
    is_new_arrival = EXCLUDED.is_new_arrival,
    is_best_seller = EXCLUDED.is_best_seller,
    sku = EXCLUDED.sku,
    tags = EXCLUDED.tags,
    specifications = EXCLUDED.specifications,
    is_active = EXCLUDED.is_active,
    updated_at = timezone('utc'::text, now());
