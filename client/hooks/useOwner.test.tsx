// @vitest-environment jsdom
import { act, cleanup, renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { sampleOwner } from '../data/sampleData'
import { useOwner } from './useOwner'

const { emitAuthEvent, getMyOwner, getSession, onAuthStateChange } =
  vi.hoisted(() => {
    let listener:
      | ((event: string, session: { user: { id: string } } | null) => void)
      | undefined

    return {
      emitAuthEvent: vi.fn(
        (event: string, session: { user: { id: string } } | null) =>
          listener?.(event, session),
      ),
      getMyOwner: vi.fn(),
      getSession: vi.fn(),
      onAuthStateChange: vi.fn(
        (
          callback: (
            event: string,
            session: { user: { id: string } } | null,
          ) => void,
        ) => {
          listener = callback
          return { data: { subscription: { unsubscribe: vi.fn() } } }
        },
      ),
    }
  })

vi.mock('../../supabase', () => ({
  supabase: { auth: { getSession, onAuthStateChange } },
}))

vi.mock('../apis/owners', () => ({ getMyOwner }))

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )

  return { queryClient, wrapper }
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('useOwner', () => {
  it('loads the owner from the existing Supabase session', async () => {
    getSession.mockResolvedValue({
      data: { session: { user: { id: sampleOwner.auth_id } } },
      error: null,
    })
    getMyOwner.mockResolvedValue(sampleOwner)
    const { queryClient, wrapper } = createWrapper()

    const { result } = renderHook(() => useOwner(), { wrapper })

    await waitFor(() => expect(result.current.data).toEqual(sampleOwner))

    expect(getMyOwner).toHaveBeenCalledOnce()
    queryClient.clear()
  })

  it('waits for the existing session if the initial auth event has no session', async () => {
    let resolveSession: (value: {
      data: { session: { user: { id: string } } }
      error: null
    }) => void = () => {}
    getSession.mockReturnValue(
      new Promise((resolve) => {
        resolveSession = resolve
      }),
    )
    getMyOwner.mockResolvedValue(sampleOwner)
    const { queryClient, wrapper } = createWrapper()

    const { result } = renderHook(() => useOwner(), { wrapper })

    await waitFor(() => expect(onAuthStateChange).toHaveBeenCalledOnce())
    act(() => emitAuthEvent('INITIAL_SESSION', null))
    expect(getMyOwner).not.toHaveBeenCalled()

    await act(async () => {
      resolveSession({
        data: { session: { user: { id: sampleOwner.auth_id } } },
        error: null,
      })
    })

    await waitFor(() => expect(result.current.data).toEqual(sampleOwner))
    expect(getMyOwner).toHaveBeenCalledOnce()
    queryClient.clear()
  })
})
