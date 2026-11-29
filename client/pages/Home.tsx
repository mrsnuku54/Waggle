import HomeView from '../components/HomeView'
import { samplePets } from '../data/sampleData'
import { useOwner } from '../hooks/useOwner'

function Home() {
	const owner = useOwner()
	const pets = samplePets

	if (owner.isPending) {
		return <p role="status">Loading your profile...</p>
	}

	if (owner.isError) {
		return <p role="alert">Could not load your profile: {owner.error.message}</p>
	}

	return <HomeView owner={owner.data ?? null} pets={pets} />
}

export default Home
