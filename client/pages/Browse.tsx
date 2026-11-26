import { useState } from 'react'
import BrowseCard from '../components/BrowseCard'
import SwipeButtons from '../components/SwipeButtons'
import { useAddSwipe } from '../hooks/useAddSwipe'
import { sampleBrowsePets, samplePets } from '../data/sampleData'

function Browse() {
  // TODO: swap for useBrowsePets() and useMyPets() when the backend is ready
  const pets = sampleBrowsePets
  const myPet = samplePets[0]

  const [index, setIndex] = useState(0)
  const addSwipe = useAddSwipe()

  const pet = pets[index]

  function handleSwipe(liked: boolean) {
    if (!pet) return

    addSwipe.mutate({
      swiper_pet_id: myPet.id,
      swiped_pet_id: pet.id,
      liked,
    })
    setIndex(index + 1)
  }

  if (!pet) {
    return (
      <section className="browse">
        <h1>Browse</h1>
        <p role="status">No more pets nearby</p>
      </section>
    )
  }

  return (
    <section className="browse">
      <h1>Browse</h1>
      <p className="browse-count">
        {index + 1} of {pets.length}
      </p>

      {addSwipe.isError && <p role="alert">Could not save your last swipe.</p>}

      <BrowseCard key={pet.id} pet={pet} />

      <SwipeButtons
        petName={pet.name}
        onLike={() => handleSwipe(true)}
        onPass={() => handleSwipe(false)}
      />
    </section>
  )
}

export default Browse
