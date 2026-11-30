// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router'
import { useOwner } from '../hooks/useOwner'
import { useMyPets } from '../hooks/useMyPets'
import { useMatches } from '../hooks/useMatches'
import { sampleBrowsePets, sampleOwner, samplePets } from '../data/sampleData'
import type { MatchedPet } from '../apis/matches'
import Match from './Match'

vi.mock('../hooks/useOwner', () => ({ useOwner: vi.fn() }))
vi.mock('../hooks/useMyPets', () => ({ useMyPets: vi.fn() }))
vi.mock('../hooks/useMatches', () => ({ useMatches: vi.fn() }))
vi.mock('../components/realtime-chat', () => ({
  RealtimeChat: ({ matchId, username }: { matchId: number; username: string }) => (
    <div data-testid="match-chat">
      {matchId}:{username}
    </div>
  ),
}))

beforeEach(() => {
  vi.mocked(useOwner).mockReturnValue({
    data: sampleOwner,
    isPending: false,
    isError: false,
  } as ReturnType<typeof useOwner>)
  vi.mocked(useMyPets).mockReturnValue({
    data: samplePets,
    isPending: false,
    isError: false,
  } as ReturnType<typeof useMyPets>)
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('Match page', () => {
  it('loads the requested match and uses its ID for the chat room', () => {
    const match: MatchedPet = {
      id: 42,
      created_at: '2026-11-30T00:00:00.000Z',
      pet: sampleBrowsePets[0],
    }
    vi.mocked(useMatches).mockReturnValue({
      data: [match],
      isPending: false,
      isError: false,
    } as ReturnType<typeof useMatches>)

    render(
      <MemoryRouter initialEntries={['/matches/42']}>
        <Routes>
          <Route path="/matches/:matchId" element={<Match />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: `Chat with ${match.pet.name}` })).toBeTruthy()
    expect(screen.getByTestId('match-chat').textContent).toBe(`42:${sampleOwner.name}`)
    expect(vi.mocked(useMatches)).toHaveBeenCalledWith(samplePets.map((pet) => pet.id))
  })

  it("does not open a match that is not in the signed-in owner's matches", () => {
    vi.mocked(useMatches).mockReturnValue({
      data: [] as MatchedPet[],
      isPending: false,
      isError: false,
    } as ReturnType<typeof useMatches>)

    render(
      <MemoryRouter initialEntries={['/matches/42']}>
        <Routes>
          <Route path="/matches/:matchId" element={<Match />} />
        </Routes>
      </MemoryRouter>,
    )

    expect(screen.getByRole('heading', { name: 'Match not found' })).toBeTruthy()
    expect(screen.queryByTestId('match-chat')).toBeNull()
  })
})
