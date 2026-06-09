import { cookies } from 'next/headers'

const COOKIE = 'guest_session'

/**
 * Returns the guest session id from an httpOnly cookie, creating one if needed.
 * Because the value lives in an httpOnly cookie (not client-supplied JSON), a
 * visitor can only ever reference their OWN guest cart/orders — closing the
 * IDOR where any client could pass someone else's session_id.
 */
export async function getGuestSessionId(): Promise<string> {
  const jar = await cookies()
  let id = jar.get(COOKIE)?.value
  if (!id) {
    id = crypto.randomUUID()
    jar.set(COOKIE, id, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 30, // 30 days
    })
  }
  return id
}

/** Read-only variant — does not create a cookie (use when just reading). */
export async function peekGuestSessionId(): Promise<string | null> {
  const jar = await cookies()
  return jar.get(COOKIE)?.value ?? null
}
