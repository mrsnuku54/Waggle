// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useNotifications } from './useNotifications'

const { channel, removeChannel, getNotifications } = vi.hoisted(() => {
  const channels = new Map<
    string,
    {
      on: ReturnType<typeof vi.fn>
      subscribe: ReturnType<typeof vi.fn>
      subscribed: boolean
    }
  >()

  const channel = vi.fn((topic: string) => {
    const existing = channels.get(topic)
    if (existing) return existing

    const instance = {
      subscribed: false,
      on: vi.fn(function (this: (typeof instance)) {
        if (this.subscribed) {
          throw new Error('Cannot add a callback after subscribe.')
        }
        return this
      }),
      subscribe: vi.fn(function (this: (typeof instance)) {
        this.subscribed = true
        return this
      }),
    }
    channels.set(topic, instance)
    return instance
  })

  return {
    channel,
    removeChannel: vi.fn(),
    getNotifications: vi.fn().mockResolvedValue([]),
  }
})

vi.mock('../../supabase', () => ({
  supabase: { channel, removeChannel },
}))

vi.mock('../apis/notifications', () => ({ getNotifications }))

function Subscriber() {
  useNotifications(7)
  return null
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('useNotifications', () => {
  it('uses separate realtime channels for simultaneous subscribers of one owner', async () => {
    const queryClient = new QueryClient()
    render(
      <QueryClientProvider client={queryClient}>
        <>
          <Subscriber />
          <Subscriber />
        </>
      </QueryClientProvider>,
    )

    await waitFor(() => expect(channel).toHaveBeenCalledTimes(2))

    const topics = channel.mock.calls.map(([topic]) => topic)
    expect(new Set(topics).size).toBe(2)
    expect(topics.every((topic) => topic.startsWith('notifications:owner:7:'))).toBe(true)
    expect(channel.mock.results.every(({ value }) => value.subscribe.mock.calls.length === 1)).toBe(
      true,
    )

    queryClient.clear()
  })
})
