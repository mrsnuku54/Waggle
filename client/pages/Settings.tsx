import { Link } from 'react-router'
import waggleBg from '../assets/photoWithNoWaggle.png'
import LocationForm from '../components/LocationForm'
import { useOwner } from '../hooks/useOwner'
import { useUpdateLocation } from '../hooks/useUpdateLocation'
import LovePotionBackground from '../components/LovePotionBackground'

function Settings() {
  const updateLocation = useUpdateLocation()
  const owner = useOwner()

  function handleSubmit(location: string) {
    updateLocation.mutate(location)
  }

  const pageShell = (content: React.ReactNode) => (
    <section className="settings relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center gap-6 px-4 py-10">
      {/* Full-page background image */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url(${waggleBg})` }}
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
      />

      {/* Shaded overlay so the settings card & navbar pop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-slate-950/55 backdrop-blur-[1px]"
      />
      <LovePotionBackground layerClass="z-[1]" />

      {/* Dark translucent glass container with golden glow */}
      <div className="relative z-20 w-full max-w-lg">
        <div
          aria-hidden="true"
          className="pet-card-glow pointer-events-none absolute -inset-1.5 rounded-3xl bg-amber-300/20 blur-xl"
        />

        <div className="relative rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 p-6 shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md sm:p-8">
          {content}
        </div>
      </div>
    </section>
  )

  if (owner.isPending) {
    return pageShell(
      <p
        role="status"
        className="py-8 text-center text-sm font-medium text-violet-100/85"
      >
        Loading your profile...
      </p>,
    )
  }

  if (owner.isError) {
    return pageShell(
      <p
        role="alert"
        className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-center text-sm font-medium text-rose-200"
      >
        Could not load your profile: {owner.error.message}
      </p>,
    )
  }

  if (!owner.data) {
    return pageShell(
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300 sm:text-3xl">
          Settings
        </h1>
        <p className="text-sm font-medium text-violet-100/80">
          Log in to manage your profile.
        </p>
        <Link
          to="/login"
          className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
        >
          Log in
        </Link>
      </div>,
    )
  }

  return pageShell(
    <>
      <div className="mb-6 border-b border-violet-300/25 pb-4 text-center">
        <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300 sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 text-sm font-medium text-violet-100/80">
          Manage where your pets look for playdates
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-xs font-bold uppercase tracking-wider text-violet-200/90">
          Your location
        </h2>

        {updateLocation.isSuccess && (
          <p
            role="status"
            className="rounded-xl border border-emerald-400/50 bg-emerald-950/80 px-4 py-2.5 text-sm font-semibold text-emerald-200 shadow"
          >
            Location saved
          </p>
        )}

        {updateLocation.isError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-2.5 text-sm font-medium text-rose-200 shadow"
          >
            Could not save your location. Try again.
          </p>
        )}

        <LocationForm
          initialLocation={owner.data.location ?? ''}
          onSubmit={handleSubmit}
          isSubmitting={updateLocation.isPending}
        />
      </div>
    </>,
  )
}

export default Settings
