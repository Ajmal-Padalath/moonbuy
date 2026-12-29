-- ====================================================================
-- Moonbuy ECOMMERCE - SUPABASE DATABASE SCHEMA
-- Note: Products are maintained as static files in the React repository.
-- This schema handles ONLY customer order processing and records.
-- ====================================================================

-- 1. CUSTOMERS TABLE (Optional for tracking customer records)
CREATE TABLE IF NOT EXISTS public.customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. SHIPPING ADDRESSES TABLE (Optional for customer address book)
CREATE TABLE IF NOT EXISTS public.shipping_addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES public.customers(id) ON DELETE CASCADE,
    address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. ORDERS TABLE
CREATE TABLE IF NOT EXISTS public.orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number TEXT UNIQUE NOT NULL,
    customer_name TEXT NOT NULL,
    customer_email TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    customer_address TEXT NOT NULL,
    city TEXT NOT NULL,
    state TEXT NOT NULL,
    pincode TEXT NOT NULL,
    subtotal NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    shipping_charge NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    discount NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    payment_method TEXT NOT NULL, -- e.g. 'UPI QR Code', 'Bank Transfer'
    payment_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'paid', 'failed'
    payment_screenshot_url TEXT,
    order_status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. ORDER ITEMS TABLE
CREATE TABLE IF NOT EXISTS public.order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
    product_id TEXT NOT NULL, -- References static product ID (e.g. 'ring-001')
    product_name TEXT NOT NULL,
    product_image TEXT, -- Cloudflare R2 image URL reference
    price NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    quantity INTEGER NOT NULL DEFAULT 1,
    total NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    variant_info JSONB, -- Optional variant specs (size, color, etc.)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- INDEXES FOR FAST QUERYING
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(order_status);
CREATE INDEX IF NOT EXISTS idx_order_items_order_id ON public.order_items(order_id);

-- ENABLE ROW LEVEL SECURITY (RLS)
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;

-- POLICIES (Allows public/anon insert and select access for checkout)
DROP POLICY IF EXISTS "Allow public insert to orders" ON public.orders;
CREATE POLICY "Allow public insert to orders" ON public.orders FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public select on orders" ON public.orders;
CREATE POLICY "Allow public select on orders" ON public.orders FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public update on orders" ON public.orders;
CREATE POLICY "Allow public update on orders" ON public.orders FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public insert to order_items" ON public.order_items;
CREATE POLICY "Allow public insert to order_items" ON public.order_items FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public select on order_items" ON public.order_items;
CREATE POLICY "Allow public select on order_items" ON public.order_items FOR SELECT USING (true);


-- ====================================================================
-- 5. AUTO-SYNC AUTH.USERS TO PUBLIC.CUSTOMERS TRIGGER
-- Automatically populates public.customers whenever a user signs up or logs in via Google/Email
-- ====================================================================

-- Function to insert or update public.customers on auth signup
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

-- Trigger firing on every new or updated user in auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT OR UPDATE OF raw_user_meta_data, phone ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ====================================================================
-- 6. PRODUCTS TABLE & RLS
-- ====================================================================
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

CREATE INDEX IF NOT EXISTS idx_products_slug ON public.products(slug);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products(category);
CREATE INDEX IF NOT EXISTS idx_products_active ON public.products(is_active);
CREATE INDEX IF NOT EXISTS idx_products_created_at ON public.products(created_at DESC);

ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public select on products" ON public.products;
CREATE POLICY "Allow public select on products" ON public.products FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on products" ON public.products;
CREATE POLICY "Allow public insert on products" ON public.products FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on products" ON public.products;
CREATE POLICY "Allow public update on products" ON public.products FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete on products" ON public.products;
CREATE POLICY "Allow public delete on products" ON public.products FOR DELETE USING (true);

DROP POLICY IF EXISTS "Allow public select on customers" ON public.customers;
CREATE POLICY "Allow public select on customers" ON public.customers FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on customers" ON public.customers;
CREATE POLICY "Allow public insert on customers" ON public.customers FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on customers" ON public.customers;
CREATE POLICY "Allow public update on customers" ON public.customers FOR UPDATE USING (true);

-- ====================================================================
-- 7. CATEGORIES TABLE & RLS
-- ====================================================================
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

CREATE INDEX IF NOT EXISTS idx_categories_slug ON public.categories(slug);
CREATE INDEX IF NOT EXISTS idx_categories_active ON public.categories(is_active);
CREATE INDEX IF NOT EXISTS idx_categories_order ON public.categories(display_order ASC);

ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public select on categories" ON public.categories;
CREATE POLICY "Allow public select on categories" ON public.categories FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on categories" ON public.categories;
CREATE POLICY "Allow public insert on categories" ON public.categories FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on categories" ON public.categories;
CREATE POLICY "Allow public update on categories" ON public.categories FOR UPDATE USING (true);

DROP POLICY IF EXISTS "Allow public delete on categories" ON public.categories;
CREATE POLICY "Allow public delete on categories" ON public.categories FOR DELETE USING (true);

-- 8. SHIPPING SETTINGS TABLE & RLS
CREATE TABLE IF NOT EXISTS public.shipping_settings (
    id TEXT PRIMARY KEY DEFAULT 'default',
    shipping_charge NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    label TEXT NOT NULL DEFAULT 'Shipping Charge',
    is_enabled BOOLEAN NOT NULL DEFAULT true,
    updated_at TIMESTAMPTZ DEFAULT timezone('utc'::text, now()) NOT NULL
);

INSERT INTO public.shipping_settings (id, shipping_charge, label, is_enabled)
VALUES ('default', 0.00, 'Shipping Charge', true)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.shipping_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow public read on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public read on shipping_settings" ON public.shipping_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Allow public insert on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public insert on shipping_settings" ON public.shipping_settings FOR INSERT WITH CHECK (true);

DROP POLICY IF EXISTS "Allow public update on shipping_settings" ON public.shipping_settings;
CREATE POLICY "Allow public update on shipping_settings" ON public.shipping_settings FOR UPDATE USING (true);
