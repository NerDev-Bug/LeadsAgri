<script setup lang="ts">
import '~/assets/css/admin.css'
import { logo } from '~/data/content'
import type { AdminUser } from '~/types/admin'

definePageMeta({ layout: false })
useHead({ title: 'Sign in · LEADS Agri Site Editor' })
const route = useRoute()
const { user, login, logout } = useSanctumAuth<AdminUser>()
const email = ref('')
const password = ref('')
const visible = ref(false)
const busy = ref(false)
const issue = ref(route.query.error === 'forbidden' ? 'This account does not have access to the editor.' : '')
onMounted(() => { if (user.value?.is_admin) navigateTo('/admin/builder', { replace: true }) })

async function enter() {
  if (busy.value) return
  busy.value = true
  issue.value = ''
  try {
    if (user.value && !user.value.is_admin) await logout()
    else await login({ email: email.value.trim(), password: password.value })
  } catch (err) {
    const error = err as { data?: { errors?: { email?: string[] } }, status?: number }
    if (user.value) issue.value = 'Could not sign out. Please try again.'
    else if (error.status === 429) issue.value = 'Too many attempts. Wait a moment and try again.'
    else if (error.status === 401 || error.status === 422) issue.value = error.data?.errors?.email?.[0] || 'Check your email address and password.'
    else issue.value = 'Unable to sign in right now. Please try again.'
  } finally { busy.value = false }
}
</script>

