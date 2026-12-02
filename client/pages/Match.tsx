import { Link, useParams } from 'react-router'
import waggleBg from '../assets/photoWithNoWaggle.png'
import IndividualMatch from '../components/IndividualMatch'
import { useMatches } from '../hooks/useMatches'
import { useMyPets } from '../hooks/useMyPets'
import { useOwner } from '../hooks/useOwner'

function Match() {
  const { matchId: rawMatchId } = useParams()
  const matchId = Number(rawMatchId)
  const isValidMatchId = Number.isSafeInteger(matchId) && matchId > 0
  const owner = useOwner()
  const myPets = useMyPets(owner.data?.id)
  const myPetIds = myPets.data?.map((pet) => pet.id)
  const matches = useMatches(isValidMatchId ? myPetIds : undefined)

  const pageShell = (content: React.ReactNode) => (
    <section className="match-page relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center gap-6 px-4 py-8">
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

      <div className="relative z-20 flex w-full max-w-5xl flex-col items-center">
        {content}
      </div>
    </section>
  )

  const statusCard = (content: React.ReactNode) => (
    <div className="relative w-full max-w-md">
      <div
        aria-hidden="true"
        className="pet-card-glow pointer-events-none absolute -inset-1.5 rounded-3xl bg-amber-300/20 blur-xl"
      />
      <div className="relative flex flex-col items-center gap-4 rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 p-6 text-center shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md">
        {content}
      </div>
    </div>
  )

  if (!isValidMatchId) {
    return pageShell(
      statusCard(
        <>
          <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
            Match not found
          </h1>
          <Link
            to="/matches"
            className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
          >
            Back to matches
          </Link>
        </>,
      ),
    )
  }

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
            Match chat
          </h1>
          <p className="text-sm font-medium text-violet-100/80">
            Log in to view this match.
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
            Match chat
          </h1>
          <p className="text-sm font-medium text-violet-100/80">
            Add a pet profile to see your matches.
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
      statusCard(
        <p role="status" className="text-sm font-medium text-violet-100/85">
          Loading this match...
        </p>,
      ),
    )
  }

  if (matches.isError) {
    return pageShell(
      statusCard(
        <p
          role="alert"
          className="rounded-xl border border-rose-400/50 bg-rose-950/85 px-4 py-3 text-sm font-medium text-rose-200"
        >
          Could not load this match: {matches.error.message}
        </p>,
      ),
    )
  }

  const match = matches.data.find((item) => item.id === matchId)
  if (!match) {
    return pageShell(
      statusCard(
        <>
          <h1 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
            Match not found
          </h1>
          <p className="text-sm font-medium text-violet-100/80">
            This match does not exist or is not available to your account.
          </p>
          <Link
            to="/matches"
            className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow-md transition hover:bg-amber-400"
          >
            Back to matches
          </Link>
        </>,
      ),
    )
  }

  return pageShell(<IndividualMatch match={match} username={owner.data.name} />)
}

export default Match
