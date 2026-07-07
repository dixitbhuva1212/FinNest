import { useEffect, useState } from 'react'
import { ShoppingCart, Home, Bus, UtensilsCrossed, Zap, Plus, Loader2, Trash2 } from 'lucide-react'
import axios from 'axios'

const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api/category`

const ICONS = {
  Groceries: ShoppingCart,
  Rent: Home,
  Transport: Bus,
  'Dining Out': UtensilsCrossed,
  Utilities: Zap,
}
const COLORS = ['#C9A227', '#1F3A2E', '#8FA998', '#A63D40', '#2C4E3D']

const fmt = (n) =>
  n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

const authHeaders = () => {
  const token = localStorage.getItem('token')
  return { headers: { Authorization: `Bearer ${token}` } }
}

const emptyForm = { name: '', type: 'expense', budget: '' }

const Categories = () => {
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [submitting, setSubmitting] = useState(false)

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const res = await axios.get(API_BASE, authHeaders())
      setCategories(res.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load categories')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchCategories()
  }, [])

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return
    if (form.type === 'expense' && !form.budget) return // budget only required for expenses
    try {
      setSubmitting(true)
      await axios.post(
        API_BASE,
        {
          name: form.name.trim(),
          type: form.type,
          budget: form.type === 'expense' ? Number(form.budget) : null,
        },
        authHeaders()
      )
      setForm(emptyForm)
      setShowForm(false)
      fetchCategories()
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add category')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    const prev = categories
    setCategories((c) => c.filter((cat) => cat.id !== id))
    try {
      await axios.delete(`${API_BASE}/${id}`, authHeaders())
    } catch (err) {
      setCategories(prev)
      setError(err.response?.data?.message || 'Failed to delete category')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#8FA998]">
        <Loader2 className="animate-spin mr-2" size={20} /> Loading categories...
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-[#8FA998]">{categories.length} categories tracked</p>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 bg-[#1F3A2E] text-[#F7F3EA] text-sm font-medium px-4 py-2 rounded-md hover:bg-[#2C4E3D]"
        >
          <Plus size={16} /> New Category
        </button>
      </div>

      {error && (
        <p className="text-sm text-[#A63D40] bg-[#A63D40]/10 border border-[#A63D40]/20 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white border border-[#EAE3D3] rounded-lg p-5 flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Category name"
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="flex-1 border border-[#EAE3D3] rounded-md px-3 py-2 text-sm"
              required
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: 'expense' }))}
                className={`flex-1 sm:flex-none px-4 py-2 text-sm rounded-md border transition-colors ${
                  form.type === 'expense'
                    ? 'bg-[#A63D40] text-white border-[#A63D40]'
                    : 'border-[#EAE3D3] text-[#8FA998]'
                }`}
              >
                Expense
              </button>
              <button
                type="button"
                onClick={() => setForm((f) => ({ ...f, type: 'income', budget: '' }))}
                className={`flex-1 sm:flex-none px-4 py-2 text-sm rounded-md border transition-colors ${
                  form.type === 'income'
                    ? 'bg-[#1F3A2E] text-white border-[#1F3A2E]'
                    : 'border-[#EAE3D3] text-[#8FA998]'
                }`}
              >
                Income
              </button>
            </div>
          </div>

          {form.type === 'expense' && (
            <input
              type="number"
              placeholder="Monthly budget"
              value={form.budget}
              onChange={(e) => setForm((f) => ({ ...f, budget: e.target.value }))}
              className="border border-[#EAE3D3] rounded-md px-3 py-2 text-sm"
              required
              min="0"
            />
          )}

          <button
            type="submit"
            disabled={submitting}
            className="bg-[#1F3A2E] text-[#F7F3EA] text-sm font-medium px-4 py-2 rounded-md hover:bg-[#2C4E3D] disabled:opacity-50 self-start"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {categories.map((c, i) => {
          const Icon = ICONS[c.name] || ShoppingCart
          const color = COLORS[i % COLORS.length]
          const isIncome = c.type === 'income'
          const spent = c.spent || 0
          const budget = c.budget || 1
          const pct = Math.min(100, Math.round((spent / budget) * 100))
          const over = spent > budget

          return (
            <div key={c.id} className="bg-white border border-[#EAE3D3] rounded-lg p-5 flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-md flex items-center justify-center" style={{ backgroundColor: `${color}22` }}>
                  <Icon size={19} style={{ color }} />
                </div>
                <div className="flex items-center gap-2">
                  {!isIncome && <span className="text-[11px] uppercase text-[#8FA998]">{pct}% used</span>}
                  <button onClick={() => handleDelete(c.id)} className="text-[#8FA998] hover:text-[#A63D40]">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
              <div>
                <h3 className="font-medium text-lg text-[#2B2B28]">{c.name}</h3>
                {isIncome ? (
                  <p className="text-lg text-[#8FA998] mt-0.5">Income source</p>
                ) : (
                  <p className="text-lg text-[#8FA998] mt-0.5">{fmt(spent)} of {fmt(budget)}</p>
                )}
              </div>

              {!isIncome && (
                <>
                  <div className="h-1.5 w-full bg-[#EAE3D3] rounded-full overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: over ? '#A63D40' : color }} />
                  </div>
                  {over && <p className="text-[11px] text-[#A63D40]">over budget by {fmt(spent - budget)}</p>}
                </>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Categories