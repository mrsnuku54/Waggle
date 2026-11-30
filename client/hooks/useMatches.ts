import { useQuery } from '@tanstack/react-query'
import { getMyMatches } from '../apis/matches'

export function useMatches(myPetIds: number[] | undefined) {
  return useQuery({
    queryKey: ['matches', myPetIds],
    queryFn: () => {
      if (!myPetIds) throw new Error('Pet IDs are required to load matches.')
      return getMyMatches(myPetIds)
    },
    enabled: myPetIds !== undefined,
  })
}
