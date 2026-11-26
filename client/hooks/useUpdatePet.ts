import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updatePet } from '../apis/pets'
import { PetData } from '../../models/pets'

export function useUpdatePet() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: ({ id, pet }: { id: number; pet: PetData }) => updatePet(id, pet),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['pets'] })
		},
	})
}
