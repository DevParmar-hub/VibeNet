import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import editb from '../assets/editb.png'
import DummyUser from '../assets/DummyUser.png'
import { useAuth } from '../context/AuthContext'
import { api, errorText } from '../lib/api'

const TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_BYTES = 3 * 1024 * 1024

const Edit = () => {
    const navigate = useNavigate()
    const { user, setUser } = useAuth()
    const [form, setForm] = useState({ username: user.username, name: user.name, bio: user.bio || "" })
    const [imageFile, setImageFile] = useState(null)
    const [preview, setPreview] = useState(user.userImg || "")
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

    const handleFile = (e) => {
        const file = e.target.files[0]
        if (!file) return
        if (!TYPES.includes(file.type)) return setError("Only JPG, PNG or WebP images")
        if (file.size > MAX_BYTES) return setError("Image must be under 3 MB")
        setError("")
        setImageFile(file)
        setPreview(URL.createObjectURL(file))
    }

    const handleSave = async () => {
        setBusy(true)
        setError("")
        try {
            const fd = new FormData()
            fd.append("username", form.username.trim().toLowerCase())
            fd.append("name", form.name.trim())
            fd.append("bio", form.bio.trim())
            if (imageFile) fd.append("avatar", imageFile)
            const { user: updated } = await api.patch("/api/users/me", fd)
            setUser(updated)
            navigate(`/web/profile/${updated.username}`)
        } catch (err) {
            setError(errorText(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <div>
            <div className='flex'>
                <button className='relative top-4.5 left-6 text-3xl cursor-pointer' onClick={() => navigate('/web/profile')}>&larr;</button>
                <div className='pop text-5xl font-bold mb-5 p-4 ml-7'>Edit Profile</div>
            </div>
            <div className='flex'>
                <img src={preview || DummyUser} alt="" className='rounded-full h-40 w-40 object-cover ml-10' />
                <input type="file" accept="image/jpeg,image/png,image/webp" id="profileImageInput" hidden onChange={handleFile} />
                <button onClick={() => document.getElementById("profileImageInput").click()} className='cursor-pointer'>
                    <img src={editb} alt="" className='w-6 relative left-3 transform hover:scale-105 transition-transform duration-300' />
                </button>
            </div>
            <div className='ml-5 mt-4'>
                <div>
                    <div className='text-indigo-600 font-semibold text-3xl'>Username</div>
                    <input type="text" className='bg-gray-300 w-60 h-10 pl-2 rounded-r-xl' name="username" value={form.username} onChange={handleChange} />
                </div>
                <div>
                    <div className='text-indigo-600 font-semibold text-3xl'>Name</div>
                    <input type="text" className='bg-gray-300 w-60 h-10 pl-2 rounded-r-xl' name="name" value={form.name} onChange={handleChange} />
                </div>
                <div>
                    <div className='text-indigo-600 font-semibold text-3xl'>Bio</div>
                    <textarea className='bg-gray-300 w-100 h-20 pl-2 rounded-r-xl' name="bio" maxLength={160} value={form.bio} onChange={handleChange} />
                </div>
            </div>
            {error && <div className='ml-5 mt-4 text-red-600 pop'>{error}</div>}
            <button onClick={handleSave} disabled={busy} className='bg-indigo-600 text-white rounded-3xl h-12 w-22 text-2xl font-bold ml-5 mt-10 transform hover:scale-105 transition-transform duration-300 disabled:opacity-60'>
                {busy ? "..." : "Save"}
            </button>
        </div>
    )
}

export default Edit