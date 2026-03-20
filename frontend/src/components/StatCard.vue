<template>
  <div class="card text-center">
    <div class="font-display text-3xl mb-1" :class="valueClass">{{ value }}</div>
    <div class="font-display text-xs tracking-widest" :class="labelClass">{{ label }}</div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  label: String,
  value: { type: Number, default: 0 },
  color: { type: String, default: 'green' }
})

const valueClass = computed(() => ({
  'text-green-400 text-glow': props.color === 'green',
  'text-yellow-400': props.color === 'yellow',
  'text-red-400': props.color === 'red',
}))

const labelClass = computed(() => ({
  'text-green-700': props.color === 'green',
  'text-yellow-800': props.color === 'yellow',
  'text-red-800': props.color === 'red',
}))
</script>
