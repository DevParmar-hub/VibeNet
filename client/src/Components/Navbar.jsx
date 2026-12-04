import Vibe_Logo from '../assets/Vibe_Logo.jsx'
import Home_Logo from '../assets/Home_Logo.jsx'
import Create_Logo from '../assets/Create_Logo.jsx'
import Profile_Logo from '../assets/Profile_Logo.jsx'
import Discover_Logo from '../assets/Discover_Logo.jsx'
import Setting_Logo from '../assets/Setting_Logo.jsx'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const Navbar = ({ NavStatus, setNavStatus }) => {
    const { logout } = useAuth()
    const navigate = useNavigate()

    const handleLogout = async () => {
        await logout()
        navigate('/login', { replace: true })
    }

    const item = (to, label, Icon, margin) => (
        <Link to={to} className={`flex items-center cursor-pointer ${margin}`}>
            <Icon />
            {NavStatus && <span className='text-xl text-white font-semibold ml-1'>{label}</span>}
        </Link>
    )

    return (
        <div className={`bg-indigo-700 h-screen fixed top-0 left-0 transition-all duration-300 ease-in-out ${NavStatus ? 'w-[12rem]' : 'w-[5rem]'}`}>
            <div className='flex flex-col items-start ml-5'>
                <button className='mb-8 cursor-pointer flex items-center' onClick={() => setNavStatus(!NavStatus)}>
                    <Vibe_Logo className='h-15 w-15 pt-2 relative right-3' />
                    {NavStatus && <span className='text-xl text-white font-bold mt-1 relative right-2'>VibeNet</span>}
                </button>
                {item('/web/home', 'Home', Home_Logo, 'mt-25')}
                {item('/web/create', 'New', Create_Logo, 'mt-5')}
                {item('/web/profile', 'Profile', Profile_Logo, 'mt-5')}
                {item('/web/discover', 'Discover', Discover_Logo, 'mt-5')}
                <button onClick={handleLogout} className='flex items-center cursor-pointer mt-50'>
                    <Setting_Logo />
                    {NavStatus && <span className='text-xl text-white font-semibold ml-1'>Logout</span>}
                </button>
            </div>
        </div>
    )
}

export default Navbar