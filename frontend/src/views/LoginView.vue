<template>
  <div class="min-h-screen flex items-center justify-center p-4">
    <div class="w-full max-w-md animate-slide-up">

      <!-- Header -->
      <div class="text-center mb-10">
        <div class="inline-flex items-center justify-center w-16 h-16 border border-green-500 mb-6 relative">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none" class="text-green-400">
            <circle cx="16" cy="16" r="6" stroke="currentColor" stroke-width="1.5"/>
            <circle cx="16" cy="16" r="12" stroke="currentColor" stroke-width="0.5" opacity="0.4"/>
            <line x1="16" y1="1" x2="16" y2="7" stroke="currentColor" stroke-width="1.5"/>
            <line x1="16" y1="25" x2="16" y2="31" stroke="currentColor" stroke-width="1.5"/>
            <line x1="1" y1="16" x2="7" y2="16" stroke="currentColor" stroke-width="1.5"/>
            <line x1="25" y1="16" x2="31" y2="16" stroke="currentColor" stroke-width="1.5"/>
          </svg>
          <div class="absolute inset-0 border border-green-500/20 animate-ping" style="animation-duration:3s;"></div>
        </div>
        <h1 class="font-display text-2xl text-green-400 tracking-widest text-glow">LEAVEOPS</h1>
        <p class="text-green-700 font-body text-sm mt-2 tracking-widest">MISSION LEAVE CONTROL SYSTEM</p>
        <div class="flex items-center gap-2 justify-center mt-3">
          <div class="h-px flex-1 bg-green-900/50"></div>
          <span class="text-green-800 font-display text-xs">AUTHENTICATE</span>
          <div class="h-px flex-1 bg-green-900/50"></div>
        </div>
      </div>

      <!-- Form -->
      <div class="card">
        <div class="flex items-center gap-2 mb-6">
          <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span class="font-display text-xs text-green-600 tracking-widest">SYSTEM LOGIN</span>
        </div>

        <form @submit.prevent="handleLogin" class="space-y-4">
          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">EMAIL_ADDRESS</label>
            <input
              v-model="form.email"
              type="email"
              placeholder="operative@agency.com"
              class="input-terminal"
              required
              autocomplete="email"
            />
          </div>

          <div>
            <label class="block font-display text-xs text-green-600 tracking-widest mb-2">PASSWORD</label>
            <input
              v-model="form.password"
              type="password"
              placeholder="••••••••"
              class="input-terminal"
              required
              autocomplete="current-password"
            />
          </div>

          <div v-if="error" class="border border-red-800 bg-red-950/30 px-4 py-3 text-red-400 font-body text-sm">
            <span class="font-display text-xs text-red-600 block mb-1">ERROR</span>
            {{ error }}
          </div>

          <button type="submit" :disabled="loading" class="btn-primary w-full mt-2">
            <span v-if="loading">AUTHENTICATING<span class="animate-blink">_</span></span>
            <span v-else">INITIATE LOGIN</span>
          </button>
        </form>

        <div class="mt-6 pt-6 border-t border-green-900/50 text-center">
          <span class="text-green-800 font-body text-sm">No access credentials? </span>
          <router-link to="/register" class="text-green-500 hover:text-green-300 font-display text-xs tracking-wider transition-colors">
            REQUEST ACCESS →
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

const form = ref({ email: '', password: '' })
const loading = ref(false)
const error = ref('')

async function handleLogin() {
  error.value = ''
  loading.value = true
  try {
    await auth.login(form.value)
    router.push('/dashboard')
  } catch (err) {
    error.value = err.response?.data?.message || 'Authentication failed. Check credentials.'
  } finally {
    loading.value = false
  }
}
</script>
