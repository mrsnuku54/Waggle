import { useNavigate } from 'react-router'
import PetForm from '../components/PetForm'
import { useAddPet } from '../hooks/useAddPet'
import { PetData } from '../../models/pets'

function NewPet() {
	const addPet = useAddPet()
	const navigate = useNavigate()

	function handleSubmit(pet: PetData) {
		addPet.mutate(pet, {
			onSuccess: () => navigate('/'),
		})
	}

	return (
		<section className="new-pet">
			<h1>Add your pet</h1>

			{addPet.isError && <p role="alert">Could not save your pet. Try again.</p>}

			<PetForm onSubmit={handleSubmit} submitLabel="Save pet" isSubmitting={addPet.isPending} />
		</section>
	)
}

export default NewPet
