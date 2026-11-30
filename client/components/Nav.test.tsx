// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import Nav from './Nav'

vi.mock('./NotificationNavLink', () => ({
	default: () => <a href="/notifications">Notifications</a>,
}))

afterEach(() => {
	cleanup()
})

describe('Nav', () => {
	it('shows Log out when logged in and calls onLogout when clicked', () => {
		const onLogout = vi.fn()
		render(
			<MemoryRouter>
				<Nav isLoggedIn={true} onLogout={onLogout} />
			</MemoryRouter>,
		)

		fireEvent.click(screen.getByRole('button', { name: 'Log out' }))

		expect(onLogout).toHaveBeenCalled()
	})

	it('shows Log in and Sign up when logged out', () => {
		render(
			<MemoryRouter>
				<Nav isLoggedIn={false} onLogout={vi.fn()} />
			</MemoryRouter>,
		)

		expect(screen.getByRole('link', { name: 'Log in' })).toBeTruthy()
		expect(screen.getByRole('link', { name: 'Sign up' })).toBeTruthy()
		expect(screen.queryByRole('button', { name: 'Log out' })).toBeNull()
	})
})
