// @vitest-environment jsdom
import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import SignUpForm from './SignUpForm'

afterEach(() => {
	cleanup()
})

describe('SignUpForm', () => {
	it('renders name, email and password fields with labels', () => {
		render(<SignUpForm onSubmit={vi.fn()} />)

		expect(screen.getByLabelText('Name')).toBeTruthy()
		expect(screen.getByLabelText('Email')).toBeTruthy()
		expect(screen.getByLabelText('Password')).toBeTruthy()
	})

	it('shows an error and does not submit when the password is too short', () => {
		const onSubmit = vi.fn()
		render(<SignUpForm onSubmit={onSubmit} />)

		fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Sam' } })
		fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'sam@example.com' } })
		fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'short' } })
		fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

		expect(screen.getByText('Password must be at least 8 characters')).toBeTruthy()
		expect(onSubmit).not.toHaveBeenCalled()
	})

	it('submits the details when everything is valid', () => {
		const onSubmit = vi.fn()
		render(<SignUpForm onSubmit={onSubmit} />)

		fireEvent.change(screen.getByLabelText('Name'), { target: { value: ' Sam ' } })
		fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'sam@example.com' } })
		fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
		fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))

		expect(onSubmit).toHaveBeenCalledWith({
			name: 'Sam',
			email: 'sam@example.com',
			password: 'password123',
		})
	})

	it('shows a server error such as email already in use', () => {
		render(<SignUpForm onSubmit={vi.fn()} serverError="Email is already in use" />)

		expect(screen.getByRole('alert').textContent).toBe('Email is already in use')
	})
})
