import { useState } from 'react'
import { useNavigate } from 'react-router'
import LoginForm from '../components/LoginForm'
import { LoginData } from '../../models/owners'

function Login() {
	const navigate = useNavigate()
	const [serverError, setServerError] = useState('')
	const [isSubmitting, setIsSubmitting] = useState(false)

	async function handleSubmit(data: LoginData) {
		setServerError('')
		setIsSubmitting(true)

		try {
			// TODO (Travis): call supabase.auth.signInWithPassword({ email, password })
			// and throw the error if there is one
			console.info('Login details ready for Travis:', data.email)
			throw new Error('Log in is not connected yet')

			navigate('/')
		} catch (error) {
			const message = error instanceof Error ? error.message : ''

			if (message.toLowerCase().includes('invalid login credentials')) {
				setServerError('Wrong email or password')
			} else {
				setServerError(message || 'Could not log in. Try again.')
			}
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<section className="login">
			<h1>Log in</h1>
			<LoginForm onSubmit={handleSubmit} serverError={serverError} isSubmitting={isSubmitting} />
		</section>
	)
}

export default Login
