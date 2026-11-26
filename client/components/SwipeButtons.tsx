interface Props {
	petName: string
	onLike: () => void
	onPass: () => void
	disabled?: boolean
}

function SwipeButtons({ petName, onLike, onPass, disabled = false }: Props) {
	return (
		<div className="swipe-buttons">
			<button type="button" onClick={onPass} disabled={disabled} aria-label={`Pass on ${petName}`}>
				Pass
			</button>
			<button type="button" onClick={onLike} disabled={disabled} aria-label={`Like ${petName}`}>
				Like
			</button>
		</div>
	)
}

export default SwipeButtons
