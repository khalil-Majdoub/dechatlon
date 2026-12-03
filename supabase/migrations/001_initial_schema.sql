-- Enable UUID extension (built into Supabase)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================================================
-- 1. PRODUCTS
-- ============================================================================
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text UNIQUE NOT NULL,
  name text NOT NULL,
  category text NOT NULL,
  description text,
  price numeric(10, 2),
  currency text DEFAULT 'EUR',
  image_url text,
  specifications jsonb DEFAULT '{}'::jsonb,
  technical_data jsonb DEFAULT '{}'::jsonb,
  durability_information text,
  repairability_information text,
  second_life_information text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_products_slug ON public.products(slug);
CREATE INDEX idx_products_category ON public.products(category);

-- Trigger to auto-update updated_at
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
BEFORE UPDATE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.handle_updated_at();

-- ============================================================================
-- 2. PRODUCT VARIANTS
-- ============================================================================
CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  size text,
  variant_data jsonb DEFAULT '{}'::jsonb,
  stock_status text DEFAULT 'in_stock' CHECK (stock_status IN ('in_stock', 'low_stock', 'out_of_stock'))
);

CREATE INDEX idx_product_variants_product_id ON public.product_variants(product_id);

-- ============================================================================
-- 3. REVIEWS
-- ============================================================================
CREATE TABLE public.reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  author text NOT NULL,
  rating int CHECK (rating >= 1 AND rating <= 5) NOT NULL,
  title text,
  content text,
  sporting_level text,
  usage_context text,
  durability_feedback text,
  technical_feedback text,
  created_at timestamptz DEFAULT now()
);

CREATE INDEX idx_reviews_product_id ON public.reviews(product_id);
CREATE INDEX idx_reviews_rating ON public.reviews(rating);

-- ============================================================================
-- 4. ACCESSORIES
-- ============================================================================
CREATE TABLE public.accessories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text,
  description text,
  price numeric(10, 2),
  image_url text
);

-- ============================================================================
-- 5. PRODUCT ACCESSORIES (Junction Table)
-- ============================================================================
CREATE TABLE public.product_accessories (
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE,
  accessory_id uuid REFERENCES public.accessories(id) ON DELETE CASCADE,
  compatibility_score int CHECK (compatibility_score >= 0 AND compatibility_score <= 100),
  compatibility_reason text,
  PRIMARY KEY (product_id, accessory_id)
);

CREATE INDEX idx_product_accessories_product_id ON public.product_accessories(product_id);

-- ============================================================================
-- 6. SPORTING PROFILES
-- ============================================================================
CREATE TABLE public.sporting_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text,
  preferences jsonb DEFAULT '{}'::jsonb
);

-- ============================================================================
-- 7. PRODUCT DESCRIPTIONS (Smart/AI Generated)
-- ============================================================================
CREATE TABLE public.product_descriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE NOT NULL,
  profile text REFERENCES public.sporting_profiles(name) ON DELETE SET NULL,
  conditions jsonb DEFAULT '{}'::jsonb,
  description text NOT NULL,
  key_points jsonb DEFAULT '[]'::jsonb
);

CREATE INDEX idx_product_descriptions_product_id ON public.product_descriptions(product_id);
CREATE INDEX idx_product_descriptions_profile ON public.product_descriptions(profile);

-- ============================================================================
-- 8. SUSTAINABILITY INFORMATION
-- ============================================================================
CREATE TABLE public.sustainability_information (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES public.products(id) ON DELETE CASCADE UNIQUE NOT NULL,
  repairability_score int CHECK (repairability_score >= 0 AND repairability_score <= 10),
  spare_parts_information text,
  maintenance_advice text,
  second_life_information text
);

CREATE INDEX idx_sustainability_product_id ON public.sustainability_information(product_id);

-- ============================================================================
-- 9. USER PREFERENCES
-- ============================================================================
CREATE TABLE public.user_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  sporting_profile text REFERENCES public.sporting_profiles(name) ON DELETE SET NULL,
  accessibility_settings jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE INDEX idx_user_preferences_user_id ON public.user_preferences(user_id);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.accessories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_accessories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sporting_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_descriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sustainability_information ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Public read access for catalog data
CREATE POLICY "Allow public read access to products" ON public.products FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read access to variants" ON public.product_variants FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read access to reviews" ON public.reviews FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read access to accessories" ON public.accessories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read access to product_accessories" ON public.product_accessories FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read access to sporting_profiles" ON public.sporting_profiles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read access to product_descriptions" ON public.product_descriptions FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Allow public read access to sustainability_information" ON public.sustainability_information FOR SELECT TO anon, authenticated USING (true);

-- User preferences: ONLY accessible to the owner
CREATE POLICY "Users can view their own preferences" ON public.user_preferences FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own preferences" ON public.user_preferences FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own preferences" ON public.user_preferences FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own preferences" ON public.user_preferences FOR DELETE TO authenticated USING (auth.uid() = user_id);