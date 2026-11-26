// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import SwipeButtons from './SwipeButtons'

afterEach(() => {
	cleanup()
})

describe('SwipeButtons', () => {
	it('renders Like and Pass buttons with the pet name in their labels', () => {
		render(<SwipeButtons petName="Luna" onLike={vi.fn()} onPass={vi.fn()} />)

		expect(screen.getByRole('button', { name: 'Like Luna' })).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Pass on Luna' })).toBeTruthy()
	})

	it('calls onLike and onPass when clicked', () => {
		const onLike = vi.fn()
		const onPass = vi.fn()
		render(<SwipeButtons petName="Luna" onLike={onLike} onPass={onPass} />)

		fireEvent.click(screen.getByRole('button', { name: 'Like Luna' }))
		fireEvent.click(screen.getByRole('button', { name: 'Pass on Luna' }))

		expect(onLike).toHaveBeenCalledTimes(1)
		expect(onPass).toHaveBeenCalledTimes(1)
	})
})
