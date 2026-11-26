import { useState, FormEvent, ChangeEvent } from 'react'
import { LoginData } from '../../models/owners'

interface Props {
	onSubmit: (data: LoginData) => void
	serverError?: string
	isSubmitting?: boolean
}

function LoginForm({ onSubmit, serverError, isSubmitting = false }: Props) {
	const [form, setForm] = useState({ email: '', password: '' })
	const [errors, setErrors] = useState({ email: '', password: '' })

	function handleChange(e: ChangeEvent<HTMLInputElement>) {
		setForm({ ...form, [e.target.name]: e.target.value })
	}

	function handleSubmit(e: FormEvent) {
		e.preventDefault()

		const newErrors = {
			email: form.email.trim() ? '' : 'Email is required',
			password: form.password ? '' : 'Password is required',
		}
		setErrors(newErrors)

		if (newErrors.email || newErrors.password) return

		onSubmit({ email: form.email.trim(), password: form.password })
	}

	return (
		<form className="login-form" onSubmit={handleSubmit} noValidate>
			{serverError && <p role="alert" className="form-error">{serverError}</p>}

			<div className="form-field">
				<label htmlFor="email">Email</label>
				<input
					id="email"
					name="email"
					type="email"
					autoComplete="email"
					value={form.email}
					onChange={handleChange}
					aria-invalid={!!errors.email}
					aria-describedby="email-error"
				/>
				{errors.email && <p id="email-error" className="form-error">{errors.email}</p>}
			</div>

			<div className="form-field">
				<label htmlFor="password">Password</label>
				<input
					id="password"
					name="password"
					type="password"
					autoComplete="current-password"
					value={form.password}
					onChange={handleChange}
					aria-invalid={!!errors.password}
					aria-describedby="password-error"
				/>
				{errors.password && <p id="password-error" className="form-error">{errors.password}</p>}
			</div>

			<button type="submit" disabled={isSubmitting}>
				{isSubmitting ? 'Logging in…' : 'Log in'}
			</button>
		</form>
	)
}

export default LoginForm
