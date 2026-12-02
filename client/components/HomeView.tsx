import { useState } from 'react'
import { Link } from 'react-router'
import { Owner } from '../../models/owners'
import { Pet } from '../../models/pets'
import BrowseCard from './BrowseCard'
import LovePotionBackground from './LovePotionBackground'

interface Props {
  owner: Owner | null
  pets: Pet[]
}

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-800 focus-visible:ring-offset-2'

const buttonClass = `rounded-full bg-violet-600 px-8 py-3 text-lg font-semibold text-white shadow-[0_0_25px_rgba(192,132,252,0.9)] hover:bg-violet-700 ${focusRing}`
const linkClass = `rounded-full border-2 border-violet-600 bg-white px-8 py-3 text-lg font-semibold text-violet-950 hover:bg-violet-50 ${focusRing}`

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
      <LovePotionBackground />

        <h1 className="text-4xl font-bold text-[#0ea5ff] [text-shadow:-2px_-2px_0_#fff,2px_-2px_0_#fff,-2px_2px_0_#fff,2px_2px_0_#fff,0_-2px_0_#fff,0_2px_0_#fff,-2px_0_0_#fff,2px_0_0_#fff]">
        Nau Mai, Haere Mai, {owner.name}
      </h1>
      <div
        aria-hidden="true"
        className="h-1 w-56 rounded-full bg-gradient-to-r from-transparent via-[#0ea5ff] to-transparent"
      />

      {pet ? (
        <>
          <h2 className="text-2xl font-extrabold text-[#3dff8c] drop-shadow-[0_2px_3px_rgba(30,5,56,0.55)]">
            Your pets
          </h2>

          {pets.length > 1 && (
            <div className="flex items-center gap-2 rounded-full bg-white/90 py-1 pl-4 pr-1">
              <label
                htmlFor="choose-pet"
                className="font-semibold text-[#0ea5ff]"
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

          <div className="mt-36 mb-36 scale-150">
            <BrowseCard key={pet.id} pet={pet} />
          </div>

          <p className="rounded-full bg-white/90 px-4 py-1 text-sm font-semibold italic text-[#0ea5ff]">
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
