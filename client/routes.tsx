/* eslint-disable react/jsx-key */
import { createRoutesFromElements, Route } from 'react-router'
import Home from './pages/Home'

const routes = createRoutesFromElements(<Route index element={<Home />} />)

export default routes


//what the code will change too when others add from project
//<Route path="/" element={<Layout />}>
  //<Route index element={<Home />} />
  //<Route path="signup" element={<SignUp />} />
//  ...
//</Route>