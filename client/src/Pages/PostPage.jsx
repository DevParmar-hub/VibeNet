import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Like from '../Components/Like'
import Share from '../Components/Share'
import Bookmark from '../assets/Bookmark'
import Send from '../assets/Send'
import Back from '../assets/Back'
import DummyUser from '../assets/DummyUser.png'
import { api, errorText } from '../lib/api'
import { timeAgo } from '../lib/time'

const PostPage = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const [post, setPost] = useState(null)
    const [commentText, setCommentText] = useState("")
    const [error, setError] = useState("")
    const [notFound, setNotFound] = useState(false)

    useEffect(() => {
        setPost(null)
        setNotFound(false)
        api.get(`/api/posts/${id}`)
            .then((d) => setPost(d.post))
            .catch((e) => (e.status === 404 ? setNotFound(true) : setError(errorText(e))))
    }, [id])

    const toggleLike = async () => {
        const prev = { likedByMe: post.likedByMe, likesCount: post.likesCount }
        setPost({ ...post, likedByMe: !prev.likedByMe, likesCount: prev.likesCount + (prev.likedByMe ? -1 : 1) })
        try {
            const res = await api.post(`/api/posts/${id}/like`)
            setPost((p) => ({ ...p, likedByMe: res.liked, likesCount: res.likesCount }))
        } catch (err) {
            setPost((p) => ({ ...p, ...prev }))
            setError(errorText(err))
        }
    }

    const sendComment = async () => {
        const text = commentText.trim()
        if (!text) return
        try {
            const { comment } = await api.post(`/api/posts/${id}/comments`, { text })
            setPost((p) => ({ ...p, comments: [...p.comments, comment], commentsCount: p.commentsCount + 1 }))
            setCommentText("")
        } catch (err) {
            setError(errorText(err))
        }
    }

    if (notFound) return <div className="pop m-20 text-2xl">Post not found.</div>
    if (!post) return <div className="pop m-20 text-2xl">{error || "Loading..."}</div>

    const author = post.author
    const name = author?.username ?? "deleted user"

    return (
        <div className='flex'>
            <button className='absolute top-4 left-27 transform hover:scale-110 duration-300 hover:shadow-xl hover:bg-indigo-100 rounded-full' onClick={() => navigate(-1)}><Back /></button>
            <div className='flex justify-center items-center w-screen h-screen ml-20'>
                <div className='w-[64vw] h-[70vh] bg-amber-300 rounded-2xl flex'>
                    <div>
                        <div className='bg-indigo-700 rounded-tl-2xl w-[40vw] h-[9vh]'>
                            <div className='flex pt-2 pl-4 pb-2 items-center'>
                                <img src={author?.userImg || DummyUser} alt="" className='h-12 w-12 rounded-full object-cover' />
                                <div className='pop text-xl font-semibold text-white ml-2'>{name}
                                    <span className="text-gray-400 text-sm ml-2">· {timeAgo(post.createdAt)}</span>
                                </div>
                            </div>
                        </div>
                        {post.image
                            ? <img src={post.image} alt="" className='h-[61vh] w-[40vw] object-cover rounded-bl-2xl' />
                            : <div className='h-[61vh] w-[40vw] bg-indigo-50 pop text-2xl p-8 rounded-bl-2xl overflow-auto'>{post.text}</div>}
                        <div className='bg-indigo-100 w-[10vw] m-auto flex gap-2 justify-center items-center pt-2 pb-3 rounded-b-2xl'>
                            <span className='font-semibold'>{post.likesCount}</span>
                            <button onClick={toggleLike}><Like isLiked={post.likedByMe} /></button>
                            <Share />
                            <Bookmark />
                        </div>
                    </div>
                    <div className='w-[24vw] bg-indigo-100 rounded-tr-2xl rounded-br-2xl relative overflow-y-auto pb-24'>
                        {post.image && post.text && (
                            <div className='ml-4 mt-4 pr-2 pop'><span className='font-semibold'>{name}</span> {post.text}</div>
                        )}
                        {post.comments.map((c) => (
                            <div key={c.id} className='mt-4'>
                                <div className='flex items-center'>
                                    <img src={c.author?.userImg || DummyUser} alt="" className='rounded-full w-7 h-7 ml-2 object-cover' />
                                    <div className='pop font-semibold text-black ml-2'>{c.author?.username ?? "deleted user"}
                                        <span className="text-gray-400 text-xs ml-1">· {timeAgo(c.createdAt)}</span>
                                    </div>
                                </div>
                                <div className='ml-6 pr-2'>{c.text}</div>
                            </div>
                        ))}
                        {error && <div className='text-red-600 ml-4 mt-2'>{error}</div>}
                        <div className='flex absolute bottom-5 left-8'>
                            <textarea value={commentText} maxLength={500} onChange={(e) => setCommentText(e.target.value)}
                                placeholder="Enter your comment" className="bg-gray-300 w-[18vw] rounded-2xl pl-2" />
                            <button onClick={sendComment}><Send /></button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default PostPage