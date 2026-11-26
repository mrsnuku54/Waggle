import { useState, FormEvent } from 'react'

interface Props {
	initialLocation: string
	onSubmit: (location: string) => void
	isSubmitting?: boolean
}

function LocationForm({ initialLocation, onSubmit, isSubmitting = false }: Props) {
	const [location, setLocation] = useState(initialLocation)
	const [error, setError] = useState('')

	function handleSubmit(e: FormEvent) {
		e.preventDefault()

		if (!location.trim()) {
			setError('Enter your town or suburb')
			return
		}

		setError('')
		onSubmit(location.trim())
	}

	return (
		<form className="location-form" onSubmit={handleSubmit} noValidate>
			<p id="location-help" className="form-hint">
				We use your town to show you pets nearby. It is never shown to other owners.
			</p>

			<div className="form-field">
				<label htmlFor="location">Town or suburb</label>
				<input
					id="location"
					name="location"
					autoComplete="address-level2"
					value={location}
					onChange={(e) => setLocation(e.target.value)}
					aria-invalid={!!error}
					aria-describedby="location-help location-error"
				/>
				{error && <p id="location-error" className="form-error">{error}</p>}
			</div>

			<button type="submit" disabled={isSubmitting}>
				{isSubmitting ? 'Saving…' : 'Save location'}
			</button>
		</form>
	)
}

export default LocationForm
