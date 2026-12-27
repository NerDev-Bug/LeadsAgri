<script setup lang="ts">
import '~/assets/css/admin.css'

provideAdminModules()
</script>

<template>
  <div class="admin-app">
    <slot />
    <AdminToasts />
  </div>
</template>
