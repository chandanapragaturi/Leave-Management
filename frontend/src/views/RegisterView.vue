<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <div class="w-full max-w-md animate-slide-up">

      <!-- Header -->
      <div class="text-center mb-10">
        <router-link to="/login" class="inline-flex items-center gap-2 text-green-700 hover:text-green-500 font-display text-xs tracking-widest mb-6 transition-colors">
          ← BACK TO LOGIN
        </router-link>
        <h1 class="font-display text-2xl text-green-400 tracking-widest text-glow">REQUEST ACCESS</h1>
        <p class="text-green-700 font-body text-sm mt-2">Register as an employee or employer</p>
      </div>

      <!-- Form -->
      <div class="card">
        <div class="flex items-center gap-2 mb-6">
          <div class="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
          <span class="font-display text-xs text-green-600 tracking-widest">NEW OPERATIVE REGISTRATION</span>
        </div>

        <form @submit.prevent="handleRegister" class="space-y-4">
          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">FULL_NAME</label>
            <input v-model="form.name" type="text" placeholder="John Doe" class="input-terminal" required minlength="2" />
          </div>

          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">EMAIL_ADDRESS</label>
            <input v-model="form.email" type="email" placeholder="operative@agency.com" class="input-terminal" required />
          </div>

          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">PASSWORD</label>
            <input v-model="form.password" type="password" placeholder="Min 6 characters" class="input-terminal" required minlength="6" />
          </div>

          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">DEPARTMENT</label>
            <input v-model="form.department" type="text" placeholder="Engineering, HR, Marketing..." class="input-terminal" />
          </div>

          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">ROLE</label>
            <select v-model="form.role" class="select-terminal" required>
              <option value="" disabled>Select your role</option>
              <option value="employee">Employee — Apply for leave</option>
              <option value="employer">Employer — Manage leave requests</option>
            </select>
          </div>

          <div v-if="error" class="border border-red-800 bg-red-950/30 px-4 py-3 text-red-400 font-body text-sm">
            <span class="font-display text-xs text-red-600 block mb-1">ERROR</span>
            {{ error }}
          </div>

          <button type="submit" :disabled="loading" class="btn-primary w-full mt-2">
            <span v-if="loading">REGISTERING<span class="animate-blink">_</span></span>
            <span v-else>CREATE ACCOUNT</span>
          </button>
        </form>

        <div class="mt-6 pt-6 border-t border-green-900/50 text-center">
          <span class="text-green-800 font-body text-sm">Already have access? </span>
          <router-link to="/login" class="text-green-500 hover:text-green-300 font-display text-xs tracking-wider transition-colors">
            LOGIN →
          </router-link>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../store/auth'

const router = useRouter()
const auth = useAuthStore()

const form = ref({ name: '', email: '', password: '', role: '', department: '' })
const loading = ref(false)
const error = ref('')

async function handleRegister() {
  error.value = ''
  loading.value = true
  try {
    await auth.register(form.value)
    router.push('/dashboard')
  } catch (err) {
    error.value = err.response?.data?.message || 'Registration failed. Try again.'
  } finally {
    loading.value = false
  }
}
</script>
