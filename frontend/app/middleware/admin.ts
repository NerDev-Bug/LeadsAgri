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
    return navigateTo({
      path: '/admin/login',
      query: { redirect: to.fullPath },
    })
  }

  if (to.path.replace(/\/$/, '') === '/admin/backups' && !user.value.is_superadmin) {
    return navigateTo('/admin')
  }

  if (!user.value.is_admin) {
    return navigateTo({
      path: '/admin/login',
      query: { error: 'forbidden' },
    })
  }
})
