<template>
  <div class="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

    <div class="mb-8">
      <div class="flex items-center gap-3 mb-2">
        <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span class="font-display text-xs text-green-600 tracking-widest">LEAVE APPLICATION</span>
      </div>
      <h1 class="font-display text-3xl text-green-300 text-glow">APPLY FOR LEAVE</h1>
      <p class="text-green-700 font-body text-sm mt-1">Submit a leave request for commander approval.</p>
    </div>

    <div class="card">
      <div v-if="success" class="border border-green-600 bg-green-950/40 px-5 py-4 mb-6 animate-slide-up">
        <span class="font-display text-xs text-green-500 block mb-1">✓ REQUEST SUBMITTED</span>
        <p class="text-green-400 font-body text-sm">Your leave request has been submitted and is pending approval.</p>
        <div class="mt-3 flex gap-3">
          <button @click="resetForm" class="btn-ghost text-xs py-2 px-4">APPLY ANOTHER</button>
          <router-link to="/my-leaves" class="btn-primary text-xs py-2 px-4">VIEW REQUESTS</router-link>
        </div>
      </div>

      <form v-else @submit.prevent="handleSubmit" class="space-y-5">

        <div>
          <label class="block font-display text-xs text-green-600 tracking-widest mb-2">LEAVE_TYPE</label>
          <select v-model="form.leaveType" class="select-terminal" required>
            <option value="" disabled>Select leave type</option>
            <option value="casual">Casual Leave</option>
            <option value="sick">Sick Leave</option>
            <option value="earned">Earned Leave</option>
            <option value="maternity">Maternity Leave</option>
            <option value="paternity">Paternity Leave</option>
            <option value="emergency">Emergency Leave</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-4">
          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">START_DATE</label>
            <input v-model="form.startDate" type="date" :min="today" class="input-terminal" required />
          </div>
          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">END_DATE</label>
            <input v-model="form.endDate" type="date" :min="form.startDate || today" class="input-terminal" required />
          </div>
        </div>

        <!-- Duration preview -->
        <div v-if="duration > 0" class="border border-green-900/50 px-4 py-3 bg-green-950/20">
          <span class="font-display text-xs text-green-600 tracking-widest">DURATION: </span>
          <span class="font-display text-green-400">{{ duration }} DAY(S)</span>
        </div>

        <div>
          <label class="block font-display text-xs text-green-600 tracking-widest mb-2">REASON <span class="text-green-800">(10–500 chars)</span></label>
          <textarea
            v-model="form.reason"
            rows="4"
            placeholder="Describe the reason for your leave request..."
            class="input-terminal resize-none"
            required
            minlength="10"
            maxlength="500"
          ></textarea>
          <div class="text-right text-green-800 font-display text-xs mt-1">{{ form.reason.length }}/500</div>
        </div>

        <div v-if="error" class="border border-red-800 bg-red-950/30 px-4 py-3 text-red-400 font-body text-sm">
          <span class="font-display text-xs text-red-600 block mb-1">ERROR</span>
          {{ error }}
        </div>

        <div class="flex gap-3 pt-2">
          <button type="submit" :disabled="loading" class="btn-primary flex-1">
            <span v-if="loading">SUBMITTING<span class="animate-blink">_</span></span>
            <span v-else>SUBMIT REQUEST</span>
          </button>
          <router-link to="/dashboard" class="btn-ghost text-sm py-3 px-6">CANCEL</router-link>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import api from '../api'

const today = new Date().toISOString().split('T')[0]

const form = ref({ leaveType: '', startDate: '', endDate: '', reason: '' })
const loading = ref(false)
const error = ref('')
const success = ref(false)

const duration = computed(() => {
  if (!form.value.startDate || !form.value.endDate) return 0
  const diff = new Date(form.value.endDate) - new Date(form.value.startDate)
  return Math.ceil(diff / (1000 * 60 * 60 * 24)) + 1
})

function resetForm() {
  form.value = { leaveType: '', startDate: '', endDate: '', reason: '' }
  success.value = false
  error.value = ''
}

async function handleSubmit() {
  error.value = ''

  if (duration.value < 1) {
    error.value = 'End date must be on or after start date.'
    return
  }

  loading.value = true
  try {
    await api.post('/leaves', form.value)
    success.value = true
  } catch (err) {
    error.value = err.response?.data?.message || 'Failed to submit leave request.'
  } finally {
    loading.value = false
  }
}
</script>
