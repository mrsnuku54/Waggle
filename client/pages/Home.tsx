import { Navigate } from 'react-router'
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
		// Not logged in: show the Waggle welcome page instead of an error
		if (owner.error.message.toLowerCase().includes('session missing')) {
			return <Navigate to="/login" replace />
		}
		return <p role="alert">Could not load your profile: {owner.error.message}</p>
	}

	if (!owner.data) {
		return <Navigate to="/login" replace />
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
