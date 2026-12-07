import { createServerFn } from '@tanstack/react-start'
import { getCookie, setCookie, deleteCookie } from '@tanstack/react-start/server'

const COOKIE_NAME = 'kdu_admin_session'

export const loginAdmin = createServerFn({ method: 'POST' })
  .validator((data: { password: string }) => data)
  .handler(async ({ data }) => {
    const validPassword = process.env.ADMIN_PASSWORD || 'passwordkos123'
    if (data.password !== validPassword) {
      return { ok: false, error: 'Password pengelola salah.' }
    }

    setCookie(COOKIE_NAME, 'authenticated', {
      httpOnly: true,
      sameSite: 'lax',
      path: '/',
      maxAge: 60 * 60 * 24 * 7,
    })

    return { ok: true }
  })

export const logoutAdmin = createServerFn({ method: 'POST' }).handler(async () => {
  deleteCookie(COOKIE_NAME, { path: '/' })
  return { ok: true }
})

export const checkAdminAuth = createServerFn({ method: 'GET' }).handler(async () => {
  return getCookie(COOKIE_NAME) === 'authenticated'
})