<template>
  <div class="admin-app editor-entry">
    <div class="entry-bar">
      <NuxtLink class="entry-logo" to="/"><img :src="logo" alt="LEADS Agri" /></NuxtLink>
      <span class="entry-title">Site editor</span>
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
          <template v-else>
            <h1>Welcome back</h1>
            <p>Sign in to edit the LEADS Agri website.</p>
            <div class="entry-field">
              <label for="editor-email">Email address</label>
              <div class="entry-input">
                <AdminIcon name="mail" :size="17" />
                <input id="editor-email" v-model="email" name="email" required type="email" autocomplete="username"
                  autocapitalize="none" :spellcheck="false" placeholder="you@company.com" :readonly="busy" />
              </div>
            </div>
            <div class="entry-field">
              <label for="editor-password">Password</label>
              <div class="entry-input">
                <AdminIcon name="lock" :size="17" />
                <input id="editor-password" v-model="password" name="password" autocomplete="current-password" required
                  :type="visible ? 'text' : 'password'" placeholder="Enter your password" :readonly="busy" />
                <button type="button" aria-controls="editor-password" :aria-label="visible ? 'Hide password' : 'Show password'"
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
      <div class="entry-canvas" aria-hidden="true">
        <div class="entry-art">
          <div class="frame-caption"><AdminIcon name="desktop" :size="15" />Homepage</div>
          <div class="art-image">
            <img src="/leads/banner-2.webp" alt="" fetchpriority="high" />
          </div>
          <div class="art-copy" lang="fil">
            Masaganang Ani.<br><em>Maunlad na Buhay.</em>
            <i v-for="corner in 4" :key="corner" class="art-grip"></i>
            <div class="art-pointer">
              <svg viewBox="0 0 32 34" fill="#ffdc5b" stroke="#fff" stroke-width="2" stroke-linejoin="round">
                <path d="M3 2 29 20 16 21 9 32Z"/>
              </svg>
              <span>Editor</span>
            </div>
          </div>
          <div class="art-palette">
            <span v-for="color in ['#004c33','#08733e','#79a52e','#e7f3e2','#ffd24c']" :key="color" :style="{ backgroundColor: color }"></span>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.editor-entry {
  display: grid; grid-template-rows: auto 1fr; min-height: 100dvh;
  color: #172a20; background: #fff; font-size: 14px; line-height: 1.5;
}
.entry-bar,.entry-back,.entry-input,.entry-submit,.entry-error,.frame-caption,.art-palette { display: flex; align-items: center; }
.entry-bar { height: 68px; gap: 18px; padding-inline: clamp(22px,3.2vw,60px); border-bottom: 1px solid #e3e9e5; }
.entry-logo img { display: block; width: 126px; height: auto; }
.entry-title { padding-left: 18px; border-left: 1px solid #dae2dd; font-size: 14px; font-weight: 600; letter-spacing: -.015em; }
.entry-back { margin-left: auto; gap: 7px; min-height: 40px; color: #42584c; font-size: 13px; font-weight: 550; }
.entry-back:hover { color: #00683c; text-decoration: underline; text-underline-offset: 3px; }
.entry-main { display: grid; grid-template-columns: minmax(440px,44%) minmax(0,1fr); }
.entry-body { display: grid; place-items: center; padding: 52px clamp(30px,4.2vw,86px); }
.entry-form { width: min(100%,376px); min-width: 0; overflow-wrap: anywhere; }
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
.entry-form .entry-submit:disabled { opacity: .74; cursor: wait; }
.entry-form p.entry-error { align-items: flex-start; margin: 16px 0 0; padding: 11px 13px; color: #97281e; background: #fff2ef; gap: 9px; border-radius: 8px; font-size: 13px; }
.entry-error svg { flex-shrink: 0; margin-top: 1px; }
.editor-entry :is(a,button):focus-visible { outline: 2px solid #08733e; outline-offset: 3px; }

.entry-canvas {
  display: grid; place-items: center; padding: 58px 0; overflow: hidden;
  border-left: 1px solid #e1e9e3; background-color: #edf4ee;
  background-image: radial-gradient(#94ad9d71 .8px,transparent 1px), linear-gradient(130deg,#f3f7f4,#e4f0e7);
  background-size: 17px 17px,100% 100%;
}
.entry-art { position: relative; width: min(76%,74dvh,740px); min-width: min(76%,380px); aspect-ratio: 1.14; container-type: inline-size; }
.frame-caption { position: absolute; left: 0; bottom: calc(100% + 9px); gap: 7px; color: #496655; font-size: 12px; font-weight: 550; }
.art-image { position: absolute; inset: 0; overflow: hidden; border-radius: 3px; box-shadow: 0 14px 40px #10352221, 0 2px 5px #142f1f0e; background: #155732; }
.art-image img { width: 100%; height: 100%; object-fit: cover; object-position: 74% 50%; }
.art-image::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg,#032e21ed 0%,#07362496 28%,transparent 62%); }
.art-copy { position: absolute; left: 7.5%; bottom: 12%; width: max-content; padding: 1.4cqw 2cqw 1.8cqw; border: 1.5px solid #ffdf74; color: white; font-size: 7.25cqw; font-weight: 720; line-height: 1.12; letter-spacing: -.045em; }
.art-copy em { color: #ffdf74; font-style: normal; }
.art-grip { width: 1.45cqw; aspect-ratio: 1; background: white; border: 1.5px solid #e5b421; position: absolute; transform: translate(-50%,-50%); left: 0; top: 0; }
.art-grip:nth-of-type(even) { left: 100%; }
.art-grip:nth-of-type(n+3) { top: 100%; }
.art-pointer { position: absolute; left: 97%; top: 94%; font-size: clamp(11px,2.35cqw,15px); letter-spacing: -.01em; font-weight: 650; line-height: 1; filter: drop-shadow(0 2px 3px #0e190d22); }
.art-pointer svg { width: 5.5cqw; }
.art-pointer span { display: block; margin: -1.5cqw 0 0 4.6cqw; padding: 1.3cqw 2.1cqw; color: #332c09; border-radius: 0 8px 8px 8px; background: #ffdc5b; }
.art-palette { position: absolute; right: -6%; top: -7%; padding: 1.65cqw; gap: 1.2cqw; border-radius: 2.6cqw; background: white; box-shadow: 0 6px 19px #172c1f20,0 1px 3px #172c1f0d; }
.art-palette span { width: 5.35cqw; aspect-ratio: 1; border-radius: 1.2cqw; }
@media(max-width:820px) {
  .entry-main { grid-template-columns: minmax(0,1fr); grid-template-rows: auto 1fr; }
  .entry-body { padding: 34px 24px 46px; }
  .entry-bar { height: 58px; gap: 12px; padding-inline: 20px; }
  .entry-logo img { width: 106px; }
  .entry-title { font-size: 13px; padding-left: 12px; }
  .entry-back { font-size: 12px; }
  .entry-mark,.art-copy,.frame-caption { display: none; }
  .entry-form h1 { margin-top: 0; }
  .entry-input input { font-size: 16px; }
  .entry-canvas { grid-row: 1; height: clamp(146px,26dvh,245px); border-left: 0; border-bottom: 1px solid #e0e8e1; padding: 20px 0; }
  .entry-art { width: min(78%,485px); height: 100%; aspect-ratio: auto; min-width: 0; }
  .art-image::after { display: none; }
  .art-image img { object-position: 70% 50%; }
  .art-palette { left: -6%; right: auto; }
}
@media(max-width:395px) { .entry-title { display: none; } }
@media(max-width:820px) and (max-height:660px) {
  .entry-main { grid-template-rows: 1fr; }
  .entry-body { padding-block: 24px; }
  .entry-canvas { display: none; }
  .entry-mark { display: grid; margin-bottom: 17px; width: 40px; height: 40px; }
  .entry-field { margin-top: 22px; }
}
</style>
