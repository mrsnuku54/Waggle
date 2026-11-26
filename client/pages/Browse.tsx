import { useState } from 'react'
import BrowseCard from '../components/BrowseCard'
import { sampleBrowsePets } from '../data/sampleData'

function Browse() {
	// TODO: swap for useBrowsePets() when the backend is ready
	const pets = sampleBrowsePets
	const [index, setIndex] = useState(0)

	const pet = pets[index]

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

			<BrowseCard key={pet.id} pet={pet} />

			<button type="button" onClick={() => setIndex(index + 1)}>
				Next
			</button>
		</section>
	)
}

export default Browse
