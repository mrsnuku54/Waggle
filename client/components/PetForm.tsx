import { useState, FormEvent, ChangeEvent } from 'react'
import { PetData } from '../../models/pets'
import PhotoUpload, { PhotoDraft } from './PhotoUpload'

interface Props {
	initialValues?: PetData
	onSubmit: (pet: PetData, photoFile: File | null) => void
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
	const [photo, setPhoto] = useState<PhotoDraft | null>(
		initialValues?.photo_url ? { previewUrl: initialValues.photo_url } : null,
	)
	const [errors, setErrors] = useState({ name: '', photo: '' })

	function handleChange(
		e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>,
	) {
		setForm({ ...form, [e.target.name]: e.target.value })
	}

	function handleSubmit(e: FormEvent) {
		e.preventDefault()

		const newErrors = {
			name: form.name.trim() ? '' : 'Name is required',
			photo: photo ? '' : 'Photo is required',
		}
		setErrors(newErrors)

		if (newErrors.name || newErrors.photo) return

		onSubmit(
			{
				...form,
				age: form.age ? Number(form.age) : null,
				photo_url: photo?.file ? initialValues?.photo_url ?? '' : photo.previewUrl,
			},
			photo?.file ?? null,
		)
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

			<PhotoUpload
				photo={photo}
				onChange={(updatedPhoto) => {
					setPhoto(updatedPhoto)
					if (updatedPhoto) setErrors({ ...errors, photo: '' })
				}}
				altText={form.name.trim() || 'Pet photo'}
			/>
			{errors.photo && <p role="alert" className="form-error">{errors.photo}</p>}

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
