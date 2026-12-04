import { useState } from 'react'
import Like from './Like'
import Comment from './Comment'
import Share from './Share'
import Enlarge from '../assets/Enlarge'
import Bookmark from '../assets/Bookmark'
import DummyUser from '../assets/DummyUser.png'
import { api, errorText } from '../lib/api'
import { timeAgo } from '../lib/time'
import { useAuth } from '../context/AuthContext'

const Post = ({ post, onUpdate, onDelete }) => {
  const { user } = useAuth()
  const [open, setOpen] = useState(false)
  const [comments, setComments] = useState([])
  const [commentText, setCommentText] = useState("")
  const [error, setError] = useState("")

  const author = post.author
  const name = author?.username ?? "deleted user"
  const avatar = author?.userImg || DummyUser
  const isMine = author?.id === user.id

  const toggleLike = async () => {
    const prev = { likedByMe: post.likedByMe, likesCount: post.likesCount }
    onUpdate(post.id, {
      likedByMe: !prev.likedByMe,
      likesCount: prev.likesCount + (prev.likedByMe ? -1 : 1),
    })
    try {
      const res = await api.post(`/api/posts/${post.id}/like`)
      onUpdate(post.id, { likedByMe: res.liked, likesCount: res.likesCount })
    } catch (err) {
      onUpdate(post.id, prev) // roll back the optimistic change
      setError(errorText(err))
    }
  }

  const openModal = async () => {
    setOpen(true)
    setError("")
    try {
      const data = await api.get(`/api/posts/${post.id}`)
      setComments(data.post.comments)
    } catch (err) {
      setError(errorText(err))
    }
  }

  const sendComment = async (e) => {
    e.preventDefault()
    const text = commentText.trim()
    if (!text) return
    try {
      const { comment } = await api.post(`/api/posts/${post.id}/comments`, { text })
      setComments((prev) => [...prev, comment])
      setCommentText("")
      onUpdate(post.id, { commentsCount: post.commentsCount + 1 })
    } catch (err) {
      setError(errorText(err))
    }
  }

  const remove = async () => {
    if (!window.confirm("Delete this post?")) return
    try {
      await api.delete(`/api/posts/${post.id}`)
      onDelete(post.id)
    } catch (err) {
      setError(errorText(err))
    }
  }

  return (
    <>
      <div className='flex justify-center'>
        <div className='w-[48vw] relative bg-white mb-8 rounded-3xl pb-5 hover:bg-indigo-100 shadow-2xl transform hover:scale-105 duration-300'>
          <div className='flex mt-5 pl-[2vw] pr-[2vw]'>
            <img src={avatar} alt="" className='h-12 w-12 rounded-full object-cover' />
            <div className='flex flex-col ml-3'>
              <div className='pop text-xl font-semibold'>
                {name}
                <span className="text-gray-500 text-sm ml-2">· {timeAgo(post.createdAt)}</span>
              </div>
              <div className='pop'>{post.text}</div>
              <button className='absolute right-5 cursor-pointer transform hover:scale-105 duration-300' onClick={openModal}>
                <Enlarge />
              </button>
              {isMine && (
                <button className='absolute right-16 text-sm text-red-600 hover:underline cursor-pointer' onClick={remove}>
                  Delete
                </button>
              )}
            </div>
          </div>
          {post.image && (
            <div className='flex flex-col items-center mt-5 mb-5'>
              <img src={post.image} alt="" className='w-[44vw] rounded-4xl' />
            </div>
          )}
          <div className='flex justify-between w-[40vw] m-auto mt-4'>
            <div className='flex'>
              <button className='cursor-pointer' type="button" onClick={toggleLike}>
                <Like isLiked={post.likedByMe} />
              </button>
              <div className='ml-1 text-base mt-[1px] font-semibold'>{post.likesCount}</div>
            </div>
            <div className='flex'>
              <button className='cursor-pointer transform hover:scale-110 transition-transform duration-300' onClick={openModal}>
                <Comment />
              </button>
              <div className='ml-1 text-base mb-[5px] font-semibold'>{post.commentsCount}</div>
            </div>
            <button><Share /></button>
            <button><Bookmark /></button>
          </div>
          {error && !open && <div className='text-red-600 text-sm text-center mt-2'>{error}</div>}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={() => setOpen(false)}>
          <div className="flex bg-white rounded-2xl shadow-2xl w-[85vw] max-w-[1100px] overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="flex flex-col flex-1 bg-white">
              <div className="flex items-center justify-between px-4 py-3">
                <div className="flex items-center font-semibold">
                  <img src={avatar} className="h-10 w-10 rounded-full object-cover mr-2" alt="" />
                  {name}
                </div>
                <button onClick={() => setOpen(false)} className="text-xl font-bold">✕</button>
              </div>
              <div className="flex items-center justify-center px-4 pb-2">
                {post.image
                  ? <img src={post.image} className="max-h-[65vh] object-contain" alt="" />
                  : <div className="pop text-2xl p-6">{post.text}</div>}
              </div>
              <div className="flex gap-6 px-4 py-2 bg-indigo-100 items-center">
                <div className="flex items-center gap-1">
                  <span className="font-semibold">{post.likesCount}</span>
                  <button onClick={toggleLike}><Like isLiked={post.likedByMe} /></button>
                </div>
                <button><Share /></button>
                <button><Bookmark /></button>
              </div>
            </div>
            <div className="w-[35%] bg-indigo-100 flex flex-col">
              <div className="flex-1 overflow-y-auto px-4 py-3 text-sm">
                {comments.length === 0 && <div className="text-gray-500">No comments yet.</div>}
                {comments.map((c) => (
                  <div key={c.id} className="mb-3">
                    <span className="font-semibold">{c.author?.username ?? "deleted user"}</span> {c.text}
                  </div>
                ))}
                {error && <div className="text-red-600">{error}</div>}
              </div>
              <form onSubmit={sendComment} className="border-t px-3 h-[41px] flex items-center bg-indigo-100">
                <input
                  type="text"
                  value={commentText}
                  maxLength={500}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment..."
                  className="flex-1 outline-none text-sm"
                />
                <button type="submit" className="text-indigo-600 font-semibold ml-2">Post</button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Post