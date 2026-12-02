import { useState } from 'react'
import { Link } from 'react-router'
import waggleBg from '../assets/photoWithNoWaggle.png'
import BrowseCard from '../components/BrowseCard'
import SwipeButtons from '../components/SwipeButtons'
import { useAddSwipe } from '../hooks/useAddSwipe'
import { useBrowsePets } from '../hooks/useBrowsePets'
import { useMyPets } from '../hooks/useMyPets'
import { useOwner } from '../hooks/useOwner'
import LovePotionBackground from '../components/LovePotionBackground'

function Browse() {
  const owner = useOwner()
  const myPets = useMyPets(owner.data?.id)
  const [selectedPetId, setSelectedPetId] = useState<number>()
  const myPet =
    myPets.data?.find((ownedPet) => ownedPet.id === selectedPetId) ??
    myPets.data?.[0]
  const petsQuery = useBrowsePets(owner.data?.id, myPet?.id)
  const [index, setIndex] = useState(0)
  const [cardKey, setCardKey] = useState(0)
  const addSwipe = useAddSwipe()

  const pets = petsQuery.data ?? []
  const pet = pets[index]
  const hasActiveCard = Boolean(pet)

  const petSelector =
    myPets.data && myPets.data.length > 1 ? (
      <div className="relative z-30 flex flex-wrap items-center justify-center gap-2.5 rounded-2xl border border-amber-300/80 bg-amber-50/95 px-4 py-2.5 text-slate-900 shadow-xl shadow-black/40 ring-2 ring-amber-300/50 backdrop-blur-sm">
        <label
          htmlFor="browse-as-pet"
          className="text-sm font-bold text-slate-900"
        >
          Choose which pet to swipe as
        </label>
        <select
          id="browse-as-pet"
          value={myPet?.id}
          onChange={(event) => {
            setSelectedPetId(Number(event.target.value))
            setIndex(0)
            setCardKey((key) => key + 1)
            addSwipe.reset()
          }}
          className="cursor-pointer rounded-xl border border-amber-400 bg-white px-3 py-1.5 text-sm font-semibold text-slate-900 shadow-sm outline-none transition focus:border-amber-600 focus:ring-2 focus:ring-amber-300"
        >
          {myPets.data.map((ownedPet) => (
            <option key={ownedPet.id} value={ownedPet.id}>
              {ownedPet.name}
            </option>
          ))}
        </select>
      </div>
    ) : null

  function handleSwipe(liked: boolean) {
    if (!pet || !myPet || addSwipe.isPending) return

    addSwipe.mutate(
      {
        swiper_pet_id: myPet.id,
        swiped_pet_id: pet.id,
        liked,
      },
      {
        onSuccess: () => setIndex((currentIndex) => currentIndex + 1),
        onError: () => setCardKey((key) => key + 1),
      },
    )
  }

  if (owner.isPending) {
    return <p role="status">Loading your profile...</p>
  }

  if (owner.isError) {
    return (
      <p role="alert">Could not load your profile: {owner.error.message}</p>
    )
  }

  if (!owner.data) {
    return (
      <section className="browse">
        <h1>Browse</h1>
        <p>Log in to browse pets.</p>
        <Link to="/login">Log in</Link>
      </section>
    )
  }

  if (myPets.isPending) {
    return <p role="status">Loading your pets...</p>
  }

  if (myPets.isError) {
    return <p role="alert">Could not load your pets: {myPets.error.message}</p>
  }

  if (!myPet) {
    return (
      <section className="browse">
        <h1>Browse</h1>
        <p>Add a pet profile before browsing.</p>
        <Link to="/pets/new">Add your pet</Link>
      </section>
    )
  }

  if (!owner.data.location) {
    return (
      <section className="browse relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center gap-4 px-4 py-8 text-center">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${waggleBg})` }}
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-slate-950/60 backdrop-blur-[2px]"
        />
        <div className="relative z-10 flex max-w-md flex-col items-center gap-4 rounded-3xl border border-amber-300/60 bg-slate-950/75 p-6 text-amber-50 shadow-2xl backdrop-blur-md">
          <h1 className="text-3xl font-extrabold tracking-tight text-amber-300">
            Browse
          </h1>
          <p className="text-sm leading-relaxed text-amber-100">
            Choose your location before browsing pets in your region.
          </p>
          <Link
            to="/settings"
            className="rounded-2xl border-2 border-amber-300 bg-amber-300 px-5 py-2.5 text-sm font-extrabold uppercase tracking-wide text-slate-950 shadow transition hover:bg-amber-400"
          >
            Set your location
          </Link>
        </div>
      </section>
    )
  }

  if (petsQuery.isPending) {
    return (
       <section className="browse relative flex min-h-[70vh] flex-col items-center justify-center gap-4">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${waggleBg})` }}
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-slate-950/45 backdrop-blur-[1px]"
        />
        <h1 className="relative z-10 text-3xl font-extrabold tracking-tight text-white/75">
          Browse
        </h1>
        <div className="relative z-30">{petSelector}</div>
        <p role="status" className="relative z-10 text-sm text-slate-300/75">
          Loading pets nearby...
        </p>
      </section>
    )
  }

  if (petsQuery.isError) {
    return (
      <section className="browse relative flex min-h-screen flex-col items-center justify-center gap-4 px-4 py-8">
        <div
          aria-hidden="true"
          style={{ backgroundImage: `url(${waggleBg})` }}
          className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 bg-slate-950/55"
        />
        <h1 className="relative z-10 text-3xl font-extrabold tracking-tight text-white/75">
          Browse
        </h1>
        <div className="relative z-30">{petSelector}</div>
        <p
          role="alert"
          className="relative z-10 rounded-xl bg-red-950/80 px-4 py-2 text-sm font-medium text-red-200"
        >
          Could not load pets nearby: {petsQuery.error.message}
        </p>
      </section>
    )
  }

  const noMorePets = !pet
  const isLastCard = Boolean(pet) && index === pets.length - 1
  const showLabel = noMorePets || isLastCard

  return (
    <section className="browse relative flex min-h-[calc(100vh-6rem)] flex-col items-center justify-center gap-4 px-4 py-8">
      {/* Full-page background image */}
      <div
        aria-hidden="true"
        style={{ backgroundImage: `url(${waggleBg})` }}
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat"
      />

       {/* Full-page shaded overlay: gets darker/moodier when a card is active */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-0 transition-all duration-300 ${
          hasActiveCard
            ? 'bg-slate-950/65 backdrop-blur-[2px]'
            : 'bg-slate-950/35'
        }`}
      />

       <LovePotionBackground layerClass="z-[1]" />

      {/* Lower-contrast heading & counter so the card + dropdown stand out */}
      <div className="relative z-10 flex flex-col items-center gap-1 text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-amber-300">
          Browse
        </h1>
        <p className="text-xs font-medium uppercase tracking-widest text-amber-300">
          {index + 1} of {pets.length}
        </p>
      </div>

      {/* Highlighted pet selector dropdown */}
      {petSelector}

      {addSwipe.isError && (
        <p
          role="alert"
          className="relative z-20 rounded-xl border border-red-400/50 bg-red-950/85 px-4 py-2 text-sm font-medium text-red-200 shadow"
        >
          Could not save your last swipe: {addSwipe.error.message}
        </p>
      )}

      {/* The slot is card-sized. The label sits behind the last card. */}
      <div className="relative z-30 mx-auto aspect-[3/4] w-80 max-w-[90vw] sm:w-96">
        {showLabel && (
          <div
            role={noMorePets ? 'status' : undefined}
            aria-hidden={noMorePets ? undefined : true}
            className="absolute inset-2 z-0 flex flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-amber-300/75 bg-slate-950/30 p-6 text-center backdrop-blur-[2px]"
          >
            <span aria-hidden="true" className="text-5xl drop-shadow">
              🐾
            </span>
            <p className="text-2xl font-bold leading-tight text-amber-50 drop-shadow">
              No more pets in your location
            </p>
          </div>
        )}

        {pet && (
          <div className="relative z-10">
            <BrowseCard
              key={`${pet.id}-${cardKey}`}
              pet={pet}
              onSwipe={handleSwipe}
            />
          </div>
        )}
      </div>

      {/* Slightly subdued helper text */}
      <p className="relative z-10 min-h-14 max-w-sm text-center text-xs italic leading-relaxed text-slate-300/65">
        {pet
          ? 'Drag the card right to like or left to pass. On a keyboard, press → to like and ← to pass. Click the card to flip it.'
          : 'Check back soon for new friends.'}
      </p>

      {/* Hidden unless focused: a swipe alternative for screen readers and keyboards */}
      {pet && (
        <div className="relative z-30 sr-only focus-within:not-sr-only">
          <SwipeButtons
            petName={pet.name}
            onLike={() => handleSwipe(true)}
            onPass={() => handleSwipe(false)}
            disabled={addSwipe.isPending}
          />
        </div>
      )}
    </section>
  )
}

export default Browse
