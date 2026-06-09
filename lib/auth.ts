import { createClient, createAdmin } from './supabase/server'

/**
 * Returns the current authenticated user IF they are an admin, else null.
 * Uses the user's session to identify them, then checks profiles.is_admin
 * with the service role (so the check itself isn't subject to RLS).
 */
export async function getAdminUser() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null

  const db = createAdmin()
  const { data: profile } = await db
    .from('profiles')
    .select('is_admin')
    .eq('id', user.id)
    .maybeSingle()

  if (!profile?.is_admin) return null
  return user
}
