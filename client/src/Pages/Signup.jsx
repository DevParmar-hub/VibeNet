import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { errorText } from '../lib/api'

const input = 'pl-4 bg-gray-100/15 w-90 h-17 rounded-4xl placeholder:text-xl placeholder-indigo-200/70'
const hint = 'pop text-sm text-indigo-200/80 w-90 pl-4 mt-1'

const Signup = () => {
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "" })
  const [error, setError] = useState("")
  const [busy, setBusy] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError("")
    try {
      await register({
        name: form.name.trim(),
        username: form.username.trim(),
        email: form.email.trim(),
        password: form.password,
      })
      navigate("/web/home", { replace: true })
    } catch (err) {
      setError(errorText(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className='bg-slate-900 flex justify-center items-center animation min-h-screen'>
      <div className='w-[35vw] pb-10 mt-[10vh] mb-[10vh] rounded-3xl shadow-2xl relative'>
        <button type="button" className='pop w-25 h-10 text-xl absolute text-white mt-5 ml-5 rounded-4xl bg-transparent transform hover:scale-110 transition-transform duration-300 focus:ring-4 focus:ring-indigo-400/50 focus:outline-none' onClick={() => navigate("/")}>&larr;Back</button>
        <div className='pop font-semibold text-white text-5xl text-center mt-10'>Signup</div>
        <form onSubmit={handleSubmit} className='flex flex-col items-center'>
          <input type="text" placeholder='Name' value={form.name} onChange={set("name")} className={`mt-10 ${input}`} />
          <input type="text" autoComplete="username" placeholder='Username' value={form.username} onChange={set("username")} className={`mt-5 ${input}`} />
          <div className={hint}>3-20 characters: letters, digits, _ or .</div>
          <input type="email" autoComplete="email" placeholder='Email' value={form.email} onChange={set("email")} className={`mt-5 ${input}`} />
          <input type="password" autoComplete="new-password" placeholder='Password' value={form.password} onChange={set("password")} className={`mt-5 ${input}`} />
          <div className={hint}>8+ characters with an uppercase letter, a digit and a special character</div>
          {error && <div className='pop text-white bg-red-500/30 rounded-2xl px-4 py-2 mt-4 w-90 text-center'>{error}</div>}
          <button type="submit" disabled={busy} className='h-15 w-80 mt-10 text-indigo-500 pop text-2xl font-medium shadow-2xl bg-white rounded-4xl transform hover:scale-105 transition-transform duration-300 focus:ring-4 focus:ring-white/50 focus:outline-none disabled:opacity-60'>
            {busy ? "Creating account..." : "Signup"}
          </button>
          <div className='mt-5 text-xl text-indigo-200/70 pop flex'>Already have an account?
            <div className='transform hover:scale-105 duration-300 ml-1 hover:text-white'>
              <Link to="/login" className='underline'>Login</Link>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Signup