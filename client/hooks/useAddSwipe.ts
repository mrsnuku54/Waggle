import { useMutation } from '@tanstack/react-query'
import { addSwipe } from '../apis/swipes'

export function useAddSwipe() {
	return useMutation({
		mutationFn: addSwipe,
	})
}
