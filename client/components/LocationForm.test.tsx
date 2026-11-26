// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import LocationForm from './LocationForm'

afterEach(() => {
	cleanup()
})

describe('LocationForm', () => {
	it('renders a labelled location field with the privacy note', () => {
		render(<LocationForm initialLocation="" onSubmit={vi.fn()} />)

		expect(screen.getByLabelText('Town or suburb')).toBeTruthy()
		expect(screen.getByText(/never shown to other owners/)).toBeTruthy()
	})

	it('shows the saved town when it loads', () => {
		render(<LocationForm initialLocation="Hāwera" onSubmit={vi.fn()} />)

		const input = screen.getByLabelText('Town or suburb') as HTMLInputElement
		expect(input.value).toBe('Hāwera')
	})

	it('shows an error and does not save when empty', () => {
		const onSubmit = vi.fn()
		render(<LocationForm initialLocation="" onSubmit={onSubmit} />)

		fireEvent.click(screen.getByRole('button', { name: 'Save location' }))

		expect(screen.getByText('Enter your town or suburb')).toBeTruthy()
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it('saves the trimmed town', () => {
		const onSubmit = vi.fn()
		render(<LocationForm initialLocation="" onSubmit={onSubmit} />)

		fireEvent.change(screen.getByLabelText('Town or suburb'), { target: { value: ' Ōpunake ' } })
		fireEvent.click(screen.getByRole('button', { name: 'Save location' }))

		expect(onSubmit).toHaveBeenCalledWith('Ōpunake')
	})
})
