import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './Pages/LandingPage'
import Login from './Pages/Login'
import Signup from './Pages/Signup'
import Home from './Pages/Home'
import Profile from './Pages/Profile'
import Create from './Pages/Create'
import PostPage from './Pages/PostPage'
import Discover from './Pages/Discover'
import Edit from './Pages/Edit'
import Layout from './Components/Layout'
import ProtectedRoute from './Components/ProtectedRoute'
import { useAuth } from './context/AuthContext'

function ToMyProfile() {
  const { user } = useAuth()
  return <Navigate to={`/web/profile/${user.username}`} replace />
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route element={<ProtectedRoute />}>
        <Route path="/web" element={<Layout />}>
          <Route path="home" element={<Home />} />
          <Route path="create" element={<Create />} />
          <Route path="profile" element={<ToMyProfile />} />
          <Route path="profile/:username" element={<Profile />} />
          <Route path="edit" element={<Edit />} />
          <Route path="discover" element={<Discover />} />
          <Route path="post/:id" element={<PostPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App