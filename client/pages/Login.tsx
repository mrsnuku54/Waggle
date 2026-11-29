import { useState } from 'react'
import { useNavigate } from 'react-router'
import LoginForm from '../components/LoginForm'
import GoogleButton from '../components/GoogleButton'
import { LoginData } from '../../models/owners'
import { supabase } from '../../supabase'

function Login() {
  const navigate = useNavigate()
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)

  async function handleSubmit(data: LoginData) {
    setServerError('')
    setIsSubmitting(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })
      if (error) throw error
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

  async function handleGoogle() {
    setServerError('')
    setIsGoogleLoading(true)

    try {
      // TODO (Travis): await supabase.auth.signInWithOAuth({
      //   provider: 'google',
      //   options: { redirectTo: window.location.origin },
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
    <section className="login">
      <h1>Log in</h1>
      <LoginForm
        onSubmit={handleSubmit}
        serverError={serverError}
        isSubmitting={isSubmitting}
      />
      <p className="divider">or</p>
      <GoogleButton onClick={handleGoogle} isLoading={isGoogleLoading} />
    </section>
  )
}

export default Login
