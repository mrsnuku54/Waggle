// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import Browse from './Browse'

afterEach(() => {
	cleanup()
})

describe('Browse page', () => {
	it('shows one pet at a time and moves on with Next', () => {
		render(<Browse />)

		expect(screen.getByAltText('Luna')).toBeTruthy()
		expect(screen.queryByAltText('Biscuit')).toBeNull()

		fireEvent.click(screen.getByRole('button', { name: 'Next' }))

		expect(screen.getByAltText('Biscuit')).toBeTruthy()
		expect(screen.getByText('2 of 3')).toBeTruthy()
	})

	it('shows No more pets nearby when the list runs out', () => {
		render(<Browse />)

		fireEvent.click(screen.getByRole('button', { name: 'Next' }))
		fireEvent.click(screen.getByRole('button', { name: 'Next' }))
		fireEvent.click(screen.getByRole('button', { name: 'Next' }))

		expect(screen.getByText('No more pets nearby')).toBeTruthy()
	})
})
