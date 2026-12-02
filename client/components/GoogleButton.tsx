interface Props {
	onClick: () => void
	isLoading?: boolean
}

function GoogleButton({ onClick, isLoading = false }: Props) {
	return (
		<button
			type="button"
			onClick={onClick}
			disabled={isLoading}
			className="w-full rounded-full border-2 border-purple-300 py-2 font-semibold text-purple-950 hover:bg-purple-50 disabled:opacity-60"
		>
			{isLoading ? 'Connecting to Google…' : 'Continue with Google'}
		</button>
	)
}

export default GoogleButton
