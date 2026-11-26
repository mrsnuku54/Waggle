import { useNavigate, useParams } from 'react-router'
import PetForm from '../components/PetForm'
import { useUpdatePet } from '../hooks/useUpdatePet'
import { samplePets } from '../data/sampleData'
import { PetData } from '../../models/pets'

function EditPet() {
	const { id } = useParams()
	const navigate = useNavigate()
	const updatePet = useUpdatePet()

	// TODO: swap for useMyPets() when ready
	const pets = samplePets
	const pet = pets.find((p) => p.id === Number(id))

	if (!pet) {
		return (
			<section className="edit-pet">
				<h1>Pet not found</h1>
				<p>We could not find that pet.</p>
			</section>
		)
	}

	const petId = pet.id

	const currentDetails: PetData = {
		name: pet.name,
		species: pet.species,
		breed: pet.breed,
		age: pet.age,
		size: pet.size,
		bio: pet.bio,
		likes: pet.likes,
		dislikes: pet.dislikes,
		photo_url: pet.photo_url,
	}

	function handleSubmit(updated: PetData) {
		updatePet.mutate(
			{ id: petId, pet: updated },
			{ onSuccess: () => navigate('/') },
		)
	}

	return (
		<section className="edit-pet">
			<h1>Edit {pet.name}</h1>

			{updatePet.isError && <p role="alert">Could not save your changes. Try again.</p>}

			<PetForm
				initialValues={currentDetails}
				onSubmit={handleSubmit}
				submitLabel="Save changes"
				isSubmitting={updatePet.isPending}
			/>
		</section>
	)
}

export default EditPet
