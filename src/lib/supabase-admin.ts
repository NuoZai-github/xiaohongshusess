import { createClient } from '@supabase/supabase-js'

// This should only be used in API routes/server sessions
export const createAdminClient = () => {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    // Use service role key here if you need to bypass RLS, 
    // for this demo we'll use anon for now as RLS is handled via auth headers
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! 
  )
}
