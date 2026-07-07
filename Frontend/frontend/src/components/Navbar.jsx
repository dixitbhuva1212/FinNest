import { useState, useEffect } from 'react'

import axios from 'axios'
import { Menu, Search, Plus, Bell, LogOut, User as UserIcon, X, Check } from 'lucide-react'

const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
})

const emptyForm = { description: '', categoryId: '', occurredOn: '', amount: '', type: 'expense' }

const Navbar = ({ title = 'Dashboard', onMenuClick, isAuthed = false, onNavigate, onLogout, user, onTransactionAdded }) => {
  const initial = user?.name?.charAt(0).toUpperCase() || '?'

  const [showModal, setShowModal] = useState(false)
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // load categories lazily, the first time the modal opens
  useEffect(() => {
    if (!showModal) return
    axios
      .get(`${API_BASE}/category`, authHeaders())
      .then((res) => setCategories(res.data))
      .catch(() => setError('Could not load categories.'))
  }, [showModal])

  const openModal = () => {
    setForm({ ...emptyForm, occurredOn: new Date().toISOString().slice(0, 10) })
    setError('')
    setShowModal(true)
  }

  const closeModal = () => {
    setShowModal(false)
    setForm(emptyForm)
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.description.trim() || !form.amount || !form.occurredOn) return
    try {
      setSubmitting(true)
      await axios.post(
        `${API_BASE}/transaction`,
        {
          description: form.description,
          categoryId: form.categoryId || null,
          occurredOn: form.occurredOn,
          amount: Number(form.amount),
          type: form.type,
        },
        authHeaders()
      )
      onTransactionAdded?.() // let whichever page is mounted refresh its data
      closeModal()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not add transaction.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <header className="sticky top-0 z-20 bg-[#F7F3EA]/95 backdrop-blur border-b border-[#EAE3D3]">
        <div className="flex items-center gap-4 px-4 md:px-8 py-4">
          {isAuthed && (
            <button className="md:hidden text-[#2B2B28]" onClick={onMenuClick}>
              <Menu size={22} />
            </button>
          )}

          <div>
            <p className="text-xs font-medium text-[#8FA998] uppercase tracking-widest">
              FinNest
            </p>
            <h1 className="text-2xl md:text-3xl text-[#2B2B28] leading-tight">
              {title}
            </h1>
          </div>

          <div className="ml-auto flex items-center gap-3">
            {isAuthed ? (
              <>
                <div className="hidden sm:flex items-center gap-2 bg-white border border-[#EAE3D3] rounded-md px-3 py-2 w-56">
                  <Search size={16} className="text-[#8FA998]" />
                  <input
                    type="text"
                    placeholder="Search entries..."
                    className="bg-transparent outline-none text-sm w-full placeholder:text-[#8FA998]/70"
                  />
                </div>

                <button
                onClick={openModal}
                 className="flex items-center gap-2 bg-[#1F3A2E] text-[#F7F3EA] text-sm font-medium px-3 sm:px-4 py-2 rounded-md hover:bg-[#2C4E3D] transition-colors"
                    >
                <Plus size={16} />
                <span className="hidden sm:inline">New Entry</span>
                </button>

                <button className="p-2 rounded-md hover:bg-[#EAE3D3]/60 text-[#2B2B28] relative">
                  <Bell size={19} />
                  <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-[#A63D40]" />
                </button>

                {/* profile avatar with hover dropdown */}
                <div className="relative group">
                  <div className="w-9 h-9 rounded-full bg-[#C9A227] text-[#1F3A2E]  font-semibold flex items-center justify-center cursor-pointer ">
                    {initial}
                  </div>

                  <div className="absolute right-0 top-full h-2 w-full" />

                  <div
                    className="absolute right-0 top-full mt-2 w-48 bg-white border border-[#EAE3D3] rounded-lg shadow-lg py-2
                               opacity-0 invisible translate-y-1
                               group-hover:opacity-100 group-hover:visible group-hover:translate-y-0
                               transition-all duration-150 z-30"
                  >
                    <div className="px-4 py-2 border-b border-[#EAE3D3]">
                      <p className="text-sm font-medium text-[#2B2B28] truncate">{user?.name || 'User'}</p>
                      <p className="text-xs text-[#8FA998] truncate">{user?.email || ''}</p>
                    </div>

                    <button
  onClick={() => onNavigate?.('profile')}
  className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#2B2B28] hover:bg-[#F7F3EA] transition-colors "
>
  <UserIcon size={15} />
  View profile
</button>

                    <button
                      onClick={onLogout}
                      className="w-full flex items-center gap-2 px-4 py-2 text-sm text-[#A63D40] hover:bg-[#A63D40]/10 transition-colors"
                    >
                      <LogOut size={15} />
                      Log out
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <button
                  onClick={() => onNavigate?.('login', 'login')}
                  className="text-sm font-medium text-[#2B2B28] px-4 py-2 rounded-md hover:bg-[#EAE3D3]/60 transition-colors"
                >
                  Log in
                </button>
                <button
                  onClick={() => onNavigate?.('login', 'register')}
                  className="text-sm font-medium bg-[#1F3A2E] text-[#F7F3EA] px-4 py-2 rounded-md hover:bg-[#2C4E3D] transition-colors"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Add Transaction modal — global, reachable from any page */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#EAE3D3] w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="font-serif text-lg text-[#2B2B28]">New entry</h3>
              <button onClick={closeModal} className="text-[#8FA998] hover:text-[#2B2B28]">
                <X size={18} />
              </button>
            </div>

            {error && (
              <p className="text-sm text-[#A63D40] bg-[#A63D40]/10 border border-[#A63D40]/20 rounded-md px-3 py-2 mb-4">
                {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#2B2B28] mb-1.5 block">Description</label>
                <input
                  required
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Coffee, rent, freelance payout..."
                  className="w-full border border-[#EAE3D3] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#2B2B28] mb-1.5 block">Category</label>
                  <select
                    value={form.categoryId}
                    onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
                    className="w-full border border-[#EAE3D3] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                  >
                    <option value="">Uncategorized</option>
                    {categories.map((c) => (
                      <option key={c.id || c._id} value={c.id || c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-[#2B2B28] mb-1.5 block">Date</label>
                  <input
                    type="date"
                    required
                    value={form.occurredOn}
                    onChange={(e) => setForm((f) => ({ ...f, occurredOn: e.target.value }))}
                    className="w-full border border-[#EAE3D3] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-[#2B2B28] mb-1.5 block">Amount</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.amount}
                    onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
                    placeholder="0"
                    className="w-full border border-[#EAE3D3] rounded-md px-3 py-2 text-sm outline-none focus:border-[#1F3A2E]"
                  />
                </div>

                <div>
                  <label className="text-xs font-medium text-[#2B2B28] mb-1.5 block">Type</label>
                  <div className="flex gap-2 mt-0.5">
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, type: 'expense' }))}
                      className={`flex-1 text-sm py-2 rounded-md border transition-colors ${
                        form.type === 'expense' ? 'bg-[#A63D40] text-white border-[#A63D40]' : 'border-[#EAE3D3] text-[#8FA998]'
                      }`}
                    >
                      Expense
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, type: 'income' }))}
                      className={`flex-1 text-sm py-2 rounded-md border transition-colors ${
                        form.type === 'income' ? 'bg-[#1F3A2E] text-white border-[#1F3A2E]' : 'border-[#EAE3D3] text-[#8FA998]'
                      }`}
                    >
                      Income
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 text-sm font-medium py-2.5 rounded-md border border-[#EAE3D3] text-[#2B2B28] hover:bg-[#F7F3EA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 flex items-center justify-center gap-2 text-sm font-medium py-2.5 rounded-md bg-[#1F3A2E] text-white hover:bg-[#2C4E3D] disabled:opacity-60"
                >
                  <Check size={16} /> {submitting ? 'Saving...' : 'Save entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}

export default Navbar