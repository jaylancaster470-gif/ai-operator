-- AI Operator Installation Platform — Database Migration
-- Paste this into Supabase Dashboard > SQL Editor > New Query > Run

CREATE TABLE IF NOT EXISTS ai_operator_clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  business_name TEXT,
  industry TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  selected_tier TEXT,
  voice_enabled BOOLEAN DEFAULT false,
  setup_paid BOOLEAN DEFAULT false,
  subscription_active BOOLEAN DEFAULT false,
  status TEXT DEFAULT 'lead',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_operator_workflows (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES ai_operator_clients(id),
  workflow_type TEXT NOT NULL,
  description TEXT,
  prompt_config JSONB,
  last_updated TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_operator_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES ai_operator_clients(id),
  input TEXT,
  output TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE IF NOT EXISTS ai_operator_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  client_id UUID REFERENCES ai_operator_clients(id),
  stripe_payment_id TEXT,
  amount INTEGER,
  type TEXT,
  status TEXT DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_aoc_status ON ai_operator_clients(status);
CREATE INDEX IF NOT EXISTS idx_aoc_email ON ai_operator_clients(contact_email);
CREATE INDEX IF NOT EXISTS idx_aow_client ON ai_operator_workflows(client_id);
CREATE INDEX IF NOT EXISTS idx_aoi_client ON ai_operator_interactions(client_id);
CREATE INDEX IF NOT EXISTS idx_aop_client ON ai_operator_payments(client_id);

-- RLS
ALTER TABLE ai_operator_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_operator_workflows ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_operator_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_operator_payments ENABLE ROW LEVEL SECURITY;

CREATE POLICY srv_clients ON ai_operator_clients FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_workflows ON ai_operator_workflows FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_interactions ON ai_operator_interactions FOR ALL TO service_role USING (true) WITH CHECK (true);
CREATE POLICY srv_payments ON ai_operator_payments FOR ALL TO service_role USING (true) WITH CHECK (true);
