<script setup lang="ts">
import '~/assets/css/admin.css'
import { logo } from '~/data/content'
import type { AdminUser } from '~/types/admin'

definePageMeta({ layout: false })
useHead({ title: 'Sign in' })
const route = useRoute()
const { user, refreshIdentity, logout } = useSanctumAuth<AdminUser>()
const client = useSanctumClient()
const { push, clear } = useAdminToast()
const email = ref('')
const password = ref('')
const setup = ref(false)
const needsCode = ref(false)
const code = ref('')
const confirmation = ref('')
const visible = ref(false)
const busy = ref(false)
const issue = ref(route.query.error === 'forbidden' ? 'This account does not have admin access.' : '')
function openAdmin() {
  const target = route.query.redirect
  const path = typeof target === 'string' && /^\/admin-builder(?:[/?#]|$)/.test(target) ? target : '/admin'
  return navigateTo(path, { replace: true })
}
onMounted(() => { if (user.value?.is_admin) openAdmin() })

function resetForm() {
  setup.value = needsCode.value = visible.value = false
  code.value = password.value = confirmation.value = issue.value = ''
}

async function enter() {
  if (busy.value) return
  busy.value = true
  issue.value = ''
  try {
    if (user.value && !user.value.is_admin) return await logout()
    if (setup.value) {
      if (password.value !== confirmation.value) {
        issue.value = 'The passwords do not match.'
        return
      }
      await client('/api/activate', {
        method: 'POST', retry: 0,
        body: { password: password.value, password_confirmation: confirmation.value, code: code.value || undefined },
      })
    }
    else {
      const result = await client<{ setup_required?: boolean, email_code?: boolean }>('/api/login', {
        method: 'POST', retry: 0, body: { email: email.value.trim(), password: password.value },
      })
      if (result.setup_required) {
        resetForm()
        setup.value = true
        needsCode.value = !!result.email_code
        await nextTick()
        document.getElementById(needsCode.value ? 'setup-code' : 'new-password')?.focus()
        return
      }
    }
    resetForm()
    await refreshIdentity()
    await openAdmin()
    clear()
    push('Signed in as ' + (user.value?.is_superadmin ? 'SuperAdmin' : 'Admin') + '.')
  } catch (err) {
    const error = err as { data?: { errors?: Record<string, string[]> }, status?: number }
    if (user.value) issue.value = 'Could not sign out. Please try again.'
    else if (error.status === 429) issue.value = 'Too many attempts. Wait before trying again.'
    else if ([409,410,419].includes(error.status ?? 0)) {
      resetForm()
      issue.value = 'This session expired or the account changed. Sign in again.'
    }
    else if (error.status === 503) issue.value = 'Verification is unavailable. Contact the site administrator.'
    else if (error.status === 401 || error.status === 422) issue.value = Object.values(error.data?.errors ?? {})[0]?.[0] || 'Check your email address and password.'
    else issue.value = 'Unable to sign in right now. Please try again.'
  } finally { busy.value = false }
}
</script>

<template>
  <div class="admin-app admin-entry">
    <div class="entry-bar">
      <NuxtLink class="entry-logo" to="/"><img :src="logo" alt="Leads Agri" /></NuxtLink>
      <span class="entry-title">Admin</span>
      <NuxtLink class="entry-back" to="/">View website <AdminIcon name="external" :size="14" /></NuxtLink>
    </div>
    <main class="entry-main">
      <div class="entry-body">
        <form class="entry-form" :aria-busy="busy" @submit.prevent="enter">
          <span class="entry-mark"><AdminIcon name="sprout" :size="29" /></span>
          <template v-if="user && !user.is_admin">
            <h1>Admin access required</h1>
            <p>Sign out of {{ user.email }} to use an administrator account.</p>
            <button class="entry-submit" type="submit" :disabled="busy">{{ busy ? 'Signing out…' : 'Sign out' }}</button>
          </template>
          <template v-else-if="setup">
            <h1>Set your password</h1>
            <p v-if="needsCode">Enter the code sent to {{ email }}. It expires in 10 minutes.</p>
            <p v-else>Choose a new password for {{ email }} to finish signing in.</p>
            <input type="hidden" autocomplete="username" :value="email">
            <div v-if="needsCode" class="entry-field">
              <label for="setup-code">Email verification code</label>
              <div class="entry-input">
                <AdminIcon name="mail" :size="17" />
                <input id="setup-code" v-model.trim="code" inputmode="numeric" autocomplete="one-time-code"
                  required pattern="[0-9]{8}" maxlength="8" :readonly="busy" placeholder="8-digit code">
              </div>
            </div>
            <div class="entry-field">
              <label for="new-password">New password</label>
              <div class="entry-input">
                <AdminIcon name="lock" :size="17" />
                <input id="new-password" v-model="password" type="password" autocomplete="new-password"
                  required minlength="15" maxlength="72" :readonly="busy" placeholder="At least 15 characters">
              </div>
            </div>
            <div class="entry-field">
              <label for="confirm-password">Confirm new password</label>
              <div class="entry-input">
                <AdminIcon name="lock" :size="17" />
                <input id="confirm-password" v-model="confirmation" type="password" autocomplete="new-password"
                  required minlength="15" maxlength="72" :readonly="busy" placeholder="Repeat the new password">
              </div>
            </div>
            <button class="entry-submit" :disabled="busy" type="submit">{{ busy ? 'Saving…' : 'Save password and sign in' }}</button>
            <button class="entry-reset" :disabled="busy" type="button" @click="resetForm">Back to sign in</button>
          </template>
          <template v-else>
            <h1>Welcome back</h1>
            <p>Sign in to manage content and messages.</p>
            <div class="entry-field">
              <label for="admin-email">Email address</label>
              <div class="entry-input">
                <AdminIcon name="mail" :size="17" />
                <input id="admin-email" v-model="email" name="email" required type="email" autocomplete="username"
                  autocapitalize="none" :spellcheck="false" placeholder="you@company.com" :readonly="busy" />
              </div>
            </div>
            <div class="entry-field">
              <label for="admin-password">Password</label>
              <div class="entry-input">
                <AdminIcon name="lock" :size="17" />
                <input id="admin-password" v-model="password" name="password" autocomplete="current-password" required
                  :type="visible ? 'text' : 'password'" placeholder="Enter your password" :readonly="busy" />
                <button type="button" aria-controls="admin-password" :aria-label="visible ? 'Hide password' : 'Show password'"
                  @click="visible = !visible"><AdminIcon :name="visible ? 'eyeOff' : 'eye'" :size="17" /></button>
              </div>
            </div>
            <button class="entry-submit" :disabled="busy" type="submit">
              {{ busy ? 'Signing in…' : 'Sign in' }}
              <svg v-if="!busy" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16m-6-6 6 6-6 6"/></svg>
            </button>
          </template>
          <p v-if="issue" class="entry-error" role="alert"><AdminIcon name="alert" :size="17" />{{ issue }}</p>
        </form>
      </div>
      <div class="art-image" aria-hidden="true">
        <img src="/leads/banner-2.webp" alt="" fetchpriority="high" />
        <p lang="fil">Masaganang Ani.<br><em>Maunlad na Buhay.</em></p>
      </div>
    </main>
  </div>
</template>

<style scoped>
.admin-entry {
  display: grid; grid-template-rows: auto 1fr; min-height: 100dvh;
  color: #172a20; background: #fff; font-size: 14px; line-height: 1.5;
}
.entry-bar,.entry-back,.entry-input,.entry-submit,.entry-error { display: flex; align-items: center; }
.entry-bar { height: 68px; gap: 18px; padding-inline: clamp(22px,3.2vw,60px); border-bottom: 1px solid #e3e9e5; }
.entry-logo img { display: block; width: 126px; height: auto; }
.entry-title { padding-left: 18px; border-left: 1px solid #dae2dd; font-size: 14px; font-weight: 600; letter-spacing: -.015em; }
.entry-back { margin-left: auto; gap: 7px; min-height: 40px; color: #42584c; font-size: 13px; font-weight: 550; }
.entry-back:hover { color: #00683c; text-decoration: underline; text-underline-offset: 3px; }
.entry-main { display: grid; grid-template-columns: minmax(440px,44%) minmax(0,1fr); }
.entry-body { display: grid; place-items: center; padding: 52px clamp(30px,4.2vw,86px); }
.entry-form { width: min(100%,376px); min-width: 0; overflow-wrap: anywhere; }
.entry-form .entry-reset { display: block; margin: 16px auto 0; font-weight: 600; color: #07643b; }
.entry-mark { display: grid; place-items: center; width: 48px; height: 48px; color: #ffdb55; border-radius: 13px; background: #006840; }
.entry-form h1 { margin: 21px 0 8px; font-size: clamp(32px,2.8vw,41px); font-weight: 680; letter-spacing: -.045em; line-height: 1.15; }
.entry-form p { color: #607066; font-size: 15px; margin: 0; }
.entry-field { margin-top: 31px; }
.entry-field + .entry-field { margin-top: 19px; }
.entry-field label { display: block; margin-bottom: 7px; font-size: 13px; font-weight: 600; color: #293d32; }
.entry-input { gap: 11px; min-height: 48px; padding-inline: 14px 4px; color: #6b7c73; border: 1px solid #d2dcd6; border-radius: 9px; box-shadow: 0 1px 2px #17382706; }
.entry-input:focus-within { color: var(--ag-green); border-color: var(--ag-green); box-shadow: 0 0 0 3px #08733e17; }
.entry-input input { flex: 1; width: 0; min-width: 0; min-height: 44px; color: #162b21; background: transparent; font-size: 15px; border: 0; outline: none; padding: 0; }
.entry-input input::placeholder { color: #728078; }
.entry-input button { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 7px; }
.entry-input button:hover { background: #f1f6f2; color: #005d3b; }
.entry-form .entry-submit { width: 100%; justify-content: center; gap: 9px; min-height: 48px; margin-top: 26px; border-radius: 9px; color: white; background: #006840; font-size: 15px; font-weight: 600; }
.entry-form .entry-submit:hover { background: #005434; }
.entry-form .entry-submit:disabled { background: #fff1b6; color: #795204; cursor: wait; }
.entry-form p.entry-error { align-items: flex-start; margin: 16px 0 0; padding: 11px 13px; color: #97281e; background: #fff2ef; gap: 9px; border-radius: 8px; font-size: 13px; }
.entry-error svg { flex-shrink: 0; margin-top: 1px; }
.admin-entry :is(a,button):focus-visible { outline: 2px solid #08733e; outline-offset: 3px; }

.art-image { position: relative; overflow: hidden; background: #155732; }
.art-image img { position: absolute; width: 100%; height: 100%; object-fit: cover; object-position: 73% 50%; }
.art-image p { position: absolute; inset: auto 0 0; margin: 0; padding: 18% 8% 10%; color: white; font-size: clamp(34px,4vw,72px); font-weight: 720; line-height: 1.12; letter-spacing: -.045em; background: linear-gradient(transparent,#032e21dd); }
.art-image em { color: #ffdf74; font-style: normal; }
@media(max-width:820px) {
  .entry-main { grid-template-columns: minmax(0,1fr); grid-template-rows: auto 1fr; }
  .entry-body { padding: 34px 24px 46px; }
  .entry-bar { height: 58px; gap: 12px; padding-inline: 20px; }
  .entry-logo img { width: 106px; }
  .entry-title { font-size: 13px; padding-left: 12px; }
  .entry-back { font-size: 12px; }
  .entry-mark,.art-image p { display: none; }
  .entry-form h1 { margin-top: 0; }
  .entry-input input { font-size: 16px; }
  .art-image { grid-row: 1; height: clamp(146px,26dvh,245px); }
}
@media(max-width:395px) { .entry-title { display: none; } }
@media(max-width:820px) and (max-height:660px) {
  .entry-main { grid-template-rows: 1fr; }
  .entry-body { padding-block: 24px; }
  .art-image { display: none; }
  .entry-mark { display: grid; margin-bottom: 17px; width: 40px; height: 40px; }
  .entry-field { margin-top: 22px; }
}
</style>
