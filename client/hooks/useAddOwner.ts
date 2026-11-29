import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addOwner } from '../apis/owners'

export function useAddOwner() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: addOwner,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['owners'] })
    },
  })
}
