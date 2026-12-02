import { useState, FormEvent, ChangeEvent } from 'react'
import { LoginData } from '../../models/owners'

interface Props {
	onSubmit: (data: LoginData) => void
	serverError?: string
	isSubmitting?: boolean
}

const fieldClass = 'flex flex-col gap-1'
const labelClass = 'text-sm font-semibold text-purple-950'
const inputClass =
	'rounded-xl border-2 border-purple-300 px-4 py-2 focus:border-purple-600 focus:outline-none aria-[invalid=true]:border-red-400'
const errorClass = 'text-sm text-red-600'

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
		<form className="flex flex-col gap-4" onSubmit={handleSubmit} noValidate>
			{serverError && (
				<p
					role="alert"
					className="rounded-xl border border-red-300 bg-red-50 px-4 py-2 text-sm text-red-700"
				>
					{serverError}
				</p>
			)}

			<div className={fieldClass}>
				<label htmlFor="email" className={labelClass}>
					Email
				</label>
				<input
					id="email"
					name="email"
					type="email"
					autoComplete="email"
					value={form.email}
					onChange={handleChange}
					aria-invalid={!!errors.email}
					aria-describedby="email-error"
					className={inputClass}
				/>
				{errors.email && (
					<p id="email-error" className={errorClass}>
						{errors.email}
					</p>
				)}
			</div>

			<div className={fieldClass}>
				<label htmlFor="password" className={labelClass}>
					Password
				</label>
				<input
					id="password"
					name="password"
					type="password"
					autoComplete="current-password"
					value={form.password}
					onChange={handleChange}
					aria-invalid={!!errors.password}
					aria-describedby="password-error"
					className={inputClass}
				/>
				{errors.password && (
					<p id="password-error" className={errorClass}>
						{errors.password}
					</p>
				)}
			</div>

			<button
				type="submit"
				disabled={isSubmitting}
				className="rounded-full bg-purple-700 py-3 font-bold text-white hover:bg-purple-800 disabled:opacity-60"
			>
				{isSubmitting ? 'Logging in…' : 'Log in'}
			</button>
		</form>
	)
}

export default LoginForm
