import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import SignUpForm from '../components/SignUpForm'
import GoogleButton from '../components/GoogleButton'
import { SignUpData } from '../../models/owners'
import { supabase } from '../../supabase'

function SignUp() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  async function handleSubmit(data: SignUpData) {
    setServerError('')
    setIsSubmitting(true)

    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: { data: { name: data.name } },
      })
      if (error) throw error

      queryClient.removeQueries()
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
    <div>
      <h3 className="mb-4 text-center text-lg font-semibold text-purple-950">
        Create your account
      </h3>
      <SignUpForm
        onSubmit={handleSubmit}
        serverError={serverError}
        isSubmitting={isSubmitting}
      />
      <p className="my-3 text-center text-sm text-gray-500">or</p>
      <GoogleButton onClick={handleGoogle} isLoading={isGoogleLoading} />
    </div>
  )
}

export default SignUp
