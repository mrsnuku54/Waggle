import HomeView from '../components/HomeView'
import { sampleOwner, samplePets } from '../data/sampleData'

function Home() {
	// TODO: swap for useUser() (Travis) and useMyPets() when ready
	const owner = sampleOwner
	const pets = samplePets

	return <HomeView owner={owner} pets={pets} />
}

export default Home
