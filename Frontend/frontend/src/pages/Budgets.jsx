import { useEffect, useState } from 'react'
import { Plus, Loader2, X } from 'lucide-react'
import axios from 'axios'

const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api/budget`
const CATEGORY_API = `${import.meta.env.VITE_BACKEND_URL}/api/category`
const TRANSACTION_API = `${import.meta.env.VITE_BACKEND_URL}/api/transaction`
const fmt = (n) =>
  Number(n).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

const authHeaders = () => {
  const token = localStorage.getItem('token')
  return { headers: { Authorization: `Bearer ${token}` } }
}

const StatCard = ({ label, value, tone }) => {
  const colors = {
    ink: { text: '#2B2B28', bar: '#1F3A2E' },
    gold: { text: '#C9A227', bar: '#C9A227' },
    rust: { text: '#A63D40', bar: '#A63D40' },
  }
  const c = colors[tone]
  return (
    <div className="relative bg-white border border-[#EAE3D3] rounded-lg px-6 py-5 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: c.bar }} />
      <p className="text-xs uppercase tracking-widest text-[#8FA998] mb-2">{label}</p>
      <p className="text-3xl font-semibold" style={{ color: c.text }}>{value}</p>
    </div>
  )
}

const COLORS = ['#C9A227', '#1F3A2E', '#8FA998', '#A63D40', '#2C4E3D']

const Budgets = () => {
  const [budgets, setBudgets] = useState([])
  const [categories, setCategories] = useState([])
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ categoryId: '', limitAmount: '' })
  const [submitting, setSubmitting] = useState(false)

  // categoryId -> category object, for quick lookup when rendering budgets
  const categoryMap = Object.fromEntries(categories.map((c) => [c.id, c]))

  const fetchAll = async () => {
    try {
      setLoading(true)
      const [budgetsRes, categoriesRes, transactionsRes] = await Promise.all([
        axios.get(API_BASE, authHeaders()),
        axios.get(CATEGORY_API, authHeaders()),
        axios.get(TRANSACTION_API, authHeaders()),
      ])
      setBudgets(budgetsRes.data)
      setCategories(categoriesRes.data)
      setTransactions(transactionsRes.data)
      setError('')
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load budgets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAll()
  }, [])

  // how much has actually been spent against a given budget, for its specific month/year
  const getSpentForBudget = (budget) => {
    const category = categoryMap[budget.categoryId]
    if (!category) return 0

    return transactions
      .filter((t) => {
        if (t.type !== 'expense') return false
        if (t.category !== category.name) return false
        const d = new Date(t.occurred_on)
        return (
          d.getMonth() + 1 === budget.periodMonth &&
          d.getFullYear() === budget.periodYear
        )
      })
      .reduce((sum, t) => sum + Number(t.amount), 0)
  }

  const handleAdd = async (e) => {
    e.preventDefault()
    if (!form.categoryId || !form.limitAmount) return
    const now = new Date()
    try {
      setSubmitting(true)
      await axios.post(
        API_BASE,
        {
          categoryId: form.categoryId,
          limitAmount: Number(form.limitAmount),
          periodMonth: now.getMonth() + 1, // 1-12
          periodYear: now.getFullYear(),
        },
        authHeaders()
      )
      setForm({ categoryId: '', limitAmount: '' })
      setShowForm(false)
      fetchAll()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add budget')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    const prev = budgets
    setBudgets((b) => b.filter((x) => x.id !== id))
    try {
      await axios.delete(`${API_BASE}/${id}`, authHeaders())
    } catch (err) {
      setBudgets(prev)
      setError(err.response?.data?.error || 'Failed to delete budget')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#8FA998]">
        <Loader2 className="animate-spin mr-2" size={20} /> Loading budgets...
      </div>
    )
  }

  // build spent-aware view of budgets once, so totals + cards use the same numbers
  const budgetsWithSpent = budgets.map((b) => ({ ...b, spent: getSpentForBudget(b) }))

  const totalLimit = budgetsWithSpent.reduce((s, b) => s + (Number(b.limitAmount) || 0), 0)
  const totalSpent = budgetsWithSpent.reduce((s, b) => s + b.spent, 0)
  const overCount = budgetsWithSpent.filter((b) => b.spent > (Number(b.limitAmount) || 0)).length

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Budgeted" value={fmt(totalLimit)} tone="ink" />
        <StatCard label="Total Spent" value={fmt(totalSpent)} tone="gold" />
        <StatCard label="Over Budget" value={`${overCount} categories`} tone="rust" />
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-[#2B2B28]">Monthly Budgets</h3>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="flex items-center gap-2 bg-[#1F3A2E] text-[#F7F3EA] text-sm font-medium px-4 py-2 rounded-md hover:bg-[#2C4E3D]"
        >
          <Plus size={16} /> Set Budget
        </button>
      </div>

      {error && (
        <p className="text-sm text-[#A63D40] bg-[#A63D40]/10 border border-[#A63D40]/20 rounded-md px-3 py-2">
          {error}
        </p>
      )}

      {showForm && (
        <form onSubmit={handleAdd} className="bg-white border border-[#EAE3D3] rounded-lg p-5 flex flex-col sm:flex-row gap-3">
          <select
            value={form.categoryId}
            onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
            className="flex-1 border border-[#EAE3D3] rounded-md px-3 py-2 text-sm"
            required
          >
            <option value="">Select category</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="number"
            placeholder="Limit"
            value={form.limitAmount}
            onChange={(e) => setForm((f) => ({ ...f, limitAmount: e.target.value }))}
            className="flex-1 border border-[#EAE3D3] rounded-md px-3 py-2 text-sm"
            required
            min="0"
          />
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#1F3A2E] text-[#F7F3EA] text-sm font-medium px-4 py-2 rounded-md hover:bg-[#2C4E3D] disabled:opacity-50"
          >
            {submitting ? 'Saving...' : 'Save'}
          </button>
        </form>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {budgetsWithSpent.map((b, i) => {
          const category = categoryMap[b.categoryId]
          const spent = b.spent
          const limit = Number(b.limitAmount) || 1
          const pct = Math.min(100, Math.round((spent / limit) * 100))
          const remaining = limit - spent
          const over = remaining < 0
          const color = category?.color || COLORS[i % COLORS.length]
          return (
            <div key={b.id} className="bg-white border border-[#EAE3D3] rounded-lg p-5">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-[#2B2B28]">
                  {category?.name || 'Unknown category'}
                </h3>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-semibold ${over ? 'text-[#A63D40]' : 'text-[#1F3A2E]'}`}>
                    {over ? `${fmt(Math.abs(remaining))} over` : `${fmt(remaining)} left`}
                  </span>
                  <button onClick={() => handleDelete(b.id)} className="text-[#8FA998] hover:text-[#A63D40]">
                    <X size={14} />
                  </button>
                </div>
              </div>
              <div className="h-2.5 w-full bg-[#EAE3D3] rounded-full overflow-hidden mb-2">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, backgroundColor: over ? '#A63D40' : color }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-[#8FA998]">
                <span>{fmt(spent)} spent</span>
                <span>{fmt(limit)} limit</span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Budgets