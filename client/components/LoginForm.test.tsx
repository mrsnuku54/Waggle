// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import LoginForm from './LoginForm'

afterEach(() => {
	cleanup()
})

describe('LoginForm', () => {
	it('renders email and password fields with labels', () => {
		render(<LoginForm onSubmit={vi.fn()} />)

		expect(screen.getByLabelText('Email')).toBeTruthy()
		expect(screen.getByLabelText('Password')).toBeTruthy()
		expect(screen.getByRole('button', { name: 'Log in' })).toBeTruthy()
	})

	it('shows errors and does not submit when fields are empty', () => {
		const onSubmit = vi.fn()
		render(<LoginForm onSubmit={onSubmit} />)

		fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

		expect(screen.getByText('Email is required')).toBeTruthy()
		expect(screen.getByText('Password is required')).toBeTruthy()
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it('submits the email and password when filled in', () => {
		const onSubmit = vi.fn()
		render(<LoginForm onSubmit={onSubmit} />)

		fireEvent.change(screen.getByLabelText('Email'), { target: { value: ' sam@example.com ' } })
		fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
		fireEvent.click(screen.getByRole('button', { name: 'Log in' }))

		expect(onSubmit).toHaveBeenCalledWith({
			email: 'sam@example.com',
			password: 'password123',
		})
	})

	it('shows a server error for wrong email or password', () => {
		render(<LoginForm onSubmit={vi.fn()} serverError="Wrong email or password" />)

		expect(screen.getByRole('alert').textContent).toBe('Wrong email or password')
	})
})
