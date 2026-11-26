// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import SignUp from './SignUp'
import Login from './Login'

afterEach(() => {
	cleanup()
})

describe('Google button on auth pages', () => {
	it('shows on the sign up page', () => {
		render(
			<MemoryRouter>
				<SignUp />
			</MemoryRouter>,
		)
		expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy()
	})

	it('shows on the log in page', () => {
		render(
			<MemoryRouter>
				<Login />
			</MemoryRouter>,
		)
		expect(screen.getByRole('button', { name: 'Continue with Google' })).toBeTruthy()
	})
})
