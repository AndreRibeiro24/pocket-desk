import { describe, it, expect, beforeEach, vi } from 'vitest'
import { setActivePinia, createPinia } from 'pinia'
import { useAuthStore } from '@/stores/auth'
import { apiFetch } from '@/api'

vi.mock('@/router', () => ({
  default: { push: vi.fn() },
}))
import router from '@/router'

const fetchMock = vi.fn()

beforeEach(() => {
  sessionStorage.clear()
  setActivePinia(createPinia())
  fetchMock.mockReset()
  vi.stubGlobal('fetch', fetchMock)
  vi.mocked(router.push).mockClear()
})

describe('apiFetch', () => {
  it('logs out and redirects to /login on 401', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 401 }))
    const auth = useAuthStore()
    auth.setToken('expired')

    await apiFetch('/api/system/info')

    expect(auth.isAuthenticated).toBe(false)
    expect(router.push).toHaveBeenCalledWith('/login')
  })

  it('sends the Authorization header when there is a token', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))
    useAuthStore().setToken('my-token')

    await apiFetch('/api/system/info')

    const [, options] = fetchMock.mock.calls[0]!
    const headers = new Headers(options.headers)
    expect(headers.get('Authorization')).toBe('Bearer my-token')
  })

  it('does not send the header without a token', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))
    await apiFetch('/api/system/info')

    const [, options] = fetchMock.mock.calls[0]!
    const headers = new Headers(options.headers)
    expect(headers.get('Authorization')).toBeNull()
  })

  it('keeps the session on a 200', async () => {
    fetchMock.mockResolvedValue(new Response('{}', { status: 200 }))
    const auth = useAuthStore()
    auth.setToken('valid')

    await apiFetch('/api/system/info')

    expect(auth.isAuthenticated).toBe(true)
    expect(router.push).not.toHaveBeenCalled()
  })
})
