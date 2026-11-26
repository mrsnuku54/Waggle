/* eslint-disable react/jsx-key */
import { createRoutesFromElements, Route } from 'react-router'
import Home from './pages/Home'
import NewPet from './pages/NewPet'
import EditPet from './pages/EditPet'

const routes = createRoutesFromElements(
	<>
		<Route index element={<Home />} />
		<Route path="/pets/new" element={<NewPet />} />
		<Route path="/pets/:id/edit" element={<EditPet />} />
	</>,
)

export default routes
