<template>
  <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

    <div class="mb-8">
      <div class="flex items-center gap-3 mb-2">
        <div class="w-2 h-2 bg-yellow-500 rounded-full animate-pulse"></div>
        <span class="font-display text-xs text-green-600 tracking-widest">COMMAND CENTER</span>
      </div>
      <h1 class="font-display text-3xl text-green-300 text-glow">MANAGE REQUESTS</h1>
      <p class="text-green-700 font-body text-sm mt-1">Review and action all employee leave requests.</p>
    </div>

    <!-- Filter -->
    <div class="flex gap-2 mb-6 flex-wrap">
      <button
        v-for="f in filters"
        :key="f.value"
        @click="activeFilter = f.value; currentPage = 1; fetchLeaves()"
        :class="activeFilter === f.value ? 'bg-green-500 text-black border-green-500' : 'border-green-800 text-green-700 hover:border-green-600 hover:text-green-500'"
        class="font-display text-xs tracking-widest px-4 py-2 border transition-all duration-200"
      >
        {{ f.label }}
      </button>
    </div>

    <!-- Leaves -->
    <div class="card p-0 overflow-hidden">
      <div v-if="loading" class="text-green-700 font-display text-xs text-center py-12">
        LOADING REQUESTS<span class="animate-blink">_</span>
      </div>

      <div v-else-if="leaves.length === 0" class="text-center py-12">
        <p class="text-green-800 font-body">No leave requests found.</p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full">
          <thead class="border-b border-green-900/50">
            <tr>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest">EMPLOYEE</th>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest">TYPE</th>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest">DURATION</th>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest hidden md:table-cell">REASON</th>
              <th class="text-left px-6 py-4 font-display text-xs text-green-700 tracking-widest">STATUS</th>
              <th class="px-6 py-4 font-display text-xs text-green-700 tracking-widest text-center">ACTION</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-green-900/30">
            <tr v-for="leave in leaves" :key="leave._id" class="hover:bg-green-950/20 transition-colors">
              <td class="px-6 py-4">
                <div class="font-display text-xs text-green-400 tracking-widest">{{ leave.employee?.name }}</div>
                <div class="text-green-800 font-body text-xs">{{ leave.employee?.department }}</div>
                <div class="text-green-900 font-body text-xs">{{ leave.employee?.email }}</div>
              </td>
              <td class="px-6 py-4">
                <span class="font-display text-xs text-green-500 tracking-widest uppercase">{{ leave.leaveType }}</span>
              </td>
              <td class="px-6 py-4">
                <div class="text-green-300 font-body text-sm">{{ formatDate(leave.startDate) }}</div>
                <div class="text-green-700 font-body text-xs">→ {{ formatDate(leave.endDate) }}</div>
                <div class="text-green-800 font-display text-xs">{{ leave.totalDays }} day(s)</div>
              </td>
              <td class="px-6 py-4 hidden md:table-cell max-w-xs">
                <p class="text-green-700 font-body text-sm line-clamp-2">{{ leave.reason }}</p>
              </td>
              <td class="px-6 py-4">
                <StatusBadge :status="leave.status" />
                <div v-if="leave.reviewNote" class="text-green-900 font-body text-xs mt-1 max-w-xs truncate">{{ leave.reviewNote }}</div>
              </td>
              <td class="px-6 py-4">
                <div v-if="leave.status === 'pending'" class="flex flex-col gap-2 items-center">
                  <button @click="openReviewModal(leave, 'approved')" class="w-full font-display text-xs tracking-widest px-3 py-2 border border-green-700 text-green-400 hover:bg-green-500 hover:text-black hover:border-green-500 transition-all duration-200">
                    ✓ APPROVE
                  </button>
                  <button @click="openReviewModal(leave, 'rejected')" class="w-full font-display text-xs tracking-widest px-3 py-2 border border-red-800 text-red-500 hover:bg-red-900/40 hover:border-red-600 transition-all duration-200">
                    ✗ REJECT
                  </button>
                </div>
                <div v-else class="text-center text-green-900 font-display text-xs">
                  {{ leave.reviewedBy ? `BY ${leave.reviewedBy.name.split(' ')[0].toUpperCase()}` : '—' }}
                </div>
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

    <!-- Review Modal -->
    <div v-if="modal.show" class="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" @click.self="modal.show = false">
      <div class="bg-dark-800 terminal-border w-full max-w-md animate-slide-up p-6">
        <div class="flex items-center gap-2 mb-4">
          <div class="w-2 h-2 rounded-full" :class="modal.action === 'approved' ? 'bg-green-500' : 'bg-red-500'"></div>
          <span class="font-display text-xs tracking-widest" :class="modal.action === 'approved' ? 'text-green-600' : 'text-red-600'">
            {{ modal.action === 'approved' ? 'APPROVE REQUEST' : 'REJECT REQUEST' }}
          </span>
        </div>

        <div class="border border-green-900/40 p-4 mb-4 bg-dark-900/50">
          <div class="font-display text-xs text-green-500 mb-1">{{ modal.leave?.employee?.name }} — {{ modal.leave?.leaveType?.toUpperCase() }}</div>
          <div class="text-green-700 font-body text-xs">{{ formatDate(modal.leave?.startDate) }} → {{ formatDate(modal.leave?.endDate) }} ({{ modal.leave?.totalDays }} day(s))</div>
          <p class="text-green-800 font-body text-xs mt-2 italic">{{ modal.leave?.reason }}</p>
        </div>

        <div class="mb-4">
          <label class="block font-display text-xs text-green-600 tracking-widest mb-2">REVIEW NOTE <span class="text-green-800">(optional)</span></label>
          <textarea v-model="modal.note" rows="3" placeholder="Add a note for the employee..." class="input-terminal resize-none text-sm" maxlength="300"></textarea>
        </div>

        <div v-if="modal.error" class="border border-red-800 bg-red-950/30 px-3 py-2 text-red-400 font-body text-sm mb-4">{{ modal.error }}</div>

        <div class="flex gap-3">
          <button @click="submitReview" :disabled="modal.loading" :class="modal.action === 'approved' ? 'btn-primary' : 'bg-red-700 hover:bg-red-600 text-white font-display text-sm px-6 py-3'" class="flex-1 disabled:opacity-40">
            <span v-if="modal.loading">PROCESSING<span class="animate-blink">_</span></span>
            <span v-else>CONFIRM {{ modal.action.toUpperCase() }}</span>
          </button>
          <button @click="modal.show = false" class="btn-ghost text-sm py-3 px-5">CANCEL</button>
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
const activeFilter = ref('')
const currentPage = ref(1)
const totalPages = ref(1)

const modal = ref({ show: false, leave: null, action: '', note: '', loading: false, error: '' })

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
    const { data } = await api.get(`/leaves?${params}`)
    leaves.value = data.leaves
    totalPages.value = data.pages
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

function openReviewModal(leave, action) {
  modal.value = { show: true, leave, action, note: '', loading: false, error: '' }
}

async function submitReview() {
  modal.value.loading = true
  modal.value.error = ''
  try {
    await api.patch(`/leaves/${modal.value.leave._id}/review`, {
      status: modal.value.action,
      reviewNote: modal.value.note
    })
    modal.value.show = false
    await fetchLeaves()
  } catch (err) {
    modal.value.error = err.response?.data?.message || 'Failed to process review.'
  } finally {
    modal.value.loading = false
  }
}

function changePage(p) {
  currentPage.value = p
  fetchLeaves()
}

onMounted(fetchLeaves)
</script>
