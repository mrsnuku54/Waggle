import { useQuery } from '@tanstack/react-query'
import { getPet } from '../apis/pets'

export function usePet(id: number | undefined, ownerId: number | undefined) {
  return useQuery({
    queryKey: ['pets', 'detail', id, ownerId],
    queryFn: () => {
      if (id === undefined || ownerId === undefined) {
        throw new Error('Pet and owner IDs are required to load a pet.')
      }
      return getPet(id, ownerId)
    },
    enabled: id !== undefined && ownerId !== undefined,
  })
}
