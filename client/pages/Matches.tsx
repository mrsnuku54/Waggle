import { useState } from 'react'
import { Link } from 'react-router'
import PetCard from '../components/PetCard'
import { useMatches } from '../hooks/useMatches'
import { useMyPets } from '../hooks/useMyPets'
import { useOwner } from '../hooks/useOwner'

function Matches() {
  const owner = useOwner()
  const myPets = useMyPets(owner.data?.id)
  const [selectedPetId, setSelectedPetId] = useState<number>()
  const selectedPet =
    myPets.data?.find((pet) => pet.id === selectedPetId) ?? myPets.data?.[0]
  const matches = useMatches(selectedPet ? [selectedPet.id] : undefined)
  const petSelector =
    myPets.data && myPets.data.length > 1 ? (
      <div className="flex items-center gap-2">
        <label htmlFor="matches-for-pet" className="font-semibold">
          Show matches for
        </label>
        <select
          id="matches-for-pet"
          value={selectedPet?.id}
          onChange={(event) => setSelectedPetId(Number(event.target.value))}
          className="rounded-md border border-gray-300 px-3 py-2"
        >
          {myPets.data.map((pet) => (
            <option key={pet.id} value={pet.id}>
              {pet.name}
            </option>
          ))}
        </select>
      </div>
    ) : null

  if (owner.isPending) {
    return <p role="status">Loading your profile...</p>
  }

  if (owner.isError) {
    return <p role="alert">Could not load your profile: {owner.error.message}</p>
  }

  if (!owner.data) {
    return (
      <section className="matches">
        <h1>Matches</h1>
        <p>Log in to see your matches.</p>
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

  if (myPets.data.length === 0) {
    return (
      <section className="matches">
        <h1>Matches</h1>
        <p>Add a pet profile to start matching.</p>
        <Link to="/pets/new">Add your pet</Link>
      </section>
    )
  }

  if (matches.isPending) {
    return (
      <section className="matches">
        <h1>Your matches</h1>
        {petSelector}
        <p role="status">Loading your matches...</p>
      </section>
    )
  }

  if (matches.isError) {
    return (
      <section className="matches">
        <h1>Your matches</h1>
        {petSelector}
        <p role="alert">Could not load your matches: {matches.error.message}</p>
      </section>
    )
  }

  return (
    <section className="matches">
      <h1>Your matches</h1>
      {petSelector}
      {matches.data.length === 0 ? (
        <p>No matches yet. Keep browsing!</p>
      ) : (
        <ul className="match-list">
          {matches.data.map((match) => (
            <li key={match.id}>
              <PetCard pet={match.pet} />
              <p>
                Matched{' '}
                {match.created_at ? (
                  <time dateTime={match.created_at}>
                    {new Date(match.created_at).toLocaleDateString()}
                  </time>
                ) : (
                  'date unavailable'
                )}
              </p>
              <Link to={`/matches/${match.id}`}>Open chat with {match.pet.name}</Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default Matches
