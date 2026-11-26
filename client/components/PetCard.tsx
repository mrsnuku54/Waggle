import { Pet } from '../../models/pets'

interface Props {
	pet: Pet
}

function PetCard({ pet }: Props) {
	return (
		<article className="overflow-hidden rounded-xl border border-gray-200 bg-white">
			<img src={pet.photo_url} alt={pet.name} className="h-48 w-full object-cover" />
			<div className="p-4">
				<h3 className="text-xl font-bold">{pet.name}</h3>
				{pet.breed && <p className="text-gray-600">{pet.breed}</p>}
			</div>
		</article>
	)
}

export default PetCard
