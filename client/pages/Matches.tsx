import { Link } from 'react-router'
import PetCard from '../components/PetCard'
import { useMatches } from '../hooks/useMatches'
import { useMyPets } from '../hooks/useMyPets'
import { useOwner } from '../hooks/useOwner'

function Matches() {
  const owner = useOwner()
  const myPets = useMyPets(owner.data?.id)
  const myPetIds = myPets.data?.map((pet) => pet.id)
  const matches = useMatches(myPetIds)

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
    return <p role="status">Loading your matches...</p>
  }

  if (matches.isError) {
    return <p role="alert">Could not load your matches: {matches.error.message}</p>
  }

  return (
    <section className="matches">
      <h1>Your matches</h1>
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
