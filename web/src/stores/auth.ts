import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const TOKEN_KEY = 'auth_token'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(sessionStorage.getItem(TOKEN_KEY))
  const isAuthenticated = computed(() => token.value !== null)

  function setToken(value: string | null) {
    token.value = value
    if (value) {
      sessionStorage.setItem(TOKEN_KEY, value)
    } else {
      sessionStorage.removeItem(TOKEN_KEY)
    }
  }

  function logout() {
    setToken(null)
  }

  return { token, isAuthenticated, setToken, logout }
})
