import { useState } from 'react'
import { Pet } from '../../models/pets'

interface Props {
	pet: Pet
}

function BrowseCard({ pet }: Props) {
	const [showDetails, setShowDetails] = useState(false)

	return (
		<button
			type="button"
			className="browse-card"
			onClick={() => setShowDetails(!showDetails)}
			aria-pressed={showDetails}
		>
			{showDetails ? (
				<span className="card-back">
					<span className="card-name">{pet.name}</span>
					<span>Breed: {pet.breed || 'Not given'}</span>
					<span>Age: {pet.age ?? 'Not given'}</span>
					<span>Size: {pet.size || 'Not given'}</span>
					<span>Bio: {pet.bio || 'Not given'}</span>
					<span>Likes: {pet.likes || 'Not given'}</span>
					<span>Dislikes: {pet.dislikes || 'Not given'}</span>
				</span>
			) : (
				<span className="card-front">
					<img src={pet.photo_url} alt={pet.name} />
					<span className="card-name">{pet.name}</span>
					<span className="card-hint">Tap to see more</span>
				</span>
			)}
		</button>
	)
}

export default BrowseCard
