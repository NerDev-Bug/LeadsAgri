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
    const query = to.path.startsWith('/admin-builder') ? { redirect: to.fullPath } : {}
    return navigateTo({ path: '/admin/login', query }, { replace: true })
  }

  if (to.path.replace(/\/$/, '') === '/admin/backups' && !user.value.is_superadmin) {
    return navigateTo('/admin', { replace: true })
  }

  if (!user.value.is_admin) {
    return navigateTo({
      path: '/admin/login',
      query: { error: 'forbidden' },
    })
  }
})
