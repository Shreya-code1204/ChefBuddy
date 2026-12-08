import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const getSupabaseClient = (clerkToken: string | null) => {
  if (!clerkToken) {
    return createClient(supabaseUrl, supabaseAnonKey)
  }
  return createClient(supabaseUrl, supabaseAnonKey, {
    accessToken: async () => clerkToken,
  })
}