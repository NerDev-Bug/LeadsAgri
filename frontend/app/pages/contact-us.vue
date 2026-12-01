<script setup lang="ts">
useHead({ title: 'Contact Us | LEADS Agri' })

const sent = ref(false)
const topics = ['Product Information', 'Dealer Inquiry', 'Boss ng Bukid', 'Partnership', 'General Inquiry']

function submit() {
  sent.value = true
}
</script>

<template>
  <div>
    <PageHeading title="Contact Us" summary="We're here to help." />
    <section>
      <form class="grid max-w-[600px] gap-3" @submit.prevent="submit">
        <label v-for="field in ['Full Name', 'Email Address', 'Mobile Number', 'Province', 'City / Municipality']" :key="field">
          {{ field }}
          <input class="w-full" required :type="field === 'Email Address' ? 'email' : 'text'" :placeholder="field">
        </label>
        <select required>
          <option value="" disabled selected>Inquiry type</option>
          <option v-for="topic in topics" :key="topic">{{ topic }}</option>
        </select>
        <textarea required placeholder="Your Message" />
        <label>
          <input type="checkbox" required>
          I agree to the processing of my information for this inquiry.
        </label>
        <button class="transition duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_16px_#08733e24] active:translate-y-0" type="submit">Submit Inquiry</button>
      </form>
      <p v-if="sent">This preview stores the inquiry on the page only. Connect it to the Laravel API when the contact endpoint is ready.</p>
    </section>
  </div>
</template>
