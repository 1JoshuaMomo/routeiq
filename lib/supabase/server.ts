import { createServerClient } from '@supabase/ssr'
import type { SupabaseClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import { isSupabaseConfigured } from '@/lib/supabase/env'

async function createServerSupabase(): Promise<SupabaseClient> {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            )
          } catch {
            // Server Component — safe to ignore
          }
        },
      },
    },
  )
}

/**
 * Full Supabase server client. Throws if URL/key are missing (e.g. API routes).
 */
export async function createClient(): Promise<SupabaseClient> {
  if (!isSupabaseConfigured()) {
    throw new Error(
      'Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local (see env.example).',
    )
  }
  return createServerSupabase()
}

/** Same as createClient but returns null when env is missing (SSR data loaders). */
export async function createClientOrNull(): Promise<SupabaseClient | null> {
  if (!isSupabaseConfigured()) return null
  return createServerSupabase()
}

export { isSupabaseConfigured }
