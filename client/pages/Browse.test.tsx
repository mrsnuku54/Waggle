// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import Browse from './Browse'
import { addSwipe } from '../apis/swipes'

vi.mock('../apis/swipes', () => ({
	addSwipe: vi.fn().mockResolvedValue({ matched: false }),
}))

function renderBrowse() {
	const queryClient = new QueryClient({
		defaultOptions: { mutations: { retry: false } },
	})

	return render(
		<QueryClientProvider client={queryClient}>
			<Browse />
		</QueryClientProvider>,
	)
}

afterEach(() => {
	cleanup()
	vi.clearAllMocks()
})

describe('Browse page', () => {
	it('shows Like and Pass buttons for the first pet', () => {
		renderBrowse()

		expect(screen.getByAltText('Luna')).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Like Luna' })).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Pass on Luna' })).toBeTruthy()
	})

	it('clicking Like calls the API with liked: true and moves on', async () => {
		renderBrowse()

		fireEvent.click(screen.getByRole('button', { name: 'Like Luna' }))

		await waitFor(() => expect(addSwipe).toHaveBeenCalled())
		expect(vi.mocked(addSwipe).mock.calls[0][0]).toEqual({
			swiper_pet_id: 1,
			swiped_pet_id: 2,
			liked: true,
		})
		expect(screen.getByAltText('Biscuit')).toBeTruthy()
	})

	it('clicking Pass calls the API with liked: false', async () => {
		renderBrowse()

		fireEvent.click(screen.getByRole('button', { name: 'Pass on Luna' }))

		await waitFor(() => expect(addSwipe).toHaveBeenCalled())
		expect(vi.mocked(addSwipe).mock.calls[0][0]).toEqual(
			expect.objectContaining({ swiped_pet_id: 2, liked: false }),
		)
	})

	it('shows No more pets nearby after the last pet', () => {
		renderBrowse()

		fireEvent.click(screen.getByRole('button', { name: 'Pass on Luna' }))
		fireEvent.click(screen.getByRole('button', { name: 'Pass on Biscuit' }))
		fireEvent.click(screen.getByRole('button', { name: 'Pass on Pippa' }))

		expect(screen.getByText('No more pets nearby')).toBeTruthy()
	})
})
