// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import type { AppNotification } from '../apis/notifications'
import { sampleOwner } from '../data/sampleData'
import { useOwner } from '../hooks/useOwner'
import { useNotifications } from '../hooks/useNotifications'
import { usePushNotifications } from '../hooks/usePushNotifications'
import Notifications from './Notifications'

vi.mock('../hooks/useOwner', () => ({ useOwner: vi.fn() }))
vi.mock('../hooks/useNotifications', () => ({ useNotifications: vi.fn() }))
vi.mock('../hooks/usePushNotifications', () => ({ usePushNotifications: vi.fn() }))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('Notifications page', () => {
  it('shows unread alerts and the browser push opt-in', () => {
    const notification: AppNotification = {
      id: 8,
      recipient_owner_id: sampleOwner.id,
      type: 'message',
      match_id: 42,
      message_id: 77,
      title: 'Rover sent a message',
      body: 'Hello there',
      created_at: '2026-12-01T00:00:00.000Z',
      read_at: null,
    }

    vi.mocked(useOwner).mockReturnValue({
      data: sampleOwner,
      isPending: false,
      isError: false,
    } as ReturnType<typeof useOwner>)
    vi.mocked(useNotifications).mockReturnValue({
      data: [notification],
      isPending: false,
      isError: false,
    } as ReturnType<typeof useNotifications>)
    vi.mocked(usePushNotifications).mockReturnValue({
      isSupported: true,
      isSubscribed: false,
      isBusy: false,
      error: null,
      subscribe: vi.fn(),
      unsubscribe: vi.fn(),
    })

    const queryClient = new QueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <Notifications />
        </MemoryRouter>
      </QueryClientProvider>,
    )

    expect(screen.getByRole('heading', { name: 'Notifications' })).toBeTruthy()
    expect(screen.getByText('Rover sent a message')).toBeTruthy()
    expect(screen.getByRole('link', { name: /Rover sent a message/ }).getAttribute('href')).toBe(
      '/matches/42',
    )
    expect(screen.getByRole('button', { name: 'Enable browser notifications' })).toBeTruthy()
    queryClient.clear()
  })
})
