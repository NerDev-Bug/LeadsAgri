<script setup lang="ts">
import { bossImage } from '~/data/content'

useHead({ title: 'Boss ng Bukid | LEADS Agri' })
</script>

<template>
  <section class="boss-wrap">
    <div class="muted">
      <NuxtLink to="/">Home</NuxtLink> / Boss ng Bukid
    </div>
    <div class="reference-band boss-reference">
      <img :src="bossImage" alt="Boss ng Bukid. Ang magsasaka ang Boss ng kanyang bukid. LEADS kaagapay.">
      <a
        class="reference-hit top-[65%] left-[5%] h-[12%] w-[29%] transition-colors duration-200 hover:bg-white/15"
        href="https://digisaka.app/forms/seed-distribution"
        target="_blank"
        rel="noopener"
        aria-label="Register Now — Digisaka Seed Distribution Form"
      />
    </div>
  </section>
</template>
