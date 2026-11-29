import LocationForm from '../components/LocationForm'
import { useUpdateLocation } from '../hooks/useUpdateLocation'
import { useOwner } from '../hooks/useOwner'
import { Link } from 'react-router'

function Settings() {
	const updateLocation = useUpdateLocation()
	const owner = useOwner()

	function handleSubmit(location: string) {
		updateLocation.mutate(location)
	}

	if (owner.isPending) {
		return <p role="status">Loading your profile...</p>
	}

	if (owner.isError) {
		return <p role="alert">Could not load your profile: {owner.error.message}</p>
	}

	if (!owner.data) {
		return (
			<section className="settings">
				<h1>Settings</h1>
				<p>Log in to manage your profile.</p>
				<Link to="/login">Log in</Link>
			</section>
		)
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
				initialLocation={owner.data.location ?? ''}
				onSubmit={handleSubmit}
				isSubmitting={updateLocation.isPending}
			/>
		</section>
	)
}

export default Settings
