import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addPet } from '../apis/pets'

export function useAddPet() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: addPet,
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ['pets'] })
		},
	})
}
