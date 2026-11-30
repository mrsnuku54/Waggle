import { Link, useNavigate, useParams } from 'react-router'
import PetForm from '../components/PetForm'
import { useUpdatePet } from '../hooks/useUpdatePet'
import { useOwner } from '../hooks/useOwner'
import { usePet } from '../hooks/usePet'
import { PetData } from '../../models/pets'

function EditPet() {
	const { id } = useParams()
	const navigate = useNavigate()
	const updatePet = useUpdatePet()
	const owner = useOwner()
	const parsedPetId = Number(id)
	const petId = Number.isInteger(parsedPetId) && parsedPetId > 0 ? parsedPetId : undefined
	const petQuery = usePet(petId, owner.data?.id)

	if (owner.isPending) {
		return <p role="status">Loading your profile...</p>
	}

	if (owner.isError) {
		return <p role="alert">Could not load your profile: {owner.error.message}</p>
	}

	if (!owner.data) {
		return (
			<section className="edit-pet">
				<h1>Log in required</h1>
				<Link to="/login">Log in to edit your pet.</Link>
			</section>
		)
	}

	if (!petId) {
		return (
			<section className="edit-pet">
				<h1>Pet not found</h1>
				<p>We could not find that pet.</p>
			</section>
		)
	}

	if (petQuery.isPending) {
		return <p role="status">Loading your pet...</p>
	}

	if (petQuery.isError) {
		return <p role="alert">Could not load your pet: {petQuery.error.message}</p>
	}

	const pet = petQuery.data

	if (!pet) {
		return (
			<section className="edit-pet">
				<h1>Pet not found</h1>
				<p>We could not find that pet.</p>
			</section>
		)
	}

	const currentDetails: PetData = {
		name: pet.name,
		species: pet.species ?? '',
		breed: pet.breed ?? '',
		age: pet.age,
		size: pet.size ?? '',
		bio: pet.bio ?? '',
		likes: pet.likes ?? '',
		dislikes: pet.dislikes ?? '',
		photo_url: pet.photo_url,
	}

	function handleSubmit(updated: PetData, photo: File | null) {
		updatePet.mutate(
			{ id: pet.id, ownerId: owner.data.id, pet: updated, photo },
			{ onSuccess: () => navigate('/') },
		)
	}

	return (
		<section className="edit-pet">
			<h1>Edit {pet.name}</h1>

			{updatePet.isError && (
				<p role="alert">Could not save your changes: {updatePet.error.message}</p>
			)}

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
