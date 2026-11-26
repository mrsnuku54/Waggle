// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import PetCard from './PetCard'
import { sampleBrowsePets } from '../data/sampleData'

afterEach(() => {
	cleanup()
})

describe('PetCard', () => {
	it("renders a pet's photo and name", () => {
		const luna = sampleBrowsePets[0]
		render(<PetCard pet={luna} />)

		expect(screen.getByText('Luna')).toBeTruthy()
		expect(screen.getByAltText('Luna').getAttribute('src')).toBe('/images/sample-pet.webp')
	})
})
