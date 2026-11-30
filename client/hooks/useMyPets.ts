import { useQuery } from '@tanstack/react-query'
import { getMyPets } from '../apis/pets'

export function useMyPets(ownerId: number | undefined) {
  return useQuery({
    queryKey: ['pets', 'mine', ownerId],
    queryFn: () => {
      if (ownerId === undefined) throw new Error('Owner ID is required to load pets.')
      return getMyPets(ownerId)
    },
    enabled: ownerId !== undefined,
  })
}
