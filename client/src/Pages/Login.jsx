import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { errorText } from '../lib/api'

const Login = () => {
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [error, setError] = useState("")
    const [busy, setBusy] = useState(false)
    const { login } = useAuth()
    const navigate = useNavigate()

    const handleSubmit = async (e) => {
        e.preventDefault()
        if (!email.trim() || !password) return setError("Enter your email and password.")
        setBusy(true)
        setError("")
        try {
            await login(email.trim(), password)
            navigate("/web/home", { replace: true })
        } catch (err) {
            setError(errorText(err))
        } finally {
            setBusy(false)
        }
    }

    return (
        <div className='w-[100vw] h-[100vh] bg-slate-900 flex justify-center items-center animation'>
            <div className='w-[35vw] pt-15 pb-15 rounded-3xl shadow-2xl flex flex-col justify-center relative'>
                <button type="button" className='pop w-25 h-10 text-xl text-white absolute top-5 ml-5 rounded-4xl bg-transparent transform hover:scale-110 transition-transform duration-300 focus:ring-4 focus:ring-indigo-400/50 focus:outline-none' onClick={() => navigate("/")}>&larr;Back</button>
                <div className='pop font-semibold text-white text-5xl text-center'>Login</div>
                <form onSubmit={handleSubmit} className='flex flex-col items-center'>
                    <input type="email" autoComplete="email" placeholder='Email' value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className='mt-10 pl-4 bg-gray-100/15 w-90 h-17 rounded-4xl placeholder:text-xl placeholder-indigo-200/70' />
                    <input type="password" autoComplete="current-password" placeholder='Password' value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className='mt-5 pl-4 bg-gray-100/15 w-90 h-17 rounded-4xl placeholder:text-xl placeholder-indigo-200/70' />
                    {error && <div className='pop text-white bg-red-500/30 rounded-2xl px-4 py-2 mt-4 w-90 text-center'>{error}</div>}
                    <button type="submit" disabled={busy} className='h-15 w-80 mt-10 text-indigo-500 pop text-2xl font-medium shadow-2xl bg-white rounded-4xl transform hover:scale-105 transition-transform duration-300 focus:ring-4 focus:ring-white/50 focus:outline-none disabled:opacity-60'>
                        {busy ? "Logging in..." : "Login"}
                    </button>
                    <div className='mt-5 text-xl text-indigo-200/70 pop flex'>Don't have an account?
                        <div className='transform hover:scale-105 duration-300 ml-1 hover:text-white'>
                            <Link to="/signup" className='underline'>Signup</Link>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Login