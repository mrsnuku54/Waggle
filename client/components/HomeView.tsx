import { useState } from 'react'
import { Link } from 'react-router'
import { Owner } from '../../models/owners'
import { Pet } from '../../models/pets'
import BrowseCard from './BrowseCard'

interface Props {
  owner: Owner | null
  pets: Pet[]
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-800 focus-visible:ring-offset-2'

const buttonClass = `rounded-full bg-violet-600 px-8 py-3 text-lg font-semibold text-white shadow-[0_0_25px_rgba(192,132,252,0.9)] hover:bg-violet-700 ${focusRing}`
const linkClass = `rounded-full border-2 border-violet-600 bg-white px-8 py-3 text-lg font-semibold text-violet-950 hover:bg-violet-50 ${focusRing}`

// Floating pets and sparkles behind the Home page (decoration only)
const sparkles = [
  { emoji: '🐶', className: 'left-[8%] top-[25%] text-7xl -rotate-12' },
  { emoji: '🐱', className: 'left-[16%] top-[62%] text-6xl' },
  { emoji: '🐰', className: 'right-[10%] top-[27%] text-7xl rotate-12' },
  { emoji: '🦜', className: 'right-[16%] top-[64%] text-6xl' },
  { emoji: '🐾', className: 'left-[28%] top-[14%] text-4xl' },
  { emoji: '🐾', className: 'right-[28%] top-[15%] text-4xl' },
  { emoji: '✦', className: 'left-[14%] top-[20%] text-2xl text-white animate-pulse' },
  { emoji: '✦', className: 'left-[8%] top-[47%] text-xl text-white animate-pulse' },
  { emoji: '✧', className: 'left-[23%] top-[56%] text-lg text-white animate-pulse' },
  { emoji: '✧', className: 'right-[14%] top-[22%] text-xl text-white animate-pulse' },
  { emoji: '✦', className: 'right-[9%] top-[48%] text-lg text-white animate-pulse' },
  { emoji: '✦', className: 'right-[23%] top-[58%] text-2xl text-white animate-pulse' },
]

function HomeView({ owner, pets }: Props) {
  const [selectedPetId, setSelectedPetId] = useState<number | undefined>(
    undefined,
  )

  if (!owner) {
    return (
      <section className="mx-auto flex max-w-3xl flex-col items-center gap-6 p-6 text-center">
        <img
          src="/images/waggle-hero.webp"
          alt="Two dogs playing together in a park"
          className="w-full rounded-3xl border-4 border-white/70 object-cover shadow-lg"
        />
        <h1 className="text-5xl font-bold text-slate-900">Waggle</h1>
        <p className="text-xl text-slate-800">
          All the swipes, none of the regret!
        </p>
        <div className="flex gap-4">
          <Link to="/signup" className={buttonClass}>
            Sign up
          </Link>
          <Link to="/login" className={linkClass}>
            Log in
          </Link>
        </div>
      </section>
    )
  }

  const pet = pets.find((myPet) => myPet.id === selectedPetId) ?? pets[0]

  return (
    <section className="relative z-10 mx-auto flex max-w-3xl flex-col items-center gap-5 p-6 text-center">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10">
        {sparkles.map((item, index) => (
          <span
            key={index}
            className={`absolute drop-shadow-[0_0_14px_rgba(233,213,255,1)] ${item.className}`}
          >
            {item.emoji}
          </span>
        ))}
      </div>

      <h1 className="text-4xl font-bold text-white drop-shadow-[0_0_12px_rgba(192,132,252,0.9)]">
        Welcome, {owner.name}
      </h1>
      <div
        aria-hidden="true"
        className="h-1 w-56 rounded-full bg-gradient-to-r from-transparent via-violet-300 to-transparent"
      />

      {pet ? (
        <>
          <h2 className="text-xl font-semibold text-white">Your pets</h2>

          {pets.length > 1 && (
            <div className="flex items-center gap-2">
              <label
                htmlFor="choose-pet"
                className="font-semibold text-white"
              >
                Choose a pet
              </label>
              <select
                id="choose-pet"
                value={pet.id}
                onChange={(e) => setSelectedPetId(Number(e.target.value))}
                className="rounded-full border-2 border-violet-300 bg-white px-4 py-2 text-slate-900"
              >
                {pets.map((myPet) => (
                  <option key={myPet.id} value={myPet.id}>
                    {myPet.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="my-10 scale-125">
            <BrowseCard key={pet.id} pet={pet} />
          </div>

          <p className="max-w-xs text-sm italic text-violet-100">
            Click the card to flip it and see {pet.name} details.
          </p>

          <div className="flex flex-wrap justify-center gap-6">
            <Link to={`/pets/${pet.id}/edit`} className={linkClass}>
              Edit {pet.name}
            </Link>
            <Link to="/pets/new" className={buttonClass}>
              Add another pet
            </Link>
          </div>
        </>
      ) : (
        <Link to="/pets/new" className={buttonClass}>
          Create your pet profile
        </Link>
      )}
    </section>
  )
}

export default HomeView
