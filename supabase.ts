import { createClient, SupabaseClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey)

// Create client if configured, otherwise create a proxy that throws helpful errors
export const supabase: SupabaseClient = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : new Proxy({} as SupabaseClient, {
      get() {
        throw new Error(
          'Supabase client is not configured!\n\n' +
            'To fix this:\n' +
            '1. Copy .env.sample to .env\n' +
            '2. Run "supabase start" to get your local credentials\n' +
            '3. Update .env with the API URL and anon key from the output\n\n' +
            'See README.md for detailed setup instructions.',
        )
      },
    })
