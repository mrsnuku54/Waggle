import { ChangeEvent, useState } from 'react'

export interface PhotoDraft {
	file?: File
	previewUrl: string
}

interface Props {
	photo: PhotoDraft | null
	onChange: (photo: PhotoDraft | null) => void
	altText: string
}

function PhotoUpload({ photo, onChange, altText }: Props) {
	const [error, setError] = useState('')

	function handleFileChange(e: ChangeEvent<HTMLInputElement>) {
		const file = e.target.files?.[0]
		e.target.value = ''

		if (!file) return

		if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
			setError('Choose a JPEG, PNG, or WebP image.')
			return
		}

		if (photo?.file) URL.revokeObjectURL(photo.previewUrl)
		setError('')
		onChange({ file, previewUrl: URL.createObjectURL(file) })
	}

	function handleRemove() {
		if (photo?.file) URL.revokeObjectURL(photo.previewUrl)
		setError('')
		onChange(null)
	}

	return (
		<fieldset className="photo-upload">
			<legend>Pet photo *</legend>

			<label htmlFor="photo">Add photo</label>
			<input
				id="photo"
				type="file"
				accept="image/jpeg,image/png,image/webp"
				onChange={handleFileChange}
				aria-describedby="photo-error"
			/>
			{error && (
				<p id="photo-error" role="alert" className="form-error">
					{error}
				</p>
			)}

			{photo && (
				<div className="photo-preview">
					<img src={photo.previewUrl} alt={altText} width={120} height={120} />
					<button type="button" onClick={handleRemove}>
						Remove photo
					</button>
				</div>
			)}
		</fieldset>
	)
}

export default PhotoUpload
