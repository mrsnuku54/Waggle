// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Matches from './Matches'
import { useOwner } from '../hooks/useOwner'
import { useMyPets } from '../hooks/useMyPets'
import { useMatches } from '../hooks/useMatches'
import { sampleOwner, samplePets, sampleBrowsePets } from '../data/sampleData'
import { MatchedPet } from '../apis/matches'

vi.mock('../hooks/useOwner', () => ({ useOwner: vi.fn() }))
vi.mock('../hooks/useMyPets', () => ({ useMyPets: vi.fn() }))
vi.mock('../hooks/useMatches', () => ({ useMatches: vi.fn() }))

function renderMatches() {
	return render(
		<MemoryRouter>
			<Matches />
		</MemoryRouter>,
	)
}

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

describe('Matches page', () => {
	it("shows pets from the signed-in owner's matches", () => {
		const match: MatchedPet = {
			id: 1,
			created_at: '2026-11-30T00:00:00.000Z',
			pet: sampleBrowsePets[0],
		}
		vi.mocked(useMatches).mockReturnValue({
			data: [match],
			isPending: false,
			isError: false,
		} as ReturnType<typeof useMatches>)

		renderMatches()

		expect(screen.getByRole('heading', { name: 'Your matches' })).toBeTruthy()
		expect(screen.getByText('Luna')).toBeTruthy()
	})

	it('loads matches for the selected pet', () => {
		const secondPet = { ...samplePets[0], id: 5, name: 'Mittens' }
		vi.mocked(useMyPets).mockReturnValue({
			data: [...samplePets, secondPet],
			isPending: false,
			isError: false,
		} as ReturnType<typeof useMyPets>)
		vi.mocked(useMatches).mockReturnValue({
			data: [],
			isPending: false,
			isError: false,
		} as ReturnType<typeof useMatches>)

		renderMatches()

		fireEvent.change(screen.getByLabelText('Show matches for'), {
			target: { value: '5' },
		})

		expect(vi.mocked(useMatches)).toHaveBeenLastCalledWith([5])
		expect(screen.getByText('No matches yet. Keep browsing!')).toBeTruthy()
	})

	it('shows an empty state when there are no matches', () => {
		vi.mocked(useMatches).mockReturnValue({
			data: [],
			isPending: false,
			isError: false,
		} as ReturnType<typeof useMatches>)

		renderMatches()

		expect(screen.getByText('No matches yet. Keep browsing!')).toBeTruthy()
	})
})
