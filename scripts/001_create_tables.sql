-- =====================================================
-- LOGISTICS SAAS PLATFORM - DATABASE SCHEMA
-- AI Dispatch & Route Optimization System
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- 1. PROFILES TABLE (linked to auth.users)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT,
  email TEXT,
  role TEXT CHECK (role IN ('admin', 'dispatcher', 'driver')) DEFAULT 'dispatcher',
  avatar_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. DRIVERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.drivers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  status TEXT CHECK (status IN ('available', 'busy', 'offline', 'on_break')) DEFAULT 'offline',
  current_lat DOUBLE PRECISION,
  current_lng DOUBLE PRECISION,
  rating DECIMAL(3, 2) DEFAULT 5.00,
  total_deliveries INTEGER DEFAULT 0,
  on_time_rate DECIMAL(5, 2) DEFAULT 100.00,
  efficiency_score DECIMAL(5, 2) DEFAULT 100.00,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. VEHICLES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.vehicles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  driver_id UUID REFERENCES public.drivers(id) ON DELETE SET NULL,
  type TEXT CHECK (type IN ('van', 'truck', 'motorcycle', 'car', 'bicycle')) DEFAULT 'van',
  capacity INTEGER DEFAULT 100,
  plate_number TEXT UNIQUE,
  make TEXT,
  model TEXT,
  year INTEGER,
  status TEXT CHECK (status IN ('active', 'maintenance', 'inactive')) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 4. DELIVERIES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.deliveries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tracking_number TEXT UNIQUE DEFAULT 'DEL-' || UPPER(SUBSTRING(uuid_generate_v4()::TEXT, 1, 8)),
  pickup_address TEXT NOT NULL,
  dropoff_address TEXT NOT NULL,
  pickup_lat DOUBLE PRECISION,
  pickup_lng DOUBLE PRECISION,
  dropoff_lat DOUBLE PRECISION,
  dropoff_lng DOUBLE PRECISION,
  status TEXT CHECK (status IN ('pending', 'assigned', 'picked_up', 'in_transit', 'delivered', 'failed', 'cancelled')) DEFAULT 'pending',
  priority TEXT CHECK (priority IN ('urgent', 'high', 'medium', 'low')) DEFAULT 'medium',
  estimated_time INTEGER, -- in minutes
  actual_time INTEGER, -- in minutes
  distance DECIMAL(10, 2), -- in kilometers
  customer_name TEXT,
  customer_phone TEXT,
  customer_email TEXT,
  notes TEXT,
  proof_of_delivery_url TEXT,
  signature_url TEXT,
  risk_level TEXT CHECK (risk_level IN ('low', 'medium', 'high')) DEFAULT 'low',
  scheduled_pickup_time TIMESTAMP WITH TIME ZONE,
  scheduled_delivery_time TIMESTAMP WITH TIME ZONE,
  actual_pickup_time TIMESTAMP WITH TIME ZONE,
  actual_delivery_time TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 5. ASSIGNMENTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  delivery_id UUID REFERENCES public.deliveries(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES public.drivers(id) ON DELETE SET NULL,
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE SET NULL,
  assigned_by TEXT CHECK (assigned_by IN ('ai', 'manual')) DEFAULT 'manual',
  status TEXT CHECK (status IN ('active', 'completed', 'cancelled', 'reassigned')) DEFAULT 'active',
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  completed_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 6. ROUTES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.routes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  driver_id UUID REFERENCES public.drivers(id) ON DELETE CASCADE,
  name TEXT,
  optimized_path JSONB, -- Array of waypoints with lat/lng
  stops JSONB, -- Array of delivery IDs in order
  total_distance DECIMAL(10, 2), -- in kilometers
  estimated_time INTEGER, -- in minutes
  actual_time INTEGER,
  status TEXT CHECK (status IN ('planned', 'in_progress', 'completed', 'cancelled')) DEFAULT 'planned',
  optimization_score DECIMAL(5, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 7. DELIVERY LOGS TABLE (Tracking History)
-- =====================================================
CREATE TABLE IF NOT EXISTS public.delivery_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  delivery_id UUID REFERENCES public.deliveries(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  message TEXT,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 8. ANALYTICS SNAPSHOTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.analytics_snapshots (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  date DATE NOT NULL UNIQUE,
  total_deliveries INTEGER DEFAULT 0,
  completed_deliveries INTEGER DEFAULT 0,
  failed_deliveries INTEGER DEFAULT 0,
  on_time_deliveries INTEGER DEFAULT 0,
  average_delivery_time DECIMAL(10, 2),
  total_distance DECIMAL(10, 2),
  efficiency_rate DECIMAL(5, 2),
  active_drivers INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- INDEXES FOR PERFORMANCE
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_drivers_status ON public.drivers(status);
CREATE INDEX IF NOT EXISTS idx_drivers_location ON public.drivers(current_lat, current_lng);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON public.deliveries(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_priority ON public.deliveries(priority);
CREATE INDEX IF NOT EXISTS idx_deliveries_created ON public.deliveries(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_assignments_delivery ON public.assignments(delivery_id);
CREATE INDEX IF NOT EXISTS idx_assignments_driver ON public.assignments(driver_id);
CREATE INDEX IF NOT EXISTS idx_routes_driver ON public.routes(driver_id);
CREATE INDEX IF NOT EXISTS idx_delivery_logs_delivery ON public.delivery_logs(delivery_id);
CREATE INDEX IF NOT EXISTS idx_analytics_date ON public.analytics_snapshots(date DESC);

-- =====================================================
-- ROW LEVEL SECURITY POLICIES
-- =====================================================

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drivers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vehicles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.routes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_snapshots ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "profiles_select_own" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update_own" ON public.profiles FOR UPDATE USING (auth.uid() = id);

-- For admin/dispatcher access to all data (authenticated users can read all operational data)
CREATE POLICY "drivers_select_all" ON public.drivers FOR SELECT TO authenticated USING (true);
CREATE POLICY "drivers_insert_auth" ON public.drivers FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "drivers_update_auth" ON public.drivers FOR UPDATE TO authenticated USING (true);
CREATE POLICY "drivers_delete_auth" ON public.drivers FOR DELETE TO authenticated USING (true);

CREATE POLICY "vehicles_select_all" ON public.vehicles FOR SELECT TO authenticated USING (true);
CREATE POLICY "vehicles_insert_auth" ON public.vehicles FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "vehicles_update_auth" ON public.vehicles FOR UPDATE TO authenticated USING (true);
CREATE POLICY "vehicles_delete_auth" ON public.vehicles FOR DELETE TO authenticated USING (true);

CREATE POLICY "deliveries_select_all" ON public.deliveries FOR SELECT TO authenticated USING (true);
CREATE POLICY "deliveries_insert_auth" ON public.deliveries FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "deliveries_update_auth" ON public.deliveries FOR UPDATE TO authenticated USING (true);
CREATE POLICY "deliveries_delete_auth" ON public.deliveries FOR DELETE TO authenticated USING (true);

CREATE POLICY "assignments_select_all" ON public.assignments FOR SELECT TO authenticated USING (true);
CREATE POLICY "assignments_insert_auth" ON public.assignments FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "assignments_update_auth" ON public.assignments FOR UPDATE TO authenticated USING (true);
CREATE POLICY "assignments_delete_auth" ON public.assignments FOR DELETE TO authenticated USING (true);

CREATE POLICY "routes_select_all" ON public.routes FOR SELECT TO authenticated USING (true);
CREATE POLICY "routes_insert_auth" ON public.routes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "routes_update_auth" ON public.routes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "routes_delete_auth" ON public.routes FOR DELETE TO authenticated USING (true);

CREATE POLICY "delivery_logs_select_all" ON public.delivery_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "delivery_logs_insert_auth" ON public.delivery_logs FOR INSERT TO authenticated WITH CHECK (true);

CREATE POLICY "analytics_select_all" ON public.analytics_snapshots FOR SELECT TO authenticated USING (true);
CREATE POLICY "analytics_insert_auth" ON public.analytics_snapshots FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "analytics_update_auth" ON public.analytics_snapshots FOR UPDATE TO authenticated USING (true);

-- =====================================================
-- TRIGGER FOR AUTO-CREATING PROFILE ON USER SIGNUP
-- =====================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data ->> 'name', new.email),
    new.email,
    COALESCE(new.raw_user_meta_data ->> 'role', 'dispatcher')
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN new;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- =====================================================
-- TRIGGER FOR UPDATING TIMESTAMPS
-- =====================================================
CREATE OR REPLACE FUNCTION public.update_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_drivers_updated_at
  BEFORE UPDATE ON public.drivers
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_vehicles_updated_at
  BEFORE UPDATE ON public.vehicles
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_deliveries_updated_at
  BEFORE UPDATE ON public.deliveries
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();

CREATE TRIGGER update_routes_updated_at
  BEFORE UPDATE ON public.routes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at();
