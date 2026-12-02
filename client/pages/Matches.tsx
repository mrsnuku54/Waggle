import { useState } from 'react'
import { Link } from 'react-router'
import waggleBg from '../assets/photoWithNoWaggle.png'
import PetCard from '../components/PetCard'
import { useMatches } from '../hooks/useMatches'
import { useMyPets } from '../hooks/useMyPets'
import { useOwner } from '../hooks/useOwner'
import LovePotionBackground from '../components/LovePotionBackground'

function Matches() {
  const owner = useOwner()
  const myPets = useMyPets(owner.data?.id)
  const [selectedPetId, setSelectedPetId] = useState<number>()
  const selectedPet =
    myPets.data?.find((pet) => pet.id === selectedPetId) ?? myPets.data?.[0]
  const matches = useMatches(selectedPet ? [selectedPet.id] : undefined)

  const petSelector =
    myPets.data && myPets.data.length > 1 ? (
      <div className="relative z-30 flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-amber-300/75 bg-slate-950/70 px-4 py-2.5 text-violet-50 shadow-2xl shadow-black/50 ring-1 ring-violet-300/25 backdrop-blur-md">
        <label
          htmlFor="matches-for-pet"
          className="text-xs font-bold uppercase tracking-wider text-violet-200/90"
        >
          Show matches for
        </label>
        <div className="relative">
          <select
            id="matches-for-pet"
            value={selectedPet?.id}
            onChange={(event) => setSelectedPetId(Number(event.target.value))}
            className="cursor-pointer appearance-none rounded-xl border-2 border-amber-300/55 bg-slate-900/90 py-1.5 pl-3.5 pr-9 text-sm font-bold text-violet-50 shadow-inner transition-all duration-150 hover:border-amber-300 focus:border-amber-300 focus:outline-none focus:ring-4 focus:ring-amber-300/25"
          >
            {myPets.data.map((pet) => (
              <option
                key={pet.id}
                value={pet.id}
                className="bg-slate-900 text-violet-50"
              >
                {pet.name}
              </option>
            ))}
          </select>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-2.5 flex items-center text-violet-200/85"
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
      </div>
    ) : null

  const pageShell = (content: React.ReactNode) => (
    <section className="matches relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-start gap-6 px-4 py-10">
      {/* Full-page background image */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url(${waggleBg})` }}
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
      />

      {/* Shaded overlay so cards & navbar pop */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-slate-950/60 backdrop-blur-[1.5px]"
      />

      <LovePotionBackground layerClass="z-[1]" />

      {content}
    </section>
  )

  const statusCard = (content: React.ReactNode) => (
    <div className="relative z-20 w-full max-w-md">
      <div
        aria-hidden="true"
        className="pet-card-glow pointer-events-none absolute -inset-1.5 rounded-3xl bg-amber-300/20 blur-xl"
      />
      <div className="relative flex flex-col items-center gap-4 rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 p-6 text-center shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md">
        {content}
      </div>
    </div>
  )

  if (owner.isPending) {
    return pageShell(
      statusCard(
        <p role="status" className="text-sm font-medium text-violet-100/85">
          Loading your profile...
        </p>,
      ),
    )
  }

  if (owner.isError) {
    return pageShell(
      statusCard(
        <p
          role="alert"
          className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200"
        >
          Could not load your profile: {owner.error.message}
        </p>,
      ),
    )
  }

  if (!owner.data) {
    return pageShell(
      statusCard(
        <>
          <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
            Matches
          </h1>
          <p className="text-sm font-medium text-violet-100/80">
            Log in to see your matches.
          </p>
          <Link
            to="/login"
            className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
          >
            Log in
          </Link>
        </>,
      ),
    )
  }

  if (myPets.isPending) {
    return pageShell(
      statusCard(
        <p role="status" className="text-sm font-medium text-violet-100/85">
          Loading your pets...
        </p>,
      ),
    )
  }

  if (myPets.isError) {
    return pageShell(
      statusCard(
        <p
          role="alert"
          className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200"
        >
          Could not load your pets: {myPets.error.message}
        </p>,
      ),
    )
  }

  if (myPets.data.length === 0) {
    return pageShell(
      statusCard(
        <>
          <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
            Matches
          </h1>
          <p className="text-sm font-medium text-violet-100/80">
            Add a pet profile to start matching.
          </p>
          <Link
            to="/pets/new"
            className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
          >
            Add your pet
          </Link>
        </>,
      ),
    )
  }

  if (matches.isPending) {
    return pageShell(
      <>
        <div className="relative z-10 text-center">
          <h1 className="text-3xl font-extrabold uppercase tracking-wide text-amber-300 drop-shadow">
            Your matches
          </h1>
        </div>
        {petSelector}
        {statusCard(
          <p role="status" className="text-sm font-medium text-violet-100/85">
            Loading your matches...
          </p>,
        )}
      </>,
    )
  }

  if (matches.isError) {
    return pageShell(
      <>
        <div className="relative z-10 text-center">
          <h1 className="text-3xl font-extrabold uppercase tracking-wide text-amber-300 drop-shadow">
            Your matches
          </h1>
        </div>
        {petSelector}
        {statusCard(
          <p
            role="alert"
            className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200"
          >
            Could not load your matches: {matches.error.message}
          </p>,
        )}
      </>,
    )
  }

  return pageShell(
    <>
      <div className="relative z-10 text-center">
        <h1 className="text-3xl font-extrabold uppercase tracking-wide text-amber-300 drop-shadow sm:text-4xl">
          Your matches
        </h1>
        <p className="mt-1 text-sm font-medium text-violet-100/80">
          Say hello and plan a playdate
        </p>
      </div>

      {petSelector}

      {matches.data.length === 0 ? (
        statusCard(
          <>
            <span aria-hidden="true" className="text-4xl">
              🐾
            </span>
            <p className="text-base font-semibold text-violet-100/90">
              No matches yet. Keep browsing!
            </p>
            <Link
              to="/browse"
              className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
            >
              Browse pets
            </Link>
          </>,
        )
      ) : (
        <ul className="match-list relative z-20 grid w-full max-w-5xl grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {matches.data.map((match) => (
            <li key={match.id} className="group relative">
              <div
                aria-hidden="true"
                className="pet-card-glow pointer-events-none absolute -inset-1.5 rounded-3xl bg-amber-300/20 blur-xl transition-opacity duration-200 group-hover:opacity-100"
              />
              <div className="relative flex h-full flex-col justify-between gap-4 rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 p-5 shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md">
                <PetCard pet={match.pet} />

                <div className="flex flex-col gap-3 border-t border-violet-300/25 pt-3.5 text-center">
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-200/90">
                    Matched{' '}
                    {match.created_at ? (
                      <time dateTime={match.created_at}>
                        {new Date(match.created_at).toLocaleDateString()}
                      </time>
                    ) : (
                      'date unavailable'
                    )}
                  </p>

                  <Link
                    to={`/matches/${match.id}`}
                    className="inline-flex w-full items-center justify-center rounded-2xl border-2 border-amber-300 bg-amber-300 px-4 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition-all duration-150 hover:bg-amber-400 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/40"
                  >
                    Open chat with {match.pet.name}
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>,
  )
}

export default Matches
