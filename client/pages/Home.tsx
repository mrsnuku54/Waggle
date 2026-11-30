import HomeView from '../components/HomeView'
import { useMyPets } from '../hooks/useMyPets'
import { useOwner } from '../hooks/useOwner'

function Home() {
	const owner = useOwner()
	const pets = useMyPets(owner.data?.id)

	if (owner.isPending) {
		return <p role="status">Loading your profile...</p>
	}

	if (owner.isError) {
		return <p role="alert">Could not load your profile: {owner.error.message}</p>
	}

	if (!owner.data) {
		return <HomeView owner={null} pets={[]} />
	}

	if (pets.isPending) {
		return <p role="status">Loading your pets...</p>
	}

	if (pets.isError) {
		return <p role="alert">Could not load your pets: {pets.error.message}</p>
	}

	return <HomeView owner={owner.data} pets={pets.data} />
}

export default Home
