// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import SignUp from './SignUp'
import Login from './Login'

afterEach(() => {
	cleanup()
})

function renderLogin(initialTab?: 'login' | 'signup') {
	const queryClient = new QueryClient()
	return render(
		<QueryClientProvider client={queryClient}>
			<MemoryRouter>
				<Login initialTab={initialTab} />
			</MemoryRouter>
		</QueryClientProvider>,
	)
}

describe('Google button on auth pages', () => {
	it('shows on the sign up page', () => {
		const queryClient = new QueryClient()
		render(
			<QueryClientProvider client={queryClient}>
				<MemoryRouter>
					<SignUp />
				</MemoryRouter>
			</QueryClientProvider>,
		)
		expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy()
	})

	it('shows on the log in page after clicking Find a Match', () => {
		renderLogin()
		fireEvent.click(screen.getByRole('button', { name: /find a match/i }))

		expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy()
	})
})

describe('Login pop-up', () => {
	it('only shows the Find a Match button at first', () => {
		renderLogin()

		expect(screen.getByRole('button', { name: /find a match/i })).toBeTruthy()
		expect(screen.queryByRole('dialog')).toBeNull()
	})

	it('switches to the Sign up tab', () => {
		renderLogin()
		fireEvent.click(screen.getByRole('button', { name: /find a match/i }))
		fireEvent.click(screen.getByRole('tab', { name: 'Sign up' }))

		expect(screen.getByLabelText('Name')).toBeTruthy()
	})

	it('opens straight to Sign up when initialTab is signup', () => {
		renderLogin('signup')

		expect(screen.getByRole('dialog')).toBeTruthy()
		expect(screen.getByLabelText('Name')).toBeTruthy()
	})

	it('closes when the ✕ button is clicked', () => {
		renderLogin()
		fireEvent.click(screen.getByRole('button', { name: /find a match/i }))
		fireEvent.click(screen.getByRole('button', { name: 'Close' }))

		expect(screen.queryByRole('dialog')).toBeNull()
	})
})
