import { useState, FormEvent } from 'react'

interface Props {
  initialLocation: string
  onSubmit: (location: string) => void
  isSubmitting?: boolean
}

const locations = [
  'Northland',
  'Auckland',
  'Waikato',
  'Bay of Plenty',
  'Gisborne',
  "Hawke's Bay",
  'Taranaki',
  'Manawatū-Whanganui',
  'Wellington',
]

function LocationForm({
  initialLocation,
  onSubmit,
  isSubmitting = false,
}: Props) {
  const [location, setLocation] = useState(initialLocation)
  const [error, setError] = useState('')
  const availableLocations =
    !initialLocation || locations.includes(initialLocation)
      ? locations
      : [initialLocation, ...locations]

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    if (!locations.includes(location)) {
      setError('Choose a location from the list')
      return
    }

    setError('')
    onSubmit(location)
  }

  return (
    <form
      className="location-form flex flex-col gap-5"
      onSubmit={handleSubmit}
      noValidate
    >
      <p
        id="location-help"
        className="form-hint text-sm leading-relaxed text-violet-100/75"
      >
        Choose your region. We use it to show you pets nearby. It is never shown
        to other owners.
      </p>

      <div className="form-field">
        <label
          htmlFor="location"
          className="block text-xs font-bold uppercase tracking-wider text-violet-200/90"
        >
          Location:
        </label>

        <div className="relative mt-1.5">
          <select
            id="location"
            name="location"
            value={location}
            onChange={(e) => {
              setLocation(e.target.value)
              if (error) setError('')
            }}
            aria-invalid={!!error}
            aria-describedby="location-help location-error"
            className={`w-full cursor-pointer appearance-none rounded-xl border-2 bg-slate-900/85 py-2.5 pl-3.5 pr-10 text-sm font-semibold text-violet-50 shadow-inner transition-all duration-150 focus:bg-slate-900 focus:outline-none focus:ring-4 ${
              error
                ? 'border-rose-400 focus:border-rose-400 focus:ring-rose-400/25'
                : 'border-amber-300/45 hover:border-amber-300/75 focus:border-amber-300 focus:ring-amber-300/25'
            }`}
          >
            <option value="" className="bg-slate-900 text-violet-200/60">
              Choose a location
            </option>
            {availableLocations.map((option) => (
              <option
                key={option}
                value={option}
                className="bg-slate-900 text-violet-50"
              >
                {locations.includes(option) ? option : `${option} (current)`}
              </option>
            ))}
          </select>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-violet-200/85"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
              <path
                fillRule="evenodd"
                d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                clipRule="evenodd"
              />
            </svg>
          </span>
        </div>

        {error && (
          <p
            id="location-error"
            role="alert"
            className="form-error mt-1.5 text-xs font-semibold text-rose-300"
          >
            {error}
          </p>
        )}
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-1 w-full cursor-pointer rounded-2xl border-2 border-amber-300 bg-amber-300 px-6 py-3 text-base font-extrabold uppercase tracking-wide text-slate-950 shadow-lg shadow-black/40 transition-all duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {isSubmitting ? 'Saving…' : 'Save location'}
      </button>
    </form>
  )
}

export default LocationForm
