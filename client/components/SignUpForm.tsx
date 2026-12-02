import { useState, FormEvent, ChangeEvent } from 'react'
import { SignUpData } from '../../models/owners'

interface Props {
	onSubmit: (data: SignUpData) => void
	serverError?: string
	isSubmitting?: boolean
}

const fieldClass = 'flex flex-col gap-1'
const labelClass = 'text-sm font-semibold text-purple-950'
const inputClass =
	'rounded-xl border-2 border-purple-300 px-4 py-2 focus:border-purple-600 focus:outline-none aria-[invalid=true]:border-red-400'
const errorClass = 'text-sm text-red-600'

function SignUpForm({ onSubmit, serverError, isSubmitting = false }: Props) {
	const [form, setForm] = useState({ name: '', email: '', password: '' })
	const [errors, setErrors] = useState({ name: '', email: '', password: '' })

	function handleChange(e: ChangeEvent<HTMLInputElement>) {
		setForm({ ...form, [e.target.name]: e.target.value })
	}

	function handleSubmit(e: FormEvent) {
		e.preventDefault()

		const newErrors = {
			name: form.name.trim() ? '' : 'Name is required',
			email: form.email.trim() ? '' : 'Email is required',
			password: form.password.length >= 8 ? '' : 'Password must be at least 8 characters',
		}
		setErrors(newErrors)

		if (newErrors.name || newErrors.email || newErrors.password) return

		onSubmit({ ...form, name: form.name.trim(), email: form.email.trim() })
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
				<label htmlFor="name" className={labelClass}>
					Name
				</label>
				<input
					id="name"
					name="name"
					type="text"
					autoComplete="name"
					value={form.name}
					onChange={handleChange}
					aria-invalid={!!errors.name}
					aria-describedby="name-error"
					className={inputClass}
				/>
				{errors.name && (
					<p id="name-error" className={errorClass}>
						{errors.name}
					</p>
				)}
			</div>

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
					autoComplete="new-password"
					value={form.password}
					onChange={handleChange}
					aria-invalid={!!errors.password}
					aria-describedby="password-hint password-error"
					className={inputClass}
				/>
				<p id="password-hint" className="text-xs text-gray-500">
					At least 8 characters
				</p>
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
				{isSubmitting ? 'Signing up…' : 'Sign up'}
			</button>
		</form>
	)
}

export default SignUpForm
