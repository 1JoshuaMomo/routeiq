-- =====================================================
-- EXTENDED SCHEMA FOR ENTERPRISE FEATURES
-- =====================================================

-- =====================================================
-- 1. CUSTOMERS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.customers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  company TEXT,
  address TEXT,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'USA',
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  tier TEXT CHECK (tier IN ('standard', 'premium', 'enterprise', 'vip')) DEFAULT 'standard',
  total_orders INTEGER DEFAULT 0,
  total_spent DECIMAL(12, 2) DEFAULT 0.00,
  average_rating DECIMAL(3, 2) DEFAULT 5.00,
  notes TEXT,
  tags TEXT[],
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 2. ZONES / GEOFENCES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.zones (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('delivery_zone', 'restricted', 'priority', 'warehouse', 'hub')) DEFAULT 'delivery_zone',
  color TEXT DEFAULT '#3B82F6',
  polygon JSONB, -- GeoJSON polygon coordinates
  center_lat DOUBLE PRECISION,
  center_lng DOUBLE PRECISION,
  radius DECIMAL(10, 2), -- for circular zones in meters
  delivery_fee DECIMAL(10, 2) DEFAULT 0.00,
  min_order_value DECIMAL(10, 2) DEFAULT 0.00,
  estimated_time_modifier DECIMAL(5, 2) DEFAULT 1.00, -- multiplier
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 3. WAREHOUSES / HUBS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.warehouses (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  address TEXT NOT NULL,
  city TEXT,
  state TEXT,
  zip_code TEXT,
  country TEXT DEFAULT 'USA',
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  type TEXT CHECK (type IN ('warehouse', 'hub', 'micro_fulfillment', 'cross_dock')) DEFAULT 'warehouse',
  capacity INTEGER DEFAULT 1000, -- package capacity
  current_load INTEGER DEFAULT 0,
  operating_hours JSONB, -- {mon: {open: "08:00", close: "18:00"}, ...}
  contact_name TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 4. PACKAGES / ITEMS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.packages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  delivery_id UUID REFERENCES public.deliveries(id) ON DELETE CASCADE,
  barcode TEXT UNIQUE,
  description TEXT,
  weight DECIMAL(10, 3), -- in kg
  length DECIMAL(10, 2), -- in cm
  width DECIMAL(10, 2),
  height DECIMAL(10, 2),
  volume DECIMAL(10, 4), -- calculated
  is_fragile BOOLEAN DEFAULT false,
  requires_signature BOOLEAN DEFAULT false,
  requires_age_verification BOOLEAN DEFAULT false,
  temperature_sensitive BOOLEAN DEFAULT false,
  min_temperature DECIMAL(5, 2),
  max_temperature DECIMAL(5, 2),
  declared_value DECIMAL(12, 2),
  insurance_value DECIMAL(12, 2),
  handling_instructions TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 5. NOTIFICATIONS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT CHECK (type IN ('info', 'success', 'warning', 'error', 'delivery', 'driver', 'system')) DEFAULT 'info',
  priority TEXT CHECK (priority IN ('low', 'medium', 'high', 'urgent')) DEFAULT 'medium',
  action_url TEXT,
  action_label TEXT,
  metadata JSONB,
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 6. MESSAGES / CHAT TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  recipient_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  delivery_id UUID REFERENCES public.deliveries(id) ON DELETE SET NULL,
  channel TEXT CHECK (channel IN ('direct', 'delivery', 'support', 'broadcast')) DEFAULT 'direct',
  content TEXT NOT NULL,
  attachments JSONB, -- [{url, type, name}]
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 7. FEEDBACK / RATINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.feedback (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  delivery_id UUID REFERENCES public.deliveries(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES public.drivers(id) ON DELETE SET NULL,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  delivery_rating INTEGER CHECK (delivery_rating >= 1 AND delivery_rating <= 5),
  driver_rating INTEGER CHECK (driver_rating >= 1 AND driver_rating <= 5),
  comments TEXT,
  tags TEXT[], -- ['on_time', 'friendly', 'careful', etc]
  is_public BOOLEAN DEFAULT true,
  response TEXT,
  responded_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 8. INCIDENTS / ISSUES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.incidents (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  delivery_id UUID REFERENCES public.deliveries(id) ON DELETE SET NULL,
  driver_id UUID REFERENCES public.drivers(id) ON DELETE SET NULL,
  reporter_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  type TEXT CHECK (type IN ('delay', 'damage', 'lost', 'wrong_address', 'customer_complaint', 'vehicle_issue', 'accident', 'other')) NOT NULL,
  severity TEXT CHECK (severity IN ('low', 'medium', 'high', 'critical')) DEFAULT 'medium',
  status TEXT CHECK (status IN ('open', 'investigating', 'resolved', 'closed')) DEFAULT 'open',
  title TEXT NOT NULL,
  description TEXT,
  resolution TEXT,
  location_lat DOUBLE PRECISION,
  location_lng DOUBLE PRECISION,
  attachments JSONB,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  resolved_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 9. MAINTENANCE RECORDS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.maintenance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE CASCADE,
  type TEXT CHECK (type IN ('scheduled', 'unscheduled', 'inspection', 'repair', 'oil_change', 'tire', 'brake', 'other')) NOT NULL,
  status TEXT CHECK (status IN ('scheduled', 'in_progress', 'completed', 'cancelled')) DEFAULT 'scheduled',
  description TEXT,
  mileage INTEGER,
  cost DECIMAL(10, 2),
  service_provider TEXT,
  service_date TIMESTAMP WITH TIME ZONE,
  next_service_date TIMESTAMP WITH TIME ZONE,
  next_service_mileage INTEGER,
  parts_replaced TEXT[],
  notes TEXT,
  attachments JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 10. FUEL RECORDS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.fuel_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vehicle_id UUID REFERENCES public.vehicles(id) ON DELETE CASCADE,
  driver_id UUID REFERENCES public.drivers(id) ON DELETE SET NULL,
  fuel_type TEXT CHECK (fuel_type IN ('gasoline', 'diesel', 'electric', 'hybrid', 'cng', 'lpg')) DEFAULT 'gasoline',
  quantity DECIMAL(10, 3), -- liters or kWh
  unit_price DECIMAL(10, 4),
  total_cost DECIMAL(10, 2),
  mileage INTEGER,
  station_name TEXT,
  station_address TEXT,
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  receipt_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 11. DRIVER SHIFTS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.driver_shifts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  driver_id UUID REFERENCES public.drivers(id) ON DELETE CASCADE,
  scheduled_start TIMESTAMP WITH TIME ZONE NOT NULL,
  scheduled_end TIMESTAMP WITH TIME ZONE NOT NULL,
  actual_start TIMESTAMP WITH TIME ZONE,
  actual_end TIMESTAMP WITH TIME ZONE,
  status TEXT CHECK (status IN ('scheduled', 'active', 'completed', 'missed', 'cancelled')) DEFAULT 'scheduled',
  break_duration INTEGER DEFAULT 0, -- in minutes
  total_deliveries INTEGER DEFAULT 0,
  total_distance DECIMAL(10, 2) DEFAULT 0,
  earnings DECIMAL(10, 2) DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 12. INVOICES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  invoice_number TEXT UNIQUE,
  status TEXT CHECK (status IN ('draft', 'sent', 'paid', 'overdue', 'cancelled', 'refunded')) DEFAULT 'draft',
  subtotal DECIMAL(12, 2) NOT NULL,
  tax_rate DECIMAL(5, 4) DEFAULT 0.0,
  tax_amount DECIMAL(12, 2) DEFAULT 0.0,
  discount_amount DECIMAL(12, 2) DEFAULT 0.0,
  total DECIMAL(12, 2) NOT NULL,
  currency TEXT DEFAULT 'USD',
  due_date DATE,
  paid_at TIMESTAMP WITH TIME ZONE,
  payment_method TEXT,
  notes TEXT,
  line_items JSONB, -- [{description, quantity, unit_price, total}]
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 13. PRICING RULES TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.pricing_rules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  type TEXT CHECK (type IN ('base', 'distance', 'weight', 'zone', 'time', 'surge', 'discount')) NOT NULL,
  is_active BOOLEAN DEFAULT true,
  priority INTEGER DEFAULT 0,
  conditions JSONB, -- {min_distance, max_distance, zones, time_range, etc}
  calculation JSONB, -- {type: 'fixed'|'percentage'|'per_unit', value, unit}
  min_charge DECIMAL(10, 2),
  max_charge DECIMAL(10, 2),
  valid_from TIMESTAMP WITH TIME ZONE,
  valid_until TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 14. AUDIT LOG TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id UUID,
  old_values JSONB,
  new_values JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 15. SYSTEM SETTINGS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.system_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  key TEXT UNIQUE NOT NULL,
  value JSONB NOT NULL,
  description TEXT,
  category TEXT CHECK (category IN ('general', 'dispatch', 'routing', 'notifications', 'billing', 'integrations')) DEFAULT 'general',
  is_secret BOOLEAN DEFAULT false,
  updated_by UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 16. API KEYS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.api_keys (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_hash TEXT NOT NULL, -- hashed API key
  prefix TEXT NOT NULL, -- first 8 chars for identification
  scopes TEXT[] DEFAULT '{}',
  rate_limit INTEGER DEFAULT 1000, -- requests per hour
  is_active BOOLEAN DEFAULT true,
  last_used_at TIMESTAMP WITH TIME ZONE,
  expires_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 17. WEBHOOKS TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.webhooks (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  events TEXT[] NOT NULL, -- ['delivery.created', 'delivery.completed', etc]
  secret TEXT,
  is_active BOOLEAN DEFAULT true,
  retry_count INTEGER DEFAULT 3,
  timeout_seconds INTEGER DEFAULT 30,
  last_triggered_at TIMESTAMP WITH TIME ZONE,
  last_status INTEGER,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- =====================================================
-- 18. WEATHER CACHE TABLE
-- =====================================================
CREATE TABLE IF NOT EXISTS public.weather_cache (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  location_key TEXT UNIQUE NOT NULL, -- lat,lng rounded
  lat DOUBLE PRECISION,
  lng DOUBLE PRECISION,
  temperature DECIMAL(5, 2),
  feels_like DECIMAL(5, 2),
  humidity INTEGER,
  wind_speed DECIMAL(5, 2),
  wind_direction INTEGER,
  condition TEXT,
  icon TEXT,
  visibility DECIMAL(10, 2),
  precipitation DECIMAL(5, 2),
  forecast JSONB,
  fetched_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

-- =====================================================
-- ADDITIONAL INDEXES
-- =====================================================
CREATE INDEX IF NOT EXISTS idx_customers_email ON public.customers(email);
CREATE INDEX IF NOT EXISTS idx_customers_company ON public.customers(company);
CREATE INDEX IF NOT EXISTS idx_zones_type ON public.zones(type);
CREATE INDEX IF NOT EXISTS idx_warehouses_location ON public.warehouses(lat, lng);
CREATE INDEX IF NOT EXISTS idx_packages_barcode ON public.packages(barcode);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON public.notifications(user_id, is_read);
CREATE INDEX IF NOT EXISTS idx_messages_delivery ON public.messages(delivery_id);
CREATE INDEX IF NOT EXISTS idx_feedback_delivery ON public.feedback(delivery_id);
CREATE INDEX IF NOT EXISTS idx_incidents_status ON public.incidents(status);
CREATE INDEX IF NOT EXISTS idx_maintenance_vehicle ON public.maintenance_records(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_fuel_vehicle ON public.fuel_records(vehicle_id);
CREATE INDEX IF NOT EXISTS idx_shifts_driver ON public.driver_shifts(driver_id);
CREATE INDEX IF NOT EXISTS idx_invoices_customer ON public.invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON public.audit_logs(entity_type, entity_id);

-- =====================================================
-- RLS POLICIES FOR NEW TABLES
-- =====================================================
ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.warehouses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feedback ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.incidents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fuel_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.driver_shifts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricing_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.system_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.api_keys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.webhooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weather_cache ENABLE ROW LEVEL SECURITY;

-- Authenticated users can access all operational data
CREATE POLICY "customers_all" ON public.customers FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "zones_all" ON public.zones FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "warehouses_all" ON public.warehouses FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "packages_all" ON public.packages FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "notifications_own" ON public.notifications FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "messages_participant" ON public.messages FOR ALL TO authenticated USING (sender_id = auth.uid() OR recipient_id = auth.uid()) WITH CHECK (sender_id = auth.uid());
CREATE POLICY "feedback_all" ON public.feedback FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "incidents_all" ON public.incidents FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "maintenance_all" ON public.maintenance_records FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "fuel_all" ON public.fuel_records FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "shifts_all" ON public.driver_shifts FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "invoices_all" ON public.invoices FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "pricing_all" ON public.pricing_rules FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "audit_read" ON public.audit_logs FOR SELECT TO authenticated USING (true);
CREATE POLICY "audit_insert" ON public.audit_logs FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "settings_all" ON public.system_settings FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "api_keys_own" ON public.api_keys FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "webhooks_own" ON public.webhooks FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "weather_all" ON public.weather_cache FOR ALL TO authenticated USING (true) WITH CHECK (true);
