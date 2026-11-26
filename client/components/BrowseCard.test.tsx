// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import BrowseCard from './BrowseCard'
import { sampleBrowsePets } from '../data/sampleData'

const luna = sampleBrowsePets[0]

afterEach(() => {
	cleanup()
})

describe('BrowseCard', () => {
	it('shows the photo and name first', () => {
		render(<BrowseCard pet={luna} />)

		expect(screen.getByAltText('Luna')).toBeTruthy()
		expect(screen.queryByText('Breed: Border Collie')).toBeNull()
	})

	it('shows the details side when clicked', () => {
		render(<BrowseCard pet={luna} />)

		fireEvent.click(screen.getByRole('button'))

		expect(screen.getByText('Breed: Border Collie')).toBeTruthy()
		expect(screen.getByText('Likes: Frisbee, long walks')).toBeTruthy()
		expect(screen.getByRole('button').getAttribute('aria-pressed')).toBe('true')
	})

	it('flips back to the front when clicked again', () => {
		render(<BrowseCard pet={luna} />)

		fireEvent.click(screen.getByRole('button'))
		fireEvent.click(screen.getByRole('button'))

		expect(screen.getByAltText('Luna')).toBeTruthy()
		expect(screen.queryByText('Breed: Border Collie')).toBeNull()
	})
})
