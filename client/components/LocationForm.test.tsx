// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import LocationForm from './LocationForm'

afterEach(() => {
	cleanup()
})

describe('LocationForm', () => {
	it('renders a labelled location dropdown with the available regions and privacy note', () => {
		render(<LocationForm initialLocation="" onSubmit={vi.fn()} />)

		const locationSelect = screen.getByLabelText('Location:') as HTMLSelectElement
		expect(locationSelect.tagName).toBe('SELECT')
		expect(Array.from(locationSelect.options).map((option) => option.textContent)).toEqual([
			'Choose a location',
			'Northland',
			'Auckland',
			'Waikato',
			'Bay of Plenty',
			'Gisborne',
			"Hawke's Bay",
			'Taranaki',
			'Manawatū-Whanganui',
			'Wellington',
		])
		expect(screen.getByText(/never shown to other owners/)).toBeTruthy()
	})

	it('preserves a previously saved location that is not one of the new regions', () => {
		render(<LocationForm initialLocation="Hāwera" onSubmit={vi.fn()} />)

		const locationSelect = screen.getByLabelText('Location:') as HTMLSelectElement
		expect(locationSelect.value).toBe('Hāwera')
		expect(screen.getByRole('option', { name: 'Hāwera (current)' })).toBeTruthy()
	})

	it('shows an error and does not save when no location is selected', () => {
		const onSubmit = vi.fn()
		render(<LocationForm initialLocation="" onSubmit={onSubmit} />)

		fireEvent.click(screen.getByRole('button', { name: 'Save location' }))

		expect(screen.getByText('Choose a location from the list')).toBeTruthy()
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it('saves the selected region', () => {
		const onSubmit = vi.fn()
		render(<LocationForm initialLocation="" onSubmit={onSubmit} />)

		fireEvent.change(screen.getByLabelText('Location:'), { target: { value: 'Waikato' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save location' }))

		expect(onSubmit).toHaveBeenCalledWith('Waikato')
	})
})
