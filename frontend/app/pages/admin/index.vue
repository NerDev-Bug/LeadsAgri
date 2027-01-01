<script setup lang="ts">
import type { AdminUser } from '~/types/admin'

definePageMeta({ layout: 'admin', middleware: 'admin' })
useHead({ title: 'Dashboard' })

const { user } = useSanctumAuth<AdminUser>()
const { state } = useAdminLive()
</script>

<template>
  <AdminWorkspace>
    <main class="overview">
      <div class="welcome">
        <img src="/leads/story-rice-field.webp" alt="" fetchpriority="high">
        <div class="welcome-copy">
          <p>Welcome back, {{ user?.is_superadmin ? 'SuperAdmin' : 'Admin' }}</p>
          <h1>Dashboard</h1>
        </div>
      </div>
      <h2>Modules</h2>
      <AdminModuleMenu :unread="state?.unread" />
      <AdminActivityLog :team-access="!!user?.is_superadmin" />
    </main>
  </AdminWorkspace>
</template>

<style scoped>
main.overview { margin-inline: auto; padding: clamp(18px,3vw,40px) clamp(14px,2.6vw,34px) 48px; max-width: 1180px; }
.welcome { position: relative; overflow: hidden; border-radius: 18px; background: #06482d; }
.welcome img { position: absolute; top: 0; right: 0; width: 79%; height: 100%; object-fit: cover; object-position: 56% 55%; mask-image: linear-gradient(to right,transparent,#000 18%); }
.welcome-copy { position: relative; padding: clamp(30px,4vw,50px) clamp(22px,4vw,48px); background: linear-gradient(100deg,#02432d 15%,#06482df5 28%,#06482d99 47%,transparent 76%); }
.welcome p { color: #e5f5d7; margin: 0 0 6px; font-size: 16px; font-weight: 500; line-height: 1.45; max-width: 46%; overflow-wrap: anywhere; }
.overview h1 { margin: 0; color: white; font-size: clamp(29px,3.5vw,44px); letter-spacing: -.04em; line-height: 1.12; font-weight: 680; }
.overview h2 { color: #173427; margin: 30px 0 16px; font-size: 21px; font-weight: 650; letter-spacing: -.025em; line-height: 1.25; }
@media(max-width:740px) {
  .welcome { border-radius: 14px; }
  .welcome-copy { background: linear-gradient(100deg,#02432d 20%,#06482dd9 45%,#06482d33 89%); }
  .welcome p { font-size: 14px; max-width: 72%; }
  .overview h2 { margin: 23px 0 12px; font-size: 19px; }
}
</style>
