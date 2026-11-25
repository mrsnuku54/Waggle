import { Link } from 'react-router-dom'
import { Owner } from '../../models/owners'
import { Pet } from '../../models/pets'
import PetCard from './PetCard'

interface Props {
	owner: Owner | null
	pets: Pet[]
}

const buttonClass = 'rounded-md bg-gray-900 px-4 py-2 font-semibold text-white hover:bg-gray-700'
const linkClass = 'rounded-md border border-gray-900 px-4 py-2 font-semibold hover:bg-gray-100'

function HomeView({ owner, pets }: Props) {
	if (!owner) {
		return (
			<section className="mx-auto flex max-w-3xl flex-col items-center gap-6 p-6 text-center">
				<img
					src="/images/waggle-hero.webp"
					alt="Two dogs playing together in a park"
					className="w-full rounded-xl object-cover"
				/>
				<h1 className="text-5xl font-bold">Waggle</h1>
				<p className="text-xl">All the swipes, none of the regret!</p>
				<div className="flex gap-4">
					<Link to="/signup" className={buttonClass}>Sign up</Link>
					<Link to="/login" className={linkClass}>Log in</Link>
				</div>
			</section>
		)
	}

	const pet = pets[0]

	return (
		<section className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
			<h1 className="text-3xl font-bold">Welcome, {owner.name}</h1>

			{pet ? (
				<>
					<PetCard pet={pet} />
					<nav aria-label="Main" className="flex flex-wrap gap-4">
						<Link to="/browse" className={buttonClass}>Browse</Link>
						<Link to="/matches" className={linkClass}>Matches</Link>
						<Link to={`/pets/${pet.id}/edit`} className={linkClass}>Edit pet</Link>
					</nav>
				</>
			) : (
				<Link to="/pets/new" className={buttonClass + ' self-start'}>
					Create your pet profile
				</Link>
			)}
		</section>
	)
}

export default HomeView
