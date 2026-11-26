import { ChangeEvent, useState } from 'react'

export interface PhotoDraft {
	file: File
	previewUrl: string
	alt: string
}

interface Props {
	photos: PhotoDraft[]
	onChange: (photos: PhotoDraft[]) => void
}

const MAX_PHOTOS = 3

function PhotoUpload({ photos, onChange }: Props) {
	const [error, setError] = useState('')

	function handleFiles(e: ChangeEvent<HTMLInputElement>) {
		const files = Array.from(e.target.files ?? [])
		e.target.value = ''

		if (photos.length + files.length > MAX_PHOTOS) {
			setError('You can add up to 3 photos')
			return
		}

		setError('')
		const newPhotos = files.map((file) => ({
			file,
			previewUrl: URL.createObjectURL(file),
			alt: '',
		}))
		onChange([...photos, ...newPhotos])
	}

	function handleAltChange(index: number, alt: string) {
		onChange(photos.map((photo, i) => (i === index ? { ...photo, alt } : photo)))
	}

	function handleRemove(index: number) {
		URL.revokeObjectURL(photos[index].previewUrl)
		setError('')
		onChange(photos.filter((_, i) => i !== index))
	}

	return (
		<fieldset className="photo-upload">
			<legend>Photos (up to 3)</legend>

			<label htmlFor="photos">Add photos</label>
			<input
				id="photos"
				type="file"
				accept="image/*"
				multiple
				onChange={handleFiles}
				aria-describedby="photos-error"
			/>
			{error && (
				<p id="photos-error" role="alert" className="form-error">
					{error}
				</p>
			)}

			<ul className="photo-list">
				{photos.map((photo, index) => (
					<li key={photo.previewUrl}>
						<img src={photo.previewUrl} alt={photo.alt} width={120} height={120} />
						<label htmlFor={`alt-${index}`}>Describe photo {index + 1}</label>
						<input
							id={`alt-${index}`}
							value={photo.alt}
							onChange={(e) => handleAltChange(index, e.target.value)}
						/>
						<button type="button" onClick={() => handleRemove(index)}>
							Remove photo {index + 1}
						</button>
					</li>
				))}
			</ul>
		</fieldset>
	)
}

export default PhotoUpload
