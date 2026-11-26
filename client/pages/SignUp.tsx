import { useState } from 'react'
import { useNavigate } from 'react-router'
import SignUpForm from '../components/SignUpForm'
import { SignUpData } from '../../models/owners'

function SignUp() {
	const navigate = useNavigate()
	const [serverError, setServerError] = useState('')
	const [isSubmitting, setIsSubmitting] = useState(false)

	async function handleSubmit(data: SignUpData) {
		setServerError('')
		setIsSubmitting(true)

		try {
			// TODO (Travis): call supabase.auth.signUp({ email, password }),
			// then POST /api/v1/owners with { auth_id, name, email }
			console.info('Sign up details ready for Travis:', data.email)
			throw new Error('Sign up is not connected yet')

			navigate('/pets/new')
		} catch (error) {
			const message = error instanceof Error ? error.message : ''

			if (message.toLowerCase().includes('already registered')) {
				setServerError('Email is already in use')
			} else {
				setServerError(message || 'Could not sign up. Try again.')
			}
		} finally {
			setIsSubmitting(false)
		}
	}

	return (
		<section className="signup">
			<h1>Create your account</h1>
			<SignUpForm
				onSubmit={handleSubmit}
				serverError={serverError}
				isSubmitting={isSubmitting}
			/>
		</section>
	)
}

export default SignUp
