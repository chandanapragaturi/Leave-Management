<template>
  <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

    <div class="flex items-start justify-between mb-8">
      <div>
        <div class="flex items-center gap-3 mb-2">
          <div class="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span class="font-display text-xs text-green-600 tracking-widest">LEAVE HISTORY</span>
        </div>
        <h1 class="font-display text-3xl text-green-300 text-glow">MY REQUESTS</h1>
        <p class="text-green-700 font-body text-sm mt-1">Track all your submitted leave requests.</p>
      </div>
      <router-link to="/apply" class="btn-primary text-xs">+ NEW REQUEST</router-link>
    </div>

    <!-- Filter -->
    <div class="flex gap-2 mb-6 flex-wrap">
      <button
        v-for="f in filters"
        :key="f.value"
        @click="activeFilter = f.value; fetchLeaves()"
        :class="activeFilter === f.value ? 'bg-green-500 text-black border-green-500' : 'border-green-800 text-green-700 hover:border-green-600 hover:text-green-500'"
        class="font-display text-xs tracking-widest px-4 py-2 border transition-all duration-200"
      >
        {{ f.label }}
      </button>
    </div>

    <!-- Table -->
    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="text-green-700 font-display text-xs text-center py-12">
        LOADING RECORDS<span class="animate-blink">_</span>
      </div>

      <div v-else-if="leaves.length === 0" class="text-center py-12">
        <p class="text-green-800 font-body">No records found.</p>
        <router-link to="/apply" class="text-green-600 hover:text-green-400 font-display text-xs tracking-widest mt-2 inline-block transition-colors">APPLY FOR LEAVE →</router-link>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full">
          <thead class="border-b border-green-900/50">
            <tr>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest">TYPE</th>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest">DURATION</th>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest hidden md:table-cell">REASON</th>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest">STATUS</th>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest hidden lg:table-cell">REVIEW NOTE</th>
              <th class="px-6 py-4"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-green-900/30">
            <tr v-for="leave in leaves" :key="leave._id" class="hover:bg-green-950/20 transition-colors">
              <td class="px-6 py-4">
                <span class="font-display text-xs text-green-400 tracking-widest uppercase">{{ leave.leaveType }}</span>
              </td>
              <td class="px-6 py-4">
                <div class="text-green-300 font-body text-sm">{{ formatDate(leave.startDate) }}</div>
                <div class="text-green-700 font-body text-xs">→ {{ formatDate(leave.endDate) }}</div>
                <div class="text-green-800 font-display text-xs">{{ leave.totalDays }} day(s)</div>
              </td>
              <td class="px-6 py-4 hidden md:table-cell max-w-xs">
                <p class="text-green-700 font-body text-sm truncate">{{ leave.reason }}</p>
              </td>
              <td class="px-6 py-4">
                <StatusBadge :status="leave.status" />
              </td>
              <td class="px-6 py-4 hidden lg:table-cell">
                <p class="text-green-800 font-body text-xs">{{ leave.reviewNote || '—' }}</p>
              </td>
              <td class="px-6 py-4 text-right">
                <button
                  v-if="leave.status === 'pending'"
                  @click="cancelLeave(leave._id)"
                  class="btn-danger text-xs py-1.5 px-3"
                  :disabled="cancelling === leave._id"
                >
                  {{ cancelling === leave._id ? '...' : 'CANCEL' }}
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="flex items-center justify-between px-6 py-4 border-t border-green-900/30">
        <span class="font-display text-xs text-green-700">PAGE {{ currentPage }} / {{ totalPages }}</span>
        <div class="flex gap-2">
          <button @click="changePage(currentPage - 1)" :disabled="currentPage === 1" class="btn-ghost text-xs py-2 px-4 disabled:opacity-30">← PREV</button>
          <button @click="changePage(currentPage + 1)" :disabled="currentPage === totalPages" class="btn-ghost text-xs py-2 px-4 disabled:opacity-30">NEXT →</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'
import StatusBadge from '../components/StatusBadge.vue'

const leaves = ref([])
const loading = ref(true)
const cancelling = ref(null)
const activeFilter = ref('')
const currentPage = ref(1)
const totalPages = ref(1)

const filters = [
  { label: 'ALL', value: '' },
  { label: 'PENDING', value: 'pending' },
  { label: 'APPROVED', value: 'approved' },
  { label: 'REJECTED', value: 'rejected' },
]

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
}

async function fetchLeaves() {
  loading.value = true
  try {
    const params = new URLSearchParams({ page: currentPage.value, limit: 10 })
    if (activeFilter.value) params.append('status', activeFilter.value)
    const { data } = await api.get(`/leaves/my?${params}`)
    leaves.value = data.leaves
    totalPages.value = data.pages
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

async function cancelLeave(id) {
  if (!confirm('Cancel this leave request?')) return
  cancelling.value = id
  try {
    await api.delete(`/leaves/${id}`)
    await fetchLeaves()
  } catch (err) {
    alert(err.response?.data?.message || 'Failed to cancel leave.')
  } finally {
    cancelling.value = null
  }
}

function changePage(p) {
  currentPage.value = p
  fetchLeaves()
}

onMounted(fetchLeaves)
</script>
