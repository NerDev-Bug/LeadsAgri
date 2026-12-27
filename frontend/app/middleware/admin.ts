import type { AdminUser } from '~/types/admin'

export default defineNuxtRouteMiddleware(async (to) => {
  const { user, init } = useSanctumAuth<AdminUser>()

  if (!user.value) {
    try {
      await init()
    }
    catch {
      // No active session.
    }
  }

  if (!user.value) {
    return navigateTo('/admin/login', { replace: true })
  }

  if (to.path.replace(/\/$/, '') === '/admin/backups' && !user.value.is_superadmin) {
    return navigateTo('/admin/builder', { replace: true })
  }

  if (!user.value.is_admin) {
    return navigateTo({
      path: '/admin/login',
      query: { error: 'forbidden' },
    })
  }
})
