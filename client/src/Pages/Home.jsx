import Post from '../Components/Post.jsx'
import DevLogo from '../assets/DevLogo.jpeg'
import usePagedPosts from '../hooks/usePagedPosts'
import { useState } from 'react'
const Home = () => {
   const [scope, setScope] = useState("all")
  const { posts, setPosts, hasMore, loading, error, sentinelRef, loadMore } =
    usePagedPosts(`/api/posts?scope=${scope}`)

  const updatePost = (id, patch) =>
    setPosts((prev) => prev.map((p) => (p.id === id ? { ...p, ...patch } : p)))
  const removePost = (id) => setPosts((prev) => prev.filter((p) => p.id !== id))

  return (
    <div className='flex w-full overflow-x-hidden'>
      <div className='flex gap-[2.5vw] w-full mr-4 relative'>
        <div className='w-[54vw] ml-7'>
          <div className='pop text-5xl font-bold mb-5 p-4'>Home Stream</div>
                    <div className='flex gap-3 mb-6 pl-4'>
            {[["all", "For you"], ["following", "Following"]].map(([key, label]) => (
              <button key={key} onClick={() => setScope(key)}
                className={`pop px-5 py-2 rounded-2xl font-semibold transition-colors ${scope === key ? "bg-indigo-700 text-white" : "bg-indigo-100 text-indigo-700 hover:bg-white"}`}>
                {label}
              </button>
            ))}
          </div>
          {posts.map((p) => (
            <Post key={p.id} post={p} onUpdate={updatePost} onDelete={removePost} />
          ))}
          {!loading && !error && posts.length === 0 && (
            <div className='pop text-xl text-gray-500 p-4'>{scope === "following" ? "Nothing here yet. Follow people in Discover to fill this feed." : "No posts yet. Be the first to post something."}</div>
          )}
          {error && (
            <div className='pop p-4 text-red-600'>
              {error} <button className='underline ml-2' onClick={loadMore}>Retry</button>
            </div>
          )}
          {loading && <div className='pop p-4 text-gray-500'>Loading...</div>}
          {!hasMore && posts.length > 0 && <div className='pop p-4 text-gray-500 text-center'>You're all caught up.</div>}
          <div ref={sentinelRef} className='h-10' />
        </div>
        <div className='bg-indigo-100 w-[30vw] h-[100vh] fixed left-[64.5vw]'>
          <div className='pop text-5xl font-bold mb-5 p-5'>The Flow</div>
          <div className='w-[25vw] bg-indigo-700 m-auto rounded-2xl hover:bg-indigo-600 transform hover:scale-105 duration-300 shadow-2xl'>
            <div className='text-3xl font-semibold pop text-white pl-5 pt-3'>Vibe of the day</div>
            <div className='flex mt-5 pl-[2vw] pr-[2vw] pb-4'>
              <img src={DevLogo} alt="" className='h-12 w-12 rounded-full object-cover' />
              <div className='flex flex-col ml-3'>
                <div className='flex'>
                  <div className='pop text-xl font-semibold text-white'>Dev Parmar</div>
                  <div className='text-base text-gray-300 ml-1'><sub> VibeNet Admin</sub></div>
                </div>
                <div className='pop text-white'>Each of us lives, dependent, and bound by our individual knowledge and our awareness</div>
                <div className='text-right text-white pop'><sub>-Itachi Uchiha</sub></div>
              </div>
            </div>
          </div>
          <div className='flex flex-col w-[25vw] m-auto'>
            <div className='mt-6 bg-white pt-2 pl-4 rounded-2xl transform hover:scale-105 duration-300 shadow-2xl'>
              <div className='text-3xl font-semibold pop text-indigo-700 text-center'>Trending Vibes</div>
              <ul className='pb-2.5'>
                <li className='list-disc text-xl pop ml-4 mb-1 mt-1'>Ai and Automation</li>
                <li className='list-disc text-xl pop ml-4 mb-1'>Global Politics</li>
                <li className='list-disc text-xl pop ml-4'>Climate Change</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home