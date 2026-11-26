import { useState, FormEvent, ChangeEvent } from 'react'
import { PetData } from '../../models/pets'

interface Props {
	initialValues?: PetData
	onSubmit: (pet: PetData) => void
	submitLabel: string
	isSubmitting?: boolean
}

const emptyForm = {
	name: '',
	species: '',
	breed: '',
	age: '',
	size: '',
	bio: '',
	likes: '',
	dislikes: '',
	photo_url: '',
}

function PetForm({ initialValues, onSubmit, submitLabel, isSubmitting = false }: Props) {
	const [form, setForm] = useState(
		initialValues ? { ...initialValues, age: initialValues.age?.toString() ?? '' } : emptyForm,
	)
	const [errors, setErrors] = useState({ name: '', photo_url: '' })

	function handleChange(
		e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
	) {
		setForm({ ...form, [e.target.name]: e.target.value })
	}

	function handleSubmit(e: FormEvent) {
		e.preventDefault()

		const newErrors = {
			name: form.name.trim() ? '' : 'Name is required',
			photo_url: form.photo_url.trim() ? '' : 'Photo is required',
		}
		setErrors(newErrors)

		if (newErrors.name || newErrors.photo_url) return

		onSubmit({ ...form, age: form.age ? Number(form.age) : null })
	}

	return (
		<form className="pet-form" onSubmit={handleSubmit} noValidate>
			<div className="form-field">
				<label htmlFor="name">Name *</label>
				<input
					id="name"
					name="name"
					value={form.name}
					onChange={handleChange}
					aria-invalid={!!errors.name}
					aria-describedby="name-error"
				/>
				{errors.name && <p id="name-error" className="form-error">{errors.name}</p>}
			</div>

			<div className="form-field">
				<label htmlFor="photo_url">Photo URL *</label>
				<input
					id="photo_url"
					name="photo_url"
					type="url"
					value={form.photo_url}
					onChange={handleChange}
					aria-invalid={!!errors.photo_url}
					aria-describedby="photo-error"
				/>
				{errors.photo_url && <p id="photo-error" className="form-error">{errors.photo_url}</p>}
			</div>

			<div className="form-field">
				<label htmlFor="species">Species</label>
				<input id="species" name="species" value={form.species} onChange={handleChange} />
			</div>

			<div className="form-field">
				<label htmlFor="breed">Breed</label>
				<input id="breed" name="breed" value={form.breed} onChange={handleChange} />
			</div>

			<div className="form-field">
				<label htmlFor="age">Age</label>
				<input id="age" name="age" type="number" min="0" value={form.age} onChange={handleChange} />
			</div>

			<div className="form-field">
				<label htmlFor="size">Size</label>
				<select id="size" name="size" value={form.size} onChange={handleChange}>
					<option value="">Choose a size</option>
					<option value="small">Small</option>
					<option value="medium">Medium</option>
					<option value="large">Large</option>
				</select>
			</div>

			<div className="form-field">
				<label htmlFor="bio">Bio</label>
				<textarea id="bio" name="bio" rows={3} value={form.bio} onChange={handleChange} />
			</div>

			<div className="form-field">
				<label htmlFor="likes">Likes</label>
				<input id="likes" name="likes" value={form.likes} onChange={handleChange} />
			</div>

			<div className="form-field">
				<label htmlFor="dislikes">Dislikes</label>
				<input id="dislikes" name="dislikes" value={form.dislikes} onChange={handleChange} />
			</div>

			<button type="submit" disabled={isSubmitting}>
				{isSubmitting ? 'Saving…' : submitLabel}
			</button>
		</form>
	)
}

export default PetForm
