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
  const myPet = myPets.data?.[0]
  const petsQuery = useBrowsePets(owner.data?.id, myPet?.id)
  const [index, setIndex] = useState(0)
  const addSwipe = useAddSwipe()

  const pets = petsQuery.data ?? []
  const pet = pets[index]

  function handleSwipe(liked: boolean) {
    if (!pet || !myPet) return

    addSwipe.mutate(
      {
        swiper_pet_id: myPet.id,
        swiped_pet_id: pet.id,
        liked,
      },
      { onSuccess: () => setIndex((currentIndex) => currentIndex + 1) },
    )
  }

  if (owner.isPending) {
    return <p role="status">Loading your profile...</p>
  }

  if (owner.isError) {
    return <p role="alert">Could not load your profile: {owner.error.message}</p>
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
    return <p role="status">Loading pets nearby...</p>
  }

  if (petsQuery.isError) {
    return <p role="alert">Could not load pets nearby: {petsQuery.error.message}</p>
  }

  if (!pet) {
    return (
      <section className="browse">
        <h1>Browse</h1>
        <p role="status">No more pets in your location</p>
      </section>
    )
  }

  return (
    <section className="browse">
      <h1>Browse</h1>
      <p className="browse-count">
        {index + 1} of {pets.length}
      </p>

      {addSwipe.isError && (
        <p role="alert">Could not save your last swipe: {addSwipe.error.message}</p>
      )}

      <BrowseCard key={pet.id} pet={pet} />

      <SwipeButtons
        petName={pet.name}
        onLike={() => handleSwipe(true)}
        onPass={() => handleSwipe(false)}
        disabled={addSwipe.isPending}
      />
    </section>
  )
}

export default Browse
