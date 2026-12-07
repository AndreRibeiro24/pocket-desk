import { describe, it, expect, beforeEach } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore, TOKEN_KEY } from '@/stores/auth'

describe('auth store', () => {
  beforeEach(() => {
    sessionStorage.clear()
    setActivePinia(createPinia())
  })

  it('starts unauthenticated when there is no stored token', () => {
    const auth = useAuthStore()

    expect(auth.token).toBeNull()
    expect(auth.isAuthenticated).toBe(false)
  })

  it('setToken stores the token in state and sessionStorage', () => {
    const auth = useAuthStore()

    auth.setToken('abc')

    expect(auth.token).toBe('abc')
    expect(auth.isAuthenticated).toBe(true)
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe('abc')
  })

  it('logout clears the token everywhere', () => {
    const auth = useAuthStore()

    auth.setToken('abc')
    auth.logout()

    expect(auth.token).toBe(null)
    expect(auth.isAuthenticated).toBe(false)
    expect(sessionStorage.getItem(TOKEN_KEY)).toBe(null)
  })

  it('reads an existing token from sessionStorage', () => {
    sessionStorage.setItem(TOKEN_KEY, 'abc')
    const auth = useAuthStore()

    expect(auth.token).toBe('abc')
  })
})
