import { useState } from 'react'
import { useNavigate } from 'react-router'
import LoginForm from '../components/LoginForm'
import GoogleButton from '../components/GoogleButton'
import SignUp from './SignUp'
import { LoginData } from '../../models/owners'
import { supabase } from '../../supabase'
import waggleBg from '../assets/waggle-login-bg.png'
import { useQueryClient } from '@tanstack/react-query'

type Tab = 'login' | 'signup'

interface Props {
  initialTab?: Tab
}

function Login({ initialTab = 'login' }: Props) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [serverError, setServerError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isGoogleLoading, setIsGoogleLoading] = useState(false)
  const [showAuth, setShowAuth] = useState(initialTab === 'signup')
  const [tab, setTab] = useState<Tab>(initialTab)

  async function handleSubmit(data: LoginData) {
    setServerError('')
    setIsSubmitting(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })
      
      if (error) throw error
      await queryClient.invalidateQueries()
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

  function switchTab(newTab: Tab) {
    setTab(newTab)
    setServerError('')
  }

  function closeAuth() {
    setShowAuth(false)
    setServerError('')
  }

  const tabClass = (name: Tab) =>
    tab === name
      ? 'flex-1 rounded-full bg-purple-700 py-2 font-semibold text-white'
      : 'flex-1 rounded-full py-2 font-semibold text-purple-700 hover:bg-purple-200'

  return (
    <section className="flex min-h-screen flex-col items-center bg-[#7c50b5]">
      <h1 className="sr-only">Waggle – log in or sign up</h1>

      <div
        className="relative h-[85vh] w-full bg-cover bg-top"
        style={{ backgroundImage: `url(${waggleBg})` }}
      >
        <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-b from-transparent to-[#7c50b5]" />
      </div>

      <button
        onClick={() => setShowAuth(true)}
        className="relative z-10 -mt-10 flex items-center gap-4 rounded-full border-2 border-purple-300 bg-purple-800 px-14 py-5 text-3xl font-bold text-white shadow-[0_0_40px_rgba(192,132,252,0.9)] transition hover:scale-105 hover:bg-purple-700"
      >
        <span aria-hidden="true">🐾</span> Find a Match{' '}
        <span aria-hidden="true">→</span>
      </button>

      {showAuth && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-purple-950/60 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="auth-title"
            className="relative max-h-[95vh] w-full max-w-md overflow-y-auto rounded-3xl bg-white p-8 shadow-[0_0_40px_rgba(192,132,252,0.9)]"
          >
            <button
              onClick={closeAuth}
              aria-label="Close"
              className="absolute right-5 top-4 text-2xl text-purple-700"
            >
              ✕
            </button>

            <h2
              id="auth-title"
              className="mb-4 text-center text-2xl font-bold text-purple-950"
            >
              Welcome to Waggle
            </h2>

            <div role="tablist" className="mb-6 flex rounded-full bg-purple-100 p-1">
              <button
                role="tab"
                aria-selected={tab === 'login'}
                onClick={() => switchTab('login')}
                className={tabClass('login')}
              >
                Log in
              </button>
              <button
                role="tab"
                aria-selected={tab === 'signup'}
                onClick={() => switchTab('signup')}
                className={tabClass('signup')}
              >
                Sign up
              </button>
            </div>

            {tab === 'login' ? (
              <div role="tabpanel">
                <LoginForm
                  onSubmit={handleSubmit}
                  serverError={serverError}
                  isSubmitting={isSubmitting}
                />
                <p className="my-3 text-center text-sm text-gray-500">or</p>
                <GoogleButton onClick={handleGoogle} isLoading={isGoogleLoading} />
              </div>
            ) : (
              <div role="tabpanel">
                <SignUp />
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  )
}

export default Login
