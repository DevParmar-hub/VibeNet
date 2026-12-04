import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Grid_Logo from '../assets/Grid_Logo'
import Eye from '../assets/Eye'
import DummyUser from '../assets/DummyUser.png'
import usePagedPosts from '../hooks/usePagedPosts'
import { api, errorText } from '../lib/api'

const Profile = () => {
  const { username } = useParams()
  const navigate = useNavigate()
  const [profile, setProfile] = useState(null)
  const [notFound, setNotFound] = useState(false)
  const [error, setError] = useState("")
  const [hovered, setHovered] = useState(null)
  const { posts, hasMore, loading, error: postsError, sentinelRef, loadMore } =
    usePagedPosts(`/api/users/${username}/posts`)

  useEffect(() => {
    setProfile(null)
    setNotFound(false)
    setError("")
    api.get(`/api/users/${username}`)
      .then((d) => setProfile(d.user))
      .catch((e) => (e.status === 404 ? setNotFound(true) : setError(errorText(e))))
  }, [username])

  const toggleFollow = async () => {
    try {
      const res = profile.isFollowing
        ? await api.delete(`/api/users/${profile.username}/follow`)
        : await api.post(`/api/users/${profile.username}/follow`)
      setProfile({ ...profile, isFollowing: res.following, followersCount: res.followersCount })
    } catch (err) {
      setError(errorText(err))
    }
  }

  if (notFound) return <div className='pop m-20 text-2xl'>User not found.</div>
  if (error && !profile) return <div className='pop m-20 text-red-600'>{error}</div>
  if (!profile) return <div className='pop m-20 text-2xl'>Loading...</div>

  return (
    <div className='flex'>
      <div className='pl-30 w-[100%] h-[100%] pb-10'>
        <div className='pop text-5xl font-bold mb-5 mt-5'>Profile</div>
        <div className='flex mt-10'>
          <img src={profile.userImg || DummyUser} alt="" className='rounded-full h-40 w-40 object-cover' />
          <div>
            <div className='text-4xl ml-5 font-semibold pop mt-2'>{profile.username}</div>
            <div className='ml-5 text-xl mt-2 pop'>{profile.name}</div>
            <div className='ml-5 text-xl pop mt-2'>{profile.bio}</div>
            <div className='flex gap-10 ml-5 mt-10 pop'>
              <div className='flex'><div className='text-xl font-semibold'>{profile.postsCount}</div><span className='text-xl ml-2'>Vibes</span></div>
              <div className='flex'><div className='text-xl font-semibold'>{profile.followersCount}</div><span className='text-xl ml-2'>Followers</span></div>
              <div className='flex'><div className='text-xl font-semibold'>{profile.followingCount}</div><span className='text-xl ml-2'>Following</span></div>
            </div>
            <div className='flex'>
              {profile.isMe ? (
                <button className='text-white bg-indigo-700 rounded-2xl font-semibold pop w-60 h-12 ml-4 transform hover:scale-105 duration-300 hover:bg-indigo-600 mt-2' onClick={() => navigate("/web/edit")}>Edit profile</button>
              ) : (
                <button className={`rounded-2xl font-semibold pop w-60 h-12 ml-4 transform hover:scale-105 duration-300 mt-2 ${profile.isFollowing ? "bg-indigo-100 text-indigo-700 hover:bg-white" : "bg-indigo-700 text-white hover:bg-indigo-600"}`} onClick={toggleFollow}>
                  {profile.isFollowing ? "Following" : "Follow"}
                </button>
              )}
            </div>
            {error && <div className='ml-4 mt-2 text-red-600'>{error}</div>}
          </div>
        </div>

        <div className='flex flex-col items-center mt-10'>
          <Grid_Logo />
          <div className='grid grid-cols-3 gap-[5px] justify-center mt-4'>
            {posts.map((post) => (
              <div key={post.id}
                className="relative w-[300px] h-[300px] overflow-hidden transform hover:scale-102 duration-300 hover:shadow-2xl hover:shadow-indigo-700"
                onMouseEnter={() => setHovered(post.id)} onMouseLeave={() => setHovered(null)}>
                {post.image
                  ? <img src={post.image} alt="" className='w-[300px] h-[300px] object-cover' />
                  : <div className='w-[300px] h-[300px] bg-indigo-100 p-4 pop overflow-hidden'>{post.text}</div>}
                {hovered === post.id && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/25">
                    <button className="p-3 bg-indigo-600 rounded-full shadow-lg hover:scale-110 transform duration-200" onClick={() => navigate(`/web/post/${post.id}`)}>
                      <Eye />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
          {!loading && !postsError && posts.length === 0 && <div className='pop text-gray-500 mt-6'>No vibes yet.</div>}
          {postsError && <div className='pop text-red-600 mt-6'>{postsError} <button className='underline' onClick={loadMore}>Retry</button></div>}
          {loading && <div className='pop text-gray-500 mt-6'>Loading...</div>}
          {hasMore && <div ref={sentinelRef} className='h-10' />}
        </div>
      </div>
    </div>
  )
}

export default Profile