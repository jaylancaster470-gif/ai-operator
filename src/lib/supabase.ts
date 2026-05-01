// Required packages (already in package.json):
// @supabase/supabase-js ^2.104.0
// @anthropic-ai/sdk ^0.90.0
// stripe ^22.0.2

import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)
