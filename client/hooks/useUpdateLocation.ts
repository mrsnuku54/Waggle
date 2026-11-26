import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateMyLocation } from '../apis/owners'

export function useUpdateLocation() {
	const queryClient = useQueryClient()

	return useMutation({
		mutationFn: updateMyLocation,
		onSuccess: () => {
			// TODO: match the query key Travis uses in useUser()
			queryClient.invalidateQueries({ queryKey: ['owner'] })
		},
	})
}
