import request from 'superagent'

const rootURL = new URL(`/api/v1`, document.baseURI)

export async function updateMyLocation(location: string) {
	await request.patch(`${rootURL}/owners/me`).send({ location })
}
