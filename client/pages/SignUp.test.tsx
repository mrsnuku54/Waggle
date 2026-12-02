// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router'
import SignUp from './SignUp'

const { signUp } = vi.hoisted(() => ({ signUp: vi.fn() }))

vi.mock('../../supabase', () => ({
  supabase: { auth: { signUp } },
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('SignUp', () => {
  it('clears cached account data before opening the new-pet page', async () => {
    signUp.mockResolvedValue({ error: null })
    const queryClient = new QueryClient()
    const removeQueries = vi.spyOn(queryClient, 'removeQueries')

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={['/signup']}>
          <Routes>
            <Route path="/signup" element={<SignUp />} />
            <Route path="/pets/new" element={<p>New pet form</p>} />
          </Routes>
        </MemoryRouter>
      </QueryClientProvider>,
    )

    fireEvent.change(screen.getByLabelText('Name'), {
      target: { value: 'Sam' },
    })
    fireEvent.change(screen.getByLabelText('Email'), {
      target: { value: 'sam@example.com' },
    })
    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: 'password123' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

    await waitFor(() => expect(screen.getByText('New pet form')).toBeTruthy())

    expect(removeQueries).toHaveBeenCalledOnce()
    expect(signUp).toHaveBeenCalledOnce()
    queryClient.clear()
  })
})
