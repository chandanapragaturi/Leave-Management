import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import api from '../api'

export const useAuthStore = defineStore('auth', () => {
  const token = ref(localStorage.getItem('leaveops_token') || null)
  const user = ref(JSON.parse(localStorage.getItem('leaveops_user') || 'null'))

  const isAuthenticated = computed(() => !!token.value && !!user.value)
  const isEmployee = computed(() => user.value?.role === 'employee')
  const isEmployer = computed(() => user.value?.role === 'employer')

  async function register(payload) {
    const { data } = await api.post('/auth/register', payload)
    setAuth(data.token, data.user)
    return data
  }

  async function login(payload) {
    const { data } = await api.post('/auth/login', payload)
    setAuth(data.token, data.user)
    return data
  }

  function setAuth(newToken, newUser) {
    token.value = newToken
    user.value = newUser
    localStorage.setItem('leaveops_token', newToken)
    localStorage.setItem('leaveops_user', JSON.stringify(newUser))
  }

  function logout() {
    token.value = null
    user.value = null
    localStorage.removeItem('leaveops_token')
    localStorage.removeItem('leaveops_user')
  }

  return { token, user, isAuthenticated, isEmployee, isEmployer, register, login, logout }
})
