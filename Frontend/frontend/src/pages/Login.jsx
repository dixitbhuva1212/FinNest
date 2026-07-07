import {  useEffect, useState } from 'react'
import { Mail, Lock, User, Eye, EyeOff, ArrowRight, Check } from 'lucide-react'
import logo from '../assets/logo.png'
import axios from 'axios'

const requirements = [
  { label: 'At least 8 characters', test: (v) => v.length >= 8 },
  { label: 'One number', test: (v) => /\d/.test(v) },
]

// change this if your backend runs on a different port
const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api/user`


const Login = ({ onSuccess, initialMode = 'login' }) => {

  const [mode, setMode] = useState(initialMode) // 'login' | 'register'
  const [showPassword, setShowPassword] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const [isAuthed, setIsAuthed] = useState(false)
  const [checkedAuth, setCheckedAuth] = useState(false)
  const [active, setActive] = useState('dashboard')

  const isRegister = mode === 'register'

  const handleChange = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setError('') // clear old error as soon as they start typing again
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = isRegister ? `${API_BASE}/register` : `${API_BASE}/login`

      // register sends name+email+password, login only needs email+password
      const payload = isRegister
        ? { name: form.name, email: form.email, password: form.password }
        : { email: form.email, password: form.password }

      const response = await axios.post(endpoint, payload)

      // backend sends back { token, user }
      const { token, user } = response.data

      // save token so future requests can use it
      localStorage.setItem('token', token)

      onSuccess?.(user)
    } catch (err) {
      // backend sends { message: "..." } on 400/401/500 errors
      const message = err.response?.data?.message || 'Something went wrong. Please try again.'
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('token')
    if(token){
      setIsAuthed(true)
    }
    setCheckedAuth(false)
  },[])
  if (checkedAuth) {
    return <div className="min-h-screen bg-[#F7F3EA]" />
  }

  return (
    <div className="min-h-screen bg-[#F7F3EA] flex items-center justify-center p-4">
      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 bg-white rounded-2xl overflow-hidden shadow-sm border border-[#EAE3D3]">

        {/* left panel — brand, copy swaps with mode */}
        <div className="hidden md:flex flex-col justify-between bg-[#1F3A2E] text-[#F7F3EA] p-10 relative overflow-hidden">
          <div className="absolute left-0 top-0 h-full w-[3px] bg-[#C9A227]/70" />
          <div className="flex items-center gap-2">
            <img src={logo} alt="FinNest" className="h-25 w-auto" />
          </div>

          <div>
            <p className="text-xs uppercase tracking-widest text-[#C9A227] mb-3">
              {isRegister ? 'New entry' : 'Book I · General Ledger'}
            </p>
            <h2 className="text-3xl leading-snug mb-3">
              {isRegister ? 'Open your first FinNest account.' : 'Every rupee, accounted for.'}
            </h2>
            <p className="text-sm text-white/60 leading-relaxed">
              {isRegister
                ? 'Set budgets, log every transaction, and see where your money actually goes — in under two minutes.'
                : 'Track income, expenses, and budgets the way a ledger has always kept them — clear, ordered, and honest.'}
            </p>
          </div>

          <p className="text-xs font-mono text-white/40">FinNest </p>
        </div>

        {/* right panel — one form, fields swap with mode */}
        <div className="p-8 sm:p-10">
          <div className="md:hidden flex items-center gap-2 mb-8">
            <img src={logo} alt="FinNest" className="h-7 w-auto" />
          </div>

          <p className="text-xs uppercase tracking-widest text-[#8FA998] mb-2">
            {isRegister ? 'Get started' : 'Welcome back'}
          </p>
          <h1 className="text-2xl text-[#2B2B28] mb-6">
            {isRegister ? 'Create your account' : 'Log in to your FinNest account'}
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* name field — only in register mode, animated in */}
            <div
              className={`grid transition-all duration-300 ease-out ${
                isRegister ? 'grid-rows-[1fr] opacity-100 mb-0' : 'grid-rows-[0fr] opacity-0 -mb-4'
              }`}
              style={{ overflow: 'hidden' }}
            >
              <div className="min-h-0">
                <label className="text-xs font-medium text-[#2B2B28] mb-1.5 block">Full name</label>
                <div className="flex items-center gap-2 border border-[#EAE3D3] rounded-md px-3 py-2.5 focus-within:border-[#1F3A2E] transition-colors">
                  <User size={16} className="text-[#8FA998]" />
                  <input
                    type="text"
                    required={isRegister}
                    value={form.name}
                    onChange={handleChange('name')}
                    placeholder="Dixit Give"
                    className="bg-transparent outline-none text-sm w-full"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="text-xs font-medium text-[#2B2B28] mb-1.5 block">Email</label>
              <div className="flex items-center gap-2 border border-[#EAE3D3] rounded-md px-3 py-2.5 focus-within:border-[#1F3A2E] transition-colors">
                <Mail size={16} className="text-[#8FA998]" />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="you@example.com"
                  className="bg-transparent outline-none text-sm w-full"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#2B2B28]">Password</label>
                {!isRegister && (
                  <button type="button" className="text-xs text-[#1F3A2E] hover:underline">
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 border border-[#EAE3D3] rounded-md px-3 py-2.5 focus-within:border-[#1F3A2E] transition-colors">
                <Lock size={16} className="text-[#8FA998]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={form.password}
                  onChange={handleChange('password')}
                  placeholder="••••••••"
                  className="bg-transparent outline-none text-sm w-full"
                />
                <button type="button" onClick={() => setShowPassword((s) => !s)} className="text-[#8FA998]">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* password requirements — only in register mode */}
              {isRegister && (
                <div className="flex flex-col gap-1 mt-2">
                  {requirements.map((r) => {
                    const passed = r.test(form.password)
                    return (
                      <div key={r.label} className="flex items-center gap-1.5 text-[11px]">
                        <span
                          className={`w-3.5 h-3.5 rounded-full flex items-center justify-center shrink-0 ${
                            passed ? 'bg-[#1F3A2E]' : 'bg-[#EAE3D3]'
                          }`}
                        >
                          {passed && <Check size={9} className="text-white" />}
                        </span>
                        <span className={passed ? 'text-[#2B2B28]' : 'text-[#8FA998]'}>{r.label}</span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* error message from backend */}
            {error && (
              <p className="text-sm text-[#A63D40] bg-[#A63D40]/10 border border-[#A63D40]/20 rounded-md px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-[#1F3A2E] text-[#F7F3EA] text-sm font-medium py-2.5 rounded-md hover:bg-[#2C4E3D] transition-colors mt-2 disabled:opacity-60"
            >
              {loading ? 'Please wait...' : isRegister ? 'Create account' : 'Log in'}
              {!loading && <ArrowRight size={16} />}
            </button>
          </form>

          <p className="text-sm text-[#8FA998] text-center mt-6">
            {isRegister ? 'Already have an account?' : "Don't have an account?"}{' '}
            <button
              onClick={() => {
                setMode(isRegister ? 'login' : 'register')
                setError('')
              }}
              className="text-[#1F3A2E] font-medium hover:underline"
            >
              {isRegister ? 'Log in' : 'Create one'}
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login