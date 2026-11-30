/* eslint-disable react/jsx-key */
import { createRoutesFromElements, Route } from 'react-router'
import Layout from './components/Layout'
import Home from './pages/Home'
import NewPet from './pages/NewPet'
import EditPet from './pages/EditPet'
import SignUp from './pages/SignUp'
import Login from './pages/Login'
import Settings from './pages/Settings'
import Browse from './pages/Browse'
import Matches from './pages/Matches'
import Match from './pages/Match'
import Notifications from './pages/Notifications'

const routes = createRoutesFromElements(
  <Route path="/" element={<Layout />}>
    <Route index element={<Home />} />
    <Route path="signup" element={<SignUp />} />
    <Route path="login" element={<Login />} />
    <Route path="pets/new" element={<NewPet />} />
    <Route path="pets/:id/edit" element={<EditPet />} />
    <Route path="settings" element={<Settings />} />
    <Route path="browse" element={<Browse />} />
    <Route path="matches" element={<Matches />} />
    <Route path="matches/:matchId" element={<Match />} />
    <Route path="notifications" element={<Notifications />} />
  </Route>,
)

export default routes
