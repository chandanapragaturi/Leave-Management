<template>
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

    <!-- Header -->
    <div class="mb-10">
      <div class="flex items-center gap-3 mb-2">
        <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
        <span class="font-display text-xs text-green-600 tracking-widest">
          {{ auth.isEmployer ? 'COMMAND CENTER' : 'MISSION CONTROL' }}
        </span>
      </div>
      <h1 class="font-display text-3xl text-green-300 text-glow">
        WELCOME, {{ auth.user?.name?.toUpperCase() }}
      </h1>
      <p class="text-green-700 font-body text-sm mt-1">
        {{ auth.isEmployer ? 'Manage your team\'s leave requests from mission control.' : 'Submit and track your leave requests.' }}
      </p>
    </div>

    <!-- Employee Dashboard -->
    <template v-if="auth.isEmployee">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        <StatCard label="TOTAL REQUESTS" :value="stats.total" color="green" />
        <StatCard label="PENDING" :value="stats.pending" color="yellow" />
        <StatCard label="APPROVED" :value="stats.approved" color="green" />
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
        <router-link to="/apply" class="card hover:terminal-border-active transition-all duration-200 group cursor-pointer block">
          <div class="flex items-start justify-between mb-4">
            <div class="w-10 h-10 border border-green-700 flex items-center justify-center text-green-500 group-hover:bg-green-500 group-hover:text-black transition-all">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
              </svg>
            </div>
            <span class="text-green-800 group-hover:text-green-500 font-display text-xs transition-colors">→</span>
          </div>
          <h3 class="font-display text-green-300 tracking-widest mb-1">APPLY FOR LEAVE</h3>
          <p class="text-green-700 font-body text-sm">Submit a new leave request with details and reason.</p>
        </router-link>

        <router-link to="/my-leaves" class="card hover:terminal-border-active transition-all duration-200 group cursor-pointer block">
          <div class="flex items-start justify-between mb-4">
            <div class="w-10 h-10 border border-green-700 flex items-center justify-center text-green-500 group-hover:bg-green-500 group-hover:text-black transition-all">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <span class="text-green-800 group-hover:text-green-500 font-display text-xs transition-colors">→</span>
          </div>
          <h3 class="font-display text-green-300 tracking-widest mb-1">MY REQUESTS</h3>
          <p class="text-green-700 font-body text-sm">View status of all your submitted leave requests.</p>
        </router-link>
      </div>

      <!-- Recent Leaves -->
      <div class="card">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-green-500 rounded-full"></div>
            <span class="font-display text-xs text-green-600 tracking-widest">RECENT REQUESTS</span>
          </div>
          <router-link to="/my-leaves" class="font-display text-xs text-green-700 hover:text-green-400 tracking-wider transition-colors">VIEW ALL →</router-link>
        </div>

        <div v-if="loading" class="text-green-700 font-display text-xs text-center py-8">
          LOADING<span class="animate-blink">_</span>
        </div>
        <div v-else-if="recentLeaves.length === 0" class="text-center py-8">
          <p class="text-green-800 font-body text-sm">No leave requests found.</p>
          <router-link to="/apply" class="text-green-600 hover:text-green-400 font-display text-xs tracking-widest mt-2 inline-block transition-colors">APPLY NOW →</router-link>
        </div>
        <div v-else class="space-y-3">
          <div v-for="leave in recentLeaves" :key="leave._id" class="flex items-center justify-between p-4 border border-green-900/30 hover:border-green-700/40 transition-colors">
            <div>
              <div class="font-display text-xs text-green-500 tracking-widest uppercase mb-1">{{ leave.leaveType }}</div>
              <div class="text-green-700 font-body text-xs">{{ formatDate(leave.startDate) }} → {{ formatDate(leave.endDate) }} · {{ leave.totalDays }} day(s)</div>
            </div>
            <StatusBadge :status="leave.status" />
          </div>
        </div>
      </div>
    </template>

    <!-- Employer Dashboard -->
    <template v-if="auth.isEmployer">
      <div class="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-10">
        <StatCard label="TOTAL REQUESTS" :value="stats.total" color="green" />
        <StatCard label="PENDING" :value="stats.pending" color="yellow" />
        <StatCard label="APPROVED" :value="stats.approved" color="green" />
        <StatCard label="REJECTED" :value="stats.rejected" color="red" />
      </div>

      <div class="card">
        <div class="flex items-center justify-between mb-6">
          <div class="flex items-center gap-2">
            <div class="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
            <span class="font-display text-xs text-green-600 tracking-widest">PENDING REVIEW</span>
          </div>
          <router-link to="/manage" class="font-display text-xs text-green-700 hover:text-green-400 tracking-wider transition-colors">MANAGE ALL →</router-link>
        </div>

        <div v-if="loading" class="text-green-700 font-display text-xs text-center py-8">
          LOADING<span class="animate-blink">_</span>
        </div>
        <div v-else-if="pendingLeaves.length === 0" class="text-center py-8">
          <p class="text-green-800 font-body text-sm">No pending leave requests. All clear.</p>
        </div>
        <div v-else class="space-y-3">
          <div v-for="leave in pendingLeaves" :key="leave._id" class="flex items-center justify-between p-4 border border-yellow-900/30 hover:border-yellow-700/40 transition-colors">
            <div>
              <div class="font-display text-xs text-green-400 tracking-widest mb-1">{{ leave.employee?.name }}</div>
              <div class="text-green-700 font-body text-xs uppercase">{{ leave.leaveType }} · {{ leave.totalDays }} day(s)</div>
              <div class="text-green-800 font-body text-xs mt-0.5">{{ formatDate(leave.startDate) }} → {{ formatDate(leave.endDate) }}</div>
            </div>
            <StatusBadge :status="leave.status" />
          </div>
        </div>
      </div>
    </template>

  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useAuthStore } from '../store/auth'
import api from '../api'
import StatusBadge from '../components/StatusBadge.vue'
import StatCard from '../components/StatCard.vue'

const auth = useAuthStore()
const loading = ref(true)
const recentLeaves = ref([])
const pendingLeaves = ref([])
const stats = ref({ total: 0, pending: 0, approved: 0, rejected: 0 })

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

onMounted(async () => {
  try {
    if (auth.isEmployee) {
      const { data } = await api.get('/leaves/my?limit=5')
      recentLeaves.value = data.leaves
      stats.value.total = data.total
      stats.value.pending = data.leaves.filter(l => l.status === 'pending').length
      stats.value.approved = data.leaves.filter(l => l.status === 'approved').length

      // Get full count stats
      const all = await api.get('/leaves/my')
      stats.value = {
        total: all.data.total,
        pending: all.data.leaves.filter(l => l.status === 'pending').length,
        approved: all.data.leaves.filter(l => l.status === 'approved').length,
        rejected: all.data.leaves.filter(l => l.status === 'rejected').length,
      }
      const recent = await api.get('/leaves/my?limit=5')
      recentLeaves.value = recent.data.leaves
    }

    if (auth.isEmployer) {
      const [statsRes, pendingRes] = await Promise.all([
        api.get('/leaves/stats'),
        api.get('/leaves?status=pending&limit=5')
      ])
      stats.value = statsRes.data.stats
      pendingLeaves.value = pendingRes.data.leaves
    }
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
})
</script>
