import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addPet } from '../apis/pets'
import { PetData } from '../../models/pets'

interface AddPetVariables {
	pet: PetData
	photo: File | null
}

export function useAddPet() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: ({ pet, photo }: AddPetVariables) => addPet(pet, photo),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['pets'] })
		},
	})
}
