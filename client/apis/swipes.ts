import request from 'superagent'
import { SwipeData, SwipeResult } from '../../models/swipes'

const rootURL = new URL(`/api/v1`, document.baseURI)

export async function addSwipe(swipe: SwipeData) {
	const response = await request.post(`${rootURL}/swipes`).send(swipe)
	return response.body as SwipeResult
}
