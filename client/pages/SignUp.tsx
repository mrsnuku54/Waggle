import { useState } from 'react'
import { useNavigate } from 'react-router'
import SignUpForm from '../components/SignUpForm'
import GoogleButton from '../components/GoogleButton'
import { SignUpData } from '../../models/owners'
import { supabase } from '../../supabase'
import { useAddOwner } from '../hooks/useAddOwner'

function SignUp() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const addOwnerMutate = useAddOwner()
  async function handleSubmit(data: SignUpData) {
    setServerError('')
    setIsSubmitting(true)

    try {
      // TODO (Travis): call supabase.auth.signUp({ email, password }),
      // then POST /api/v1/owners with { auth_id, name, email }
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      })
      console.info('Sign up details ready for Travis:', data.email)
      if (error) {
        throw new Error("Couldn't sign up")
      }
      addOwnerMutate.mutate({ email: data.email, name: data.name })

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

  async function handleGoogle() {
    setServerError('')
    setIsGoogleLoading(true)

    try {
      // TODO (Travis): await supabase.auth.signInWithOAuth({
      //   provider: 'google',
      //   options: { redirectTo: `${window.location.origin}/pets/new` },
      // })
      throw new Error('Google sign-in is not connected yet')
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : 'Could not sign in with Google.',
      )
      setIsGoogleLoading(false)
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
      <p className="divider">or</p>
      <GoogleButton onClick={handleGoogle} isLoading={isGoogleLoading} />
    </section>
  )
}

export default SignUp
