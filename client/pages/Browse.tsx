import { useState } from 'react'
import { Link } from 'react-router'
import BrowseCard from '../components/BrowseCard'
import SwipeButtons from '../components/SwipeButtons'
import { useAddSwipe } from '../hooks/useAddSwipe'
import { useBrowsePets } from '../hooks/useBrowsePets'
import { useMyPets } from '../hooks/useMyPets'
import { useOwner } from '../hooks/useOwner'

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
  const petSelector =
    myPets.data && myPets.data.length > 1 ? (
      <div className="flex items-center gap-2">
        <label htmlFor="browse-as-pet" className="font-semibold">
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
          className="rounded-md border border-gray-300 px-3 py-2"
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

  if (!owner.data.location) {
    return (
      <section className="browse">
        <h1>Browse</h1>
        <p>Choose your location before browsing pets in your region.</p>
        <Link to="/settings">Set your location</Link>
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

  if (petsQuery.isPending) {
    return (
      <section className="browse flex min-h-[70vh] flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Browse</h1>
        {petSelector}
        <p role="status">Loading pets nearby...</p>
      </section>
    )
  }

  if (petsQuery.isError) {
    return (
      <section className="browse flex min-h-[70vh] flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Browse</h1>
        {petSelector}
        <p role="alert">Could not load pets nearby: {petsQuery.error.message}</p>
      </section>
    )
  }

  if (!pet) {
    return (
      <section className="browse flex min-h-[70vh] flex-col items-center justify-center gap-4">
        <h1 className="text-3xl font-bold text-slate-900">Browse</h1>
        {petSelector}
        <p role="status">No more pets in your location</p>
      </section>
    )
  }

  return (
    <section className="browse flex min-h-[70vh] flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold text-slate-900">Browse</h1>
      {petSelector}
      <p className="text-sm text-slate-700">
        {index + 1} of {pets.length}
      </p>

      {addSwipe.isError && (
        <p role="alert" className="text-sm font-medium text-red-700">
          Could not save your last swipe: {addSwipe.error.message}
        </p>
      )}

      <BrowseCard
        key={`${pet.id}-${cardKey}`}
        pet={pet}
        onSwipe={handleSwipe}
      />

      <p className="max-w-xs text-center text-sm italic text-slate-700">
        Drag the card right to like or left to pass. On a keyboard, press → to
        like and ← to pass. Click the card to flip it.
      </p>

      {/* Hidden unless focused: a swipe alternative for screen readers and keyboards */}
      <div className="sr-only focus-within:not-sr-only">
        <SwipeButtons
          petName={pet.name}
          onLike={() => handleSwipe(true)}
          onPass={() => handleSwipe(false)}
          disabled={addSwipe.isPending}
        />
      </div>
    </section>
  )
}

export default Browse
