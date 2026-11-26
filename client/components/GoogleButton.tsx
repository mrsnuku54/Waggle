interface Props {
	onClick: () => void
	isLoading?: boolean
}

function GoogleButton({ onClick, isLoading = false }: Props) {
	return (
		<button type="button" className="google-button" onClick={onClick} disabled={isLoading}>
			{isLoading ? 'Connecting to Google…' : 'Continue with Google'}
		</button>
	)
}

export default GoogleButton
