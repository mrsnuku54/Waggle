import { Link } from 'react-router'
import type { MatchedPet } from '../apis/matches'
import PetCard from './PetCard'
import { RealtimeChat } from './realtime-chat'

interface IndividualMatchProps {
  match: MatchedPet
  username: string
}

function IndividualMatch({ match, username }: IndividualMatchProps) {
  return (
    <section className="mx-auto grid max-w-5xl gap-6 p-4">
      <div>
        <Link to="/matches">Back to matches</Link>
        <h1 className="mt-2 text-2xl font-bold">Chat with {match.pet.name}</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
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
        </div>
        <div
          aria-label={`Chat with ${match.pet.name}`}
          className="h-[min(70vh,48rem)] min-h-96 overflow-hidden rounded-xl border border-border"
        >
          <RealtimeChat matchId={match.id} username={username} />
        </div>
      </div>
    </section>
  )
}

export default IndividualMatch
