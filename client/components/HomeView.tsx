import { Link } from 'react-router'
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

	return (
		<section className="mx-auto flex max-w-3xl flex-col gap-6 p-6">
			<h1 className="text-3xl font-bold">Welcome, {owner.name}</h1>

			{pets.length > 0 ? (
				<>
					<h2 className="text-2xl font-bold">Your pets</h2>
					<ul className="flex flex-col gap-6">
						{pets.map((pet) => (
							<li key={pet.id} className="flex flex-col gap-3">
								<PetCard pet={pet} />
								<Link to={`/pets/${pet.id}/edit`} className={linkClass + ' self-start'}>
									Edit {pet.name}
								</Link>
							</li>
						))}
					</ul>

					<nav aria-label="Main" className="flex flex-wrap gap-4">
						<Link to="/browse" className={buttonClass}>Browse</Link>
						<Link to="/matches" className={linkClass}>Matches</Link>
						<Link to="/pets/new" className={linkClass}>Add another pet</Link>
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
