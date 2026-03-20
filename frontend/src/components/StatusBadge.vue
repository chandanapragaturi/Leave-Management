<template>
  <span :class="badgeClass" class="text-xs font-display tracking-widest uppercase">
    <span class="inline-block w-1.5 h-1.5 rounded-full mr-1.5 align-middle" :class="dotClass"></span>
    {{ status }}
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ status: String })

const badgeClass = computed(() => ({
  'badge-pending': props.status === 'pending',
  'badge-approved': props.status === 'approved',
  'badge-rejected': props.status === 'rejected',
}))

const dotClass = computed(() => ({
  'bg-yellow-400 animate-pulse': props.status === 'pending',
  'bg-green-400': props.status === 'approved',
  'bg-red-400': props.status === 'rejected',
}))
</script>
