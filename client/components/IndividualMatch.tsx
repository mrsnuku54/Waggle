import { useState, type MouseEvent } from 'react'
import { Link } from 'react-router'
import type { MatchedPet } from '../apis/matches'
import PetCard from './PetCard'
import { RealtimeChat } from './realtime-chat'

interface IndividualMatchProps {
  match: MatchedPet
  username: string
}

function IndividualMatch({ match, username }: IndividualMatchProps) {
  const [isFlipped, setIsFlipped] = useState(false)
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 })

  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5

    setTilt({
      rotateX: Number((-y * 10).toFixed(2)),
      rotateY: Number((x * 10).toFixed(2)),
    })
  }

  function handleMouseLeave() {
    setTilt({ rotateX: 0, rotateY: 0 })
  }

  const petDetails = match.pet as MatchedPet['pet'] & {
    bio?: string | null
    description?: string | null
    breed?: string | null
    size?: string | null
    age?: string | number | null
    temperament?: string | null
  }

  const aboutText =
    petDetails.bio ??
    petDetails.description ??
    'Ready for playdates, park walks, and making new furry friends!'

  return (
    <section className="mx-auto grid w-full max-w-5xl gap-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link
            to="/matches"
            className="inline-flex items-center gap-2 rounded-full border border-amber-300/60 bg-slate-950/70 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-violet-100 shadow-md backdrop-blur-md transition hover:border-amber-300 hover:text-amber-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300/30"
          >
            <span aria-hidden="true">←</span> Back to matches
          </Link>
          <h1 className="mt-3 text-3xl font-extrabold uppercase tracking-wide text-amber-300 drop-shadow sm:text-4xl">
            Chat with {match.pet.name}
          </h1>
        </div>

        <p className="rounded-full border border-violet-300/25 bg-slate-950/65 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-violet-200/90 backdrop-blur-md">
          Matched{' '}
          {match.created_at ? (
            <time dateTime={match.created_at}>
              {new Date(match.created_at).toLocaleDateString()}
            </time>
          ) : (
            'date unavailable'
          )}
        </p>
      </div>

      {/* Main 2-Column Grid */}
      <div className="grid items-start gap-6 md:grid-cols-2">
        {/* Left: Tilt + Glow + Flip Pet Card */}
        <div
          className="group relative mx-auto w-full max-w-md cursor-pointer select-none"
          style={{ perspective: '1200px' }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onClick={() => setIsFlipped((prev) => !prev)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ' ') {
              event.preventDefault()
              setIsFlipped((prev) => !prev)
            }
          }}
          role="button"
          tabIndex={0}
          aria-pressed={isFlipped}
          aria-label={`${match.pet.name} profile card. Click to flip for ${
            isFlipped ? 'photo' : 'details'
          }.`}
        >
          {/* Ambient Golden Glow */}
          <div
            aria-hidden="true"
            className="pet-card-glow pointer-events-none absolute -inset-2 rounded-3xl bg-amber-300/25 blur-xl transition-opacity duration-200 group-hover:opacity-100"
          />

          {/* 3D Tilt & Flip Wrapper */}
          <div
            className="relative grid transition-transform duration-300 ease-out"
            style={{
              transformStyle: 'preserve-3d',
              transform: `rotateX(${tilt.rotateX}deg) rotateY(${
                tilt.rotateY + (isFlipped ? 180 : 0)
              }deg)`,
            }}
          >
            {/* FRONT FACE */}
            <div
              className="col-start-1 row-start-1 flex flex-col justify-between gap-4 rounded-3xl border-2 border-amber-300/75 bg-slate-950/65 p-5 shadow-2xl shadow-black/60 ring-1 ring-violet-300/25 backdrop-blur-md"
              style={{ backfaceVisibility: 'hidden' }}
            >
              <PetCard pet={match.pet} />

              <div className="flex items-center justify-between border-t border-violet-300/25 pt-3 text-xs font-bold uppercase tracking-wider text-violet-200/85">
                <span>
                  Matched{' '}
                  {match.created_at ? (
                    <time dateTime={match.created_at}>
                      {new Date(match.created_at).toLocaleDateString()}
                    </time>
                  ) : (
                    'date unavailable'
                  )}
                </span>
                <span className="rounded-full border border-amber-300/50 bg-amber-300/15 px-2.5 py-0.5 text-[11px] text-amber-300">
                  Tap to flip ↻
                </span>
              </div>
            </div>

            {/* BACK FACE */}
            <div
              className="col-start-1 row-start-1 flex flex-col justify-between gap-5 rounded-3xl border-2 border-amber-300/80 bg-slate-950/80 p-6 text-violet-50 shadow-2xl shadow-black/65 ring-1 ring-violet-300/30 backdrop-blur-md"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-violet-300/25 pb-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-violet-200/80">
                      Match Profile
                    </p>
                    <h2 className="text-2xl font-extrabold uppercase tracking-wide text-amber-300">
                      {match.pet.name}
                    </h2>
                  </div>
                  <span className="rounded-full border border-amber-300/60 bg-amber-300/15 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-300">
                    Matched
                  </span>
                </div>

                {(petDetails.breed || petDetails.size || petDetails.age) && (
                  <dl className="grid grid-cols-2 gap-3">
                    {petDetails.breed ? (
                      <div className="rounded-2xl border border-violet-300/20 bg-slate-900/75 p-3">
                        <dt className="text-[11px] font-bold uppercase tracking-wider text-violet-200/75">
                          Breed
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold text-violet-50">
                          {petDetails.breed}
                        </dd>
                      </div>
                    ) : null}

                    {petDetails.size ? (
                      <div className="rounded-2xl border border-violet-300/20 bg-slate-900/75 p-3">
                        <dt className="text-[11px] font-bold uppercase tracking-wider text-violet-200/75">
                          Size
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold capitalize text-violet-50">
                          {petDetails.size}
                        </dd>
                      </div>
                    ) : null}

                    {petDetails.age !== undefined && petDetails.age !== null ? (
                      <div className="rounded-2xl border border-violet-300/20 bg-slate-900/75 p-3">
                        <dt className="text-[11px] font-bold uppercase tracking-wider text-violet-200/75">
                          Age
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold text-violet-50">
                          {petDetails.age}
                        </dd>
                      </div>
                    ) : null}

                    {petDetails.temperament ? (
                      <div className="rounded-2xl border border-violet-300/20 bg-slate-900/75 p-3">
                        <dt className="text-[11px] font-bold uppercase tracking-wider text-violet-200/75">
                          Vibe
                        </dt>
                        <dd className="mt-0.5 text-sm font-bold text-violet-50">
                          {petDetails.temperament}
                        </dd>
                      </div>
                    ) : null}
                  </dl>
                )}

                <div className="rounded-2xl border border-violet-300/20 bg-slate-900/75 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-200/80">
                    About {match.pet.name}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-violet-100/90">
                    {aboutText}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-violet-300/25 pt-3 text-xs font-bold uppercase tracking-wider text-violet-200/85">
                <span>
                  Matched{' '}
                  {match.created_at ? (
                    <time dateTime={match.created_at}>
                      {new Date(match.created_at).toLocaleDateString()}
                    </time>
                  ) : (
                    'date unavailable'
                  )}
                </span>
                <span className="rounded-full border border-amber-300/50 bg-amber-300/15 px-2.5 py-0.5 text-[11px] text-amber-300">
                  Tap to flip back ↺
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Realtime Chat */}
        <div
          aria-label={`Chat with ${match.pet.name}`}
          className="h-[min(70vh,48rem)] min-h-96 w-full"
        >
          <RealtimeChat matchId={match.id} username={username} />
        </div>
      </div>
    </section>
  )
}

export default IndividualMatch
