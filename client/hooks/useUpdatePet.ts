import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePet } from '../apis/pets'
import { PetData } from '../../models/pets'

export function useUpdatePet() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: ({
			id,
			ownerId,
			pet,
			photo,
		}: {
			id: number
			ownerId: number
			pet: PetData
			photo: File | null
		}) => updatePet(id, ownerId, pet, photo),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['pets'] })
		},
	})
}
