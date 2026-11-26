import LocationForm from '../components/LocationForm'
import { useUpdateLocation } from '../hooks/useUpdateLocation'
import { sampleOwner } from '../data/sampleData'

function Settings() {
	const updateLocation = useUpdateLocation()

	// TODO: swap for useUser() (Travis)
	const owner = sampleOwner

	function handleSubmit(location: string) {
		updateLocation.mutate(location)
	}

	return (
		<section className="settings">
			<h1>Settings</h1>
			<h2>Your location</h2>

			{updateLocation.isSuccess && <p role="status">Location saved</p>}
			{updateLocation.isError && (
				<p role="alert">Could not save your location. Try again.</p>
			)}

			<LocationForm
				initialLocation={owner.location ?? ''}
				onSubmit={handleSubmit}
				isSubmitting={updateLocation.isPending}
			/>
		</section>
	)
}

export default Settings
