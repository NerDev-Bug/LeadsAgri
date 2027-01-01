<script setup lang="ts">
import '~/assets/css/admin.css'
import { provideAdminModules } from '~/composables/useAdminModules'
import { provideAdminActivity } from '~/composables/useAdminActivity'

provideAdminModules()
const activity = provideAdminActivity()
provideAdminLive()
</script>

<template>
  <div class="admin-app" @change.capture="activity.fieldChanged">
    <slot />
  </div>
</template>
