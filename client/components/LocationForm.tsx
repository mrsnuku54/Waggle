import { useState, FormEvent } from 'react'

interface Props {
	initialLocation: string
	onSubmit: (location: string) => void
	isSubmitting?: boolean
}

const locations = [
	'Northland',
	'Auckland',
	'Waikato',
	'Bay of Plenty',
	'Gisborne',
	"Hawke's Bay",
	'Taranaki',
	'Manawatū-Whanganui',
	'Wellington',
]

function LocationForm({ initialLocation, onSubmit, isSubmitting = false }: Props) {
	const [location, setLocation] = useState(initialLocation)
	const [error, setError] = useState('')
	const availableLocations = !initialLocation || locations.includes(initialLocation)
		? locations
		: [initialLocation, ...locations]

	function handleSubmit(e: FormEvent) {
		e.preventDefault()

		if (!locations.includes(location)) {
			setError('Choose a location from the list')
			return
		}

		setError('')
		onSubmit(location)
	}

	return (
		<form className="location-form" onSubmit={handleSubmit} noValidate>
			<p id="location-help" className="form-hint">
				Choose your region. We use it to show you pets nearby. It is never shown to other owners.
			</p>

			<div className="form-field">
				<label htmlFor="location">Location</label>
				<select
					id="location"
					name="location"
					value={location}
					onChange={(e) => setLocation(e.target.value)}
					aria-invalid={!!error}
					aria-describedby="location-help location-error"
				>
					<option value="">Choose a location</option>
					{availableLocations.map((option) => (
						<option key={option} value={option}>
							{locations.includes(option) ? option : `${option} (current)`}
						</option>
					))}
				</select>
				{error && <p id="location-error" className="form-error">{error}</p>}
			</div>

			<button type="submit" disabled={isSubmitting}>
				{isSubmitting ? 'Saving…' : 'Save location'}
			</button>
		</form>
	)
}

export default LocationForm
