<template>
  <router-link
    :to="to"
    class="font-display text-xs tracking-widest px-4 py-2 transition-all duration-200"
    :class="isActive
      ? 'text-black bg-green-500'
      : 'text-green-600 hover:text-green-300 hover:bg-green-950/40'"
  >
    <slot />
  </router-link>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps({ to: String })
const route = useRoute()
const isActive = computed(() => route.path === props.to)
</script>
