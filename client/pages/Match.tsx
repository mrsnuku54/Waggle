import { Link, useParams } from 'react-router'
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

  if (!isValidMatchId) {
    return (
      <section className="p-4">
        <h1>Match not found</h1>
        <Link to="/matches">Back to matches</Link>
      </section>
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
      <section className="p-4">
        <h1>Match chat</h1>
        <p>Log in to view this match.</p>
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
      <section className="p-4">
        <h1>Match chat</h1>
        <p>Add a pet profile to see your matches.</p>
        <Link to="/pets/new">Add your pet</Link>
      </section>
    )
  }

  if (matches.isPending) {
    return <p role="status">Loading this match...</p>
  }

  if (matches.isError) {
    return <p role="alert">Could not load this match: {matches.error.message}</p>
  }

  const match = matches.data.find((item) => item.id === matchId)
  if (!match) {
    return (
      <section className="p-4">
        <h1>Match not found</h1>
        <p>This match does not exist or is not available to your account.</p>
        <Link to="/matches">Back to matches</Link>
      </section>
    )
  }

  return <IndividualMatch match={match} username={owner.data.name} />
}

export default Match
