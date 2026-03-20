<template>
  <nav class="fixed top-0 left-0 right-0 z-50 bg-dark-900/90 backdrop-blur-md border-b border-green-900/50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between h-16">

        <!-- Logo -->
        <router-link to="/dashboard" class="flex items-center gap-3 group">
          <div class="w-8 h-8 border border-green-500 flex items-center justify-center text-green-400 group-hover:bg-green-500 group-hover:text-black transition-all duration-200">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="8" cy="8" r="3"/>
              <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3.05 3.05l1.41 1.41M11.54 11.54l1.41 1.41M3.05 12.95l1.41-1.41M11.54 4.46l1.41-1.41"/>
            </svg>
          </div>
          <span class="font-display text-green-400 text-sm tracking-widest group-hover:text-green-300 transition-colors">LEAVEOPS</span>
        </router-link>

        <!-- Nav Links -->
        <div class="hidden md:flex items-center gap-1">
          <template v-if="auth.isEmployee">
            <NavLink to="/dashboard">MISSION CTRL</NavLink>
            <NavLink to="/apply">APPLY LEAVE</NavLink>
            <NavLink to="/my-leaves">MY REQUESTS</NavLink>
          </template>
          <template v-if="auth.isEmployer">
            <NavLink to="/dashboard">COMMAND CTR</NavLink>
            <NavLink to="/manage">ALL REQUESTS</NavLink>
          </template>
        </div>

        <!-- User Info & Logout -->
        <div class="flex items-center gap-4">
          <div class="hidden sm:flex flex-col items-end">
            <span class="text-green-300 font-display text-xs tracking-wider">{{ auth.user?.name }}</span>
            <span class="text-green-700 text-xs font-body uppercase tracking-widest">{{ auth.user?.role }}</span>
          </div>
          <button @click="handleLogout" class="btn-ghost text-xs py-2 px-4">
            LOGOUT
          </button>
        </div>
      </div>

      <!-- Mobile Nav -->
      <div class="md:hidden pb-3 flex gap-2 flex-wrap">
        <template v-if="auth.isEmployee">
          <router-link to="/dashboard" class="text-green-600 hover:text-green-400 font-display text-xs tracking-widest transition-colors">CTRL</router-link>
          <span class="text-green-900">|</span>
          <router-link to="/apply" class="text-green-600 hover:text-green-400 font-display text-xs tracking-widest transition-colors">APPLY</router-link>
          <span class="text-green-900">|</span>
          <router-link to="/my-leaves" class="text-green-600 hover:text-green-400 font-display text-xs tracking-widest transition-colors">REQUESTS</router-link>
        </template>
        <template v-if="auth.isEmployer">
          <router-link to="/dashboard" class="text-green-600 hover:text-green-400 font-display text-xs tracking-widest transition-colors">CMD</router-link>
          <span class="text-green-900">|</span>
          <router-link to="/manage" class="text-green-600 hover:text-green-400 font-display text-xs tracking-widest transition-colors">MANAGE</router-link>
        </template>
      </div>
    </div>
  </nav>
</template>

<script setup>
import { useAuthStore } from '../store/auth'
import { useRouter } from 'vue-router'
import NavLink from './NavLink.vue'

const auth = useAuthStore()
const router = useRouter()

function handleLogout() {
  auth.logout()
  router.push('/login')
}
</script>
