import { useQuery } from '@tanstack/react-query'
import { getBrowsePets } from '../apis/pets'

export function useBrowsePets(ownerId: number | undefined, swiperPetId: number | undefined) {
  return useQuery({
    queryKey: ['pets', 'browse', ownerId, swiperPetId],
    queryFn: () => {
      if (ownerId === undefined || swiperPetId === undefined) {
        throw new Error('Owner and pet IDs are required to browse pets.')
      }
      return getBrowsePets(ownerId, swiperPetId)
    },
    enabled: ownerId !== undefined && swiperPetId !== undefined,
  })
}
