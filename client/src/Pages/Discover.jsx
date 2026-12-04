import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import DummyUser from '../assets/DummyUser.png'
import { api, errorText } from '../lib/api'

const Discover = () => {
    const [users, setUsers] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState("")

    useEffect(() => {
        api.get("/api/users")
            .then((d) => setUsers(d.users))
            .catch((e) => setError(errorText(e)))
            .finally(() => setLoading(false))
    }, [])

    const toggleFollow = async (u) => {
        try {
            const res = u.isFollowing
                ? await api.delete(`/api/users/${u.username}/follow`)
                : await api.post(`/api/users/${u.username}/follow`)
            setUsers((prev) =>
                prev.map((x) => (x.id === u.id ? { ...x, isFollowing: res.following, followersCount: res.followersCount } : x))
            )
        } catch (err) {
            setError(errorText(err))
        }
    }

    return (
        <div className='flex'>
            <div>
                <div className='ml-10 pop text-5xl font-bold mt-5'>Discover people</div>
                {error && <div className='ml-10 mt-4 text-red-600 pop'>{error}</div>}
                {loading && <div className='ml-10 mt-4 pop text-gray-500'>Loading...</div>}
                {!loading && !error && users.length === 0 && <div className='ml-10 mt-4 pop text-gray-500'>No one else is here yet.</div>}
                <div className='grid grid-cols-3 ml-40 pb-15'>
                    {users.map((user) => (
                        <div key={user.id} className='transform hover:scale-105 duration-300'>
                            <div className='bg-gradient-to-b from-[#5e52e8] to-white w-80 h-30 rounded-t-2xl ml-10 mt-10 flex justify-center items-center'>
                                <img src={user.userImg || DummyUser} alt="" className='w-20 h-20 rounded-full object-cover' />
                            </div>
                            <div className='w-80 h-40 ml-10 rounded-b-2xl'>
                                <div className='text-2xl font-semibold pop mt-2 text-center'>{user.name}</div>
                                <div className='text-xl pop font-normal text-gray-400 text-center'>@{user.username}</div>
                                <div className='flex justify-center mt-10'>
                                    <button onClick={() => toggleFollow(user)}
                                        className={`rounded-2xl font-semibold pop w-30 h-12 ml-4 transform hover:scale-105 duration-300 mt-2 ${user.isFollowing ? "bg-indigo-100 text-indigo-700 hover:bg-white" : "bg-indigo-700 text-white hover:bg-indigo-600"}`}>
                                        {user.isFollowing ? "Following" : "Follow"}
                                    </button>
                                    <Link to={`/web/profile/${user.username}`}
                                        className='bg-indigo-100 text-indigo-700 rounded-2xl font-semibold pop w-30 h-12 ml-4 transform hover:scale-105 duration-300 hover:bg-white mt-2 flex items-center justify-center'>
                                        Profile
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default Discover