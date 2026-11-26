// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import GoogleButton from './GoogleButton'

afterEach(() => {
	cleanup()
})

describe('GoogleButton', () => {
	it('calls onClick when clicked', () => {
		const onClick = vi.fn()
		render(<GoogleButton onClick={onClick} />)

		fireEvent.click(screen.getByRole('button', { name: 'Continue with Google' }))

		expect(onClick).toHaveBeenCalled()
	})

	it('is disabled while loading', () => {
		render(<GoogleButton onClick={vi.fn()} isLoading={true} />)

		const button = screen.getByRole('button', { name: 'Connecting to Google…' }) as HTMLButtonElement
		expect(button.disabled).toBe(true)
	})
})
