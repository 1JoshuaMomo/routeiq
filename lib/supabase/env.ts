/**
 * Reads Supabase public env in one place. Returns null if either value is
 * missing or whitespace-only (never pass empty strings into createServerClient).
 */
export function getSupabasePublicEnv(): { url: string; key: string } | null {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL ?? '').trim()
  const key = (process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '').trim()
  if (!url || !key) return null
  return { url, key }
}

export function isSupabaseConfigured(): boolean {
  return getSupabasePublicEnv() !== null
}
