import { useState, useEffect } from 'react'
import { User, Mail, Calendar, LogOut, Check, KeyRound } from 'lucide-react'
import axios from 'axios'

const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`

const authHeaders = () => {
  const token = localStorage.getItem('token')
  return { headers: { Authorization: `Bearer ${token}` } }
}

const Profile = ({ user, setUser }) => {
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [name, setName] = useState(user?.name || '')
  const [savingName, setSavingName] = useState(false)

  // keep the name field in sync if `user` changes (e.g. after login)
  useEffect(() => {
    setName(user?.name || '')
  }, [user])


  const handleLogout = () => {
    localStorage.removeItem('token')
    window.location.href = '/login'
  }

  const initial = (user?.name || user?.email || '?').charAt(0).toUpperCase()
  const memberSince = user?.created_at
    ? new Date(user.created_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
    : '—'

  return (
    <div className="space-y-6 max-w-2xl">
      {error && (
        <div className="bg-[#A63D40]/10 border border-[#A63D40]/20 text-[#A63D40] text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}
      {success && (
        <div className="flex items-center gap-2 bg-[#1F3A2E]/10 border border-[#1F3A2E]/20 text-[#1F3A2E] text-sm rounded-lg px-4 py-3">
          <Check size={16} /> {success}
        </div>
      )}

      <div className="bg-white border border-[#EAE3D3] rounded-lg p-6 flex items-center gap-5">
        <div className="w-16 h-16 rounded-full bg-[#C9A227] text-[#1F3A2E] text-2xl font-bold flex items-center justify-center shrink-0">
          {initial}
        </div>
        <div className="min-w-0">
          <h2 className="text-xl font-semibold text-[#2B2B28] truncate">{user?.name || 'Your account'}</h2>
          <p className="text-sm text-[#8FA998] flex items-center gap-1.5 mt-1">
            <Mail size={14} /> {user?.email}
          </p>
          <p className="text-xs text-[#8FA998] flex items-center gap-1.5 mt-1">
            <Calendar size={13} /> Member since {memberSince}
          </p>
        </div>
      </div>

      <div className="bg-white border border-[#EAE3D3] rounded-lg p-5 flex  items-center justify-between">
        <div>
          <h3 className="text-sm font-semibold text-[#2B2B28]">Sign out</h3>
          <p className="text-xs text-[#8FA998] mt-0.5">You'll need to log in again to access your account.</p>
        </div>
       <button
  onClick={handleLogout}
  className="flex items-center justify-center gap-2 px-3 sm:px-5 md:px-8 lg:px-10 py-2 text-sm font-medium rounded-md border border-[#A63D40]/30 text-[#A63D40] hover:bg-[#A63D40]/10 transition-all duration-200"
>
  <LogOut size={16} />
  <span>Logout</span>
</button>
      </div>
    </div>
  )
}

export default Profile