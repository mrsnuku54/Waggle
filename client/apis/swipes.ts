import { supabase } from '../../supabase'
import { SwipeData } from '../../models/swipes'

export async function addSwipe(swipe: SwipeData): Promise<void> {
	const { error } = await supabase.from('swipes').insert(swipe)

	if (error) throw error
}
