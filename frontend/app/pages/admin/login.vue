<script setup lang="ts">
import { logo } from '~/data/content'
import type { AdminUser } from '~/types/admin'

definePageMeta({ layout: false })

useHead({ title: 'Sign in | LEADS Agri Content Studio' })

const { login, logout, user, isAuthenticated } = useSanctumAuth<AdminUser>()
const route = useRoute()
const email = ref('')
const password = ref('')
const showPassword = ref(false)
const submitting = ref(false)
const error = ref('')

const forbidden = computed(() => route.query.error === 'forbidden')
const signedIn = computed(() => isAuthenticated.value && Boolean(user.value))
const signedInIsAdmin = computed(() => Boolean(user.value?.is_admin))

onMounted(() => {
  if (signedInIsAdmin.value) {
    navigateTo('/admin', { replace: true })
  }
})

function readError(value: unknown) {
  const data = (value as { data?: { errors?: Record<string, string[]>, message?: string } })?.data
  return data?.errors?.email?.[0]
    || data?.message
    || 'We could not sign you in. Please check your email and password.'
}

async function submit() {
  if (submitting.value) return

  error.value = ''
  submitting.value = true

  try {
    await login({ email: email.value.trim(), password: password.value })
  }
  catch (value) {
    error.value = readError(value)
  }
  finally {
    submitting.value = false
  }
}

async function signOut() {
  await logout()
  error.value = ''
}
</script>

<template>
  <div class="admin-app admin-auth">
    <aside class="admin-auth-brand">
      <div class="admin-auth-brand-inner">
        <img :src="logo" alt="LEADS Agri">
        <h1>The content behind every harvest.</h1>
        <p>
          One calm workspace for the stories, products, and dealer information that help
          Filipino farmers grow with confidence.
        </p>
      </div>
      <div class="admin-auth-points">
        <span class="admin-auth-point">
          <AdminIcon name="sparkle" :size="13" />
          Publish without a rebuild
        </span>
        <span class="admin-auth-point">
          <AdminIcon name="package" :size="13" />
          Products and dealers in one place
        </span>
        <span class="admin-auth-point">
          <AdminIcon name="shield" :size="13" />
          Secure administrator access
        </span>
      </div>
    </aside>

    <main class="admin-auth-form-wrap">
      <div class="admin-auth-form">
        <div class="admin-eyebrow">LEADS Agri Content Studio</div>

        <template v-if="signedIn && !signedInIsAdmin">
          <h2>Administrator access required</h2>
          <p>
            You are signed in as <strong>{{ user?.email }}</strong>, but this account does not have
            administrator permissions. Sign out and use an admin account to continue.
          </p>
          <button class="admin-btn admin-btn-primary admin-auth-submit" type="button" @click="signOut">
            <AdminIcon name="logout" :size="15" />
            Sign out
          </button>
        </template>

        <template v-else>
          <h2>Welcome back.</h2>
          <p>Sign in with your administrator account to open the content modules.</p>

          <p v-if="forbidden" class="admin-error" style="margin-bottom: 16px;">
            <AdminIcon name="alert" :size="15" />
            This account does not have administrator access.
          </p>

          <form class="admin-auth-fields" @submit.prevent="submit">
            <label class="admin-field">
              <span class="admin-label">Email address</span>
              <input
                v-model="email"
                class="admin-input"
                type="email"
                autocomplete="username"
                placeholder="admin@leadsagri.test"
                required
              >
            </label>

            <label class="admin-field">
              <span class="admin-label">Password</span>
              <span class="admin-password-wrap">
                <input
                  v-model="password"
                  class="admin-input"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="current-password"
                  placeholder="Your password"
                  required
                >
                <button
                  class="admin-password-toggle"
                  type="button"
                  :aria-label="showPassword ? 'Hide password' : 'Show password'"
                  @click="showPassword = !showPassword"
                >
                  <AdminIcon :name="showPassword ? 'eyeOff' : 'eye'" :size="17" />
                </button>
              </span>
            </label>

            <p v-if="error" class="admin-error">
              <AdminIcon name="alert" :size="15" />
              {{ error }}
            </p>

            <button class="admin-btn admin-btn-primary admin-auth-submit" type="submit" :disabled="submitting">
              <AdminIcon :name="submitting ? 'refresh' : 'lock'" :size="15" :class="submitting ? 'admin-spin' : ''" />
              {{ submitting ? 'Signing in…' : 'Sign in to Content Studio' }}
            </button>
          </form>

          <p class="admin-auth-foot">
            This area is reserved for LEADS Agri administrators. Website visitors do not need an account.
          </p>
        </template>

        <NuxtLink class="admin-auth-back" to="/">
          <AdminIcon name="arrowLeft" :size="14" />
          Back to the website
        </NuxtLink>
      </div>
    </main>
  </div>
</template>
