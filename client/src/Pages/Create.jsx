import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api, errorText } from '../lib/api'

const TYPES = ["image/jpeg", "image/png", "image/webp"]
const MAX_BYTES = 3 * 1024 * 1024

const Create = () => {
    const [text, setText] = useState("")
    const [image, setImage] = useState(null)
    const [preview, setPreview] = useState(null)
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const navigate = useNavigate()

    function handleFileChange(e) {
        const file = e.target.files[0]
        if (!file) return
        if (!TYPES.includes(file.type)) return setError("Only JPG, PNG or WebP images")
        if (file.size > MAX_BYTES) return setError("Image must be under 3 MB")
        if (preview) URL.revokeObjectURL(preview)
        setError("")
        setImage(file)
        setPreview(URL.createObjectURL(file))
    }

    async function handleUpload(e) {
        e.preventDefault()
        if (!text.trim() && !image) return setError("Write something or add an image")
        setBusy(true)
        setError("")
        try {
            const form = new FormData()
            if (text.trim()) form.append("text", text.trim())
            if (image) form.append("image", image)
            await api.post("/api/posts", form)
            navigate("/web/home")
        } catch (err) {
            setError(errorText(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <>
            <div className='ml-10 pop text-5xl font-bold mt-5'>Create Post</div>
            <form onSubmit={handleUpload}>
                <div className='ml-5 mt-15'>
                    <div className='flex'>
                        <div className='pop text-3xl font-semibold'>Upload photo to post</div>
                        <div className='ml-20 mt-1.5'>
                            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
                            {preview && <img src={preview} alt="preview" style={{ width: "400px", borderRadius: "15px", marginTop: "10px" }} />}
                        </div>
                    </div>
                    <div className='mt-10 font-semibold'>Caption:</div>
                    <textarea className='w-100 h-25 p-3 bg-gray-200' maxLength={500} value={text} onChange={(e) => setText(e.target.value)} />
                </div>
                {error && <div className='ml-5 mt-4 text-red-600 pop'>{error}</div>}
                <button type='submit' disabled={busy} className='bg-indigo-700 w-30 h-15 text-white rounded-3xl ml-50 mt-10 text-3xl font-semibold disabled:opacity-60'>
                    {busy ? "..." : "Post"}
                </button>
            </form>
        </>
    )
}

export default Create