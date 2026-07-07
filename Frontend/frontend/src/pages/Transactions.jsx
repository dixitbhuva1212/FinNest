import { useState, useMemo, useEffect } from 'react'
import axios from 'axios'
import { Search, SlidersHorizontal, Pencil, Trash2, X, Check } from 'lucide-react'

const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`

const months = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

const fmt = (n) =>
  Number(n).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

const emptyForm = { description: '', categoryId: '', occurredOn: '', amount: '', type: 'expense' }

// small helper: attaches the saved token to every request
const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
})

const Transactions = () => {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([]) // [{ id, name }]
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [query, setQuery] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [filters, setFilters] = useState({
    month: 'all',
    year: 'all',
    category: 'all',
    type: 'all',
    minAmount: '',
    maxAmount: '',
  })

  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [deletingId, setDeletingId] = useState(null)

  // load transactions + categories once, on page load
  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const [txRes, catRes] = await Promise.all([
        axios.get(`${API_BASE}/transaction`, authHeaders()),
        axios.get(`${API_BASE}/category`, authHeaders()),
      ])
      setTransactions(txRes.data)
      setCategories(catRes.data)
    } catch (err) {
      setError(err.response?.data?.error || 'Could not load transactions.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const years = useMemo(
    () => [...new Set(transactions.map((t) => new Date(t.occurred_on).getFullYear()))].sort((a, b) => b - a),
    [transactions]
  )

  const filtered = useMemo(() => {
    return transactions.filter((t) => {
      const d = new Date(t.occurred_on)
      const matchesQuery = t.description.toLowerCase().includes(query.toLowerCase())
      const matchesMonth = filters.month === 'all' || d.getMonth() === Number(filters.month)
      const matchesYear = filters.year === 'all' || d.getFullYear() === Number(filters.year)
      const matchesCategory = filters.category === 'all' || t.category === filters.category
      const matchesType = filters.type === 'all' || t.type === filters.type
      const matchesMin = filters.minAmount === '' || Number(t.amount) >= Number(filters.minAmount)
      const matchesMax = filters.maxAmount === '' || Number(t.amount) <= Number(filters.maxAmount)
      return (
        matchesQuery && matchesMonth && matchesYear && matchesCategory &&
        matchesType && matchesMin && matchesMax
      )
    })
  }, [transactions, query, filters])

  const activeFilterCount = Object.values(filters).filter((v) => v !== 'all' && v !== '').length

  const clearFilters = () =>
    setFilters({ month: 'all', year: 'all', category: 'all', type: 'all', minAmount: '', maxAmount: '' })

  const startEdit = (tx) => {
    const matchedCategory = categories.find((c) => c.name === tx.category)
    setEditingId(tx.id)
    setForm({
      description: tx.description,
      categoryId: matchedCategory ? matchedCategory.id : '',
      occurredOn: tx.occurred_on?.slice(0, 10) || '',
      amount: tx.amount,
      type: tx.type,
    })
  }

  const cancelEdit = () => {
    setEditingId(null)
    setForm(emptyForm)
  }

  const saveEdit = async (e) => {
    e.preventDefault()
    try {
      await axios.put(
        `${API_BASE}/transaction/${editingId}`,
        {
          description: form.description,
          categoryId: form.categoryId || null,
          occurredOn: form.occurredOn,
          amount: Number(form.amount),
          type: form.type,
        },
        authHeaders()
      )
      await loadData() // refresh the list with the updated data from the server
      cancelEdit()
    } catch (err) {
      setError(err.response?.data?.error || 'Could not update transaction.')
    }
  }

  const confirmDelete = async (id) => {
    try {
      await axios.delete(`${API_BASE}/transaction/${id}`, authHeaders())
      setTransactions((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      setError(err.response?.data?.error || 'Could not delete transaction.')
    } finally {
      setDeletingId(null)
    }
  }

  if (loading) {
    return <p className="text-sm text-[#8FA998] py-8 text-center">Loading transactions...</p>
  }

  return (
    <div className="space-y-5">
      {error && (
        <div className="bg-[#A63D40]/10 border border-[#A63D40]/20 text-[#A63D40] text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {/* search + filter toggle */}
      <div className="bg-white border border-[#EAE3D3] rounded-lg p-4 flex flex-col sm:flex-row gap-3 sm:items-center">
        <div className="flex items-center gap-2 bg-[#F7F3EA] border border-[#EAE3D3] rounded-md px-3 py-2 flex-1">
          <Search size={16} className="text-[#8FA998]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search transactions..."
            className="bg-transparent outline-none text-sm w-full placeholder:text-[#8FA998]/70"
          />
        </div>

        <button
          onClick={() => setShowFilters((s) => !s)}
          className={`flex items-center justify-center gap-2 text-sm font-medium px-4 py-2 rounded-md border transition-colors ${
            showFilters || activeFilterCount > 0
              ? 'bg-[#1F3A2E] text-[#F7F3EA] border-[#1F3A2E]'
              : 'bg-white text-[#2B2B28] border-[#EAE3D3] hover:bg-[#F7F3EA]'
          }`}
        >
          <SlidersHorizontal size={16} />
          Filters
          {activeFilterCount > 0 && (
            <span className="bg-[#C9A227] text-[#1F3A2E] text-[11px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* filter panel */}
      {showFilters && (
        <div className="bg-white border border-[#EAE3D3] rounded-lg p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-serif text-base text-[#2B2B28]">Filter transactions</h3>
            <button onClick={clearFilters} className="text-xs font-medium text-[#A63D40] hover:underline">
              Clear all
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            <div>
              <label className="text-[11px] uppercase text-[#8FA998] mb-1 block">Month</label>
              <select
                value={filters.month}
                onChange={(e) => setFilters((f) => ({ ...f, month: e.target.value }))}
                className="w-full bg-[#F7F3EA] border border-[#EAE3D3] rounded-md text-sm px-2 py-2 outline-none"
              >
                <option value="all">All</option>
                {months.map((m, i) => (
                  <option key={m} value={i}>{m}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] uppercase text-[#8FA998] mb-1 block">Year</label>
              <select
                value={filters.year}
                onChange={(e) => setFilters((f) => ({ ...f, year: e.target.value }))}
                className="w-full bg-[#F7F3EA] border border-[#EAE3D3] rounded-md text-sm px-2 py-2 outline-none"
              >
                <option value="all">All</option>
                {years.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] uppercase text-[#8FA998] mb-1 block">Category</label>
              <select
                value={filters.category}
                onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
                className="w-full bg-[#F7F3EA] border border-[#EAE3D3] rounded-md text-sm px-2 py-2 outline-none"
              >
                <option value="all">All</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>{c.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] uppercase text-[#8FA998] mb-1 block">Type</label>
              <select
                value={filters.type}
                onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
                className="w-full bg-[#F7F3EA] border border-[#EAE3D3] rounded-md text-sm px-2 py-2 outline-none"
              >
                <option value="all">All</option>
                <option value="income">Income</option>
                <option value="expense">Expense</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] uppercase text-[#8FA998] mb-1 block">Min amount</label>
              <input
                type="number"
                min="0"
                value={filters.minAmount}
                onChange={(e) => setFilters((f) => ({ ...f, minAmount: e.target.value }))}
                placeholder="₹0"
                className="w-full bg-[#F7F3EA] border border-[#EAE3D3] rounded-md text-sm px-2 py-2 outline-none"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase text-[#8FA998] mb-1 block">Max amount</label>
              <input
                type="number"
                min="0"
                value={filters.maxAmount}
                onChange={(e) => setFilters((f) => ({ ...f, maxAmount: e.target.value }))}
                placeholder="No limit"
                className="w-full bg-[#F7F3EA] border border-[#EAE3D3] rounded-md text-sm px-2 py-2 outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* transaction list */}
      <div className="bg-white border border-[#EAE3D3] rounded-lg p-5">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg text-[#2B2B28]">All Entries</h3>
          <span className="text-xs text-[#8FA998]">
            {filtered.length} of {transactions.length}
          </span>
        </div>

        {filtered.length === 0 ? (
          <p className="text-sm text-[#8FA998] py-8 text-center">No entries match these filters.</p>
        ) : (
          filtered.map((tx) => (
            <div key={tx.id} className="group flex items-center py-3 border-b border-[#EAE3D3] last:border-0">
              <div className="w-16 shrink-0 text-xs text-[#8FA998]">
                {new Date(tx.occurred_on).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
              </div>

              <div className="min-w-0">
                <p className="text-sm font-medium text-[#2B2B28] truncate">{tx.description}</p>
                <span className="text-[11px] uppercase text-[#8FA998] bg-[#F7F3EA] px-2 py-0.5 rounded">
                  {tx.category || 'Uncategorized'}
                </span>
              </div>

              <div className="flex-1 border-b border-dotted border-[#C9C2AC] mx-2 -translate-y-1" />

              <div className={`shrink-0 text-sm font-semibold ${tx.type === 'income' ? 'text-[#1F3A2E]' : 'text-[#A63D40]'}`}>
                {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
              </div>

              {/* edit / delete actions */}
              <div className="flex items-center gap-1 ml-3 shrink-0">
                {deletingId === tx.id ? (
                  <>
                    <button
                      onClick={() => confirmDelete(tx.id)}
                      className="text-xs font-medium text-white bg-[#A63D40] px-2 py-1 rounded hover:bg-[#8d4043]"
                    >
                      Confirm
                    </button>
                    <button
                      onClick={() => setDeletingId(null)}
                      className="text-xs font-medium text-[#8FA998] px-2 py-1 rounded hover:bg-[#F7F3EA]"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      onClick={() => startEdit(tx)}
                      className="p-1.5 rounded-md text-[#8FA998] hover:text-[#1F3A2E] hover:bg-[#F7F3EA] transition-colors"
                      title="Edit"
                    >
                      <Pencil size={20} />
                    </button>
                    <button
                      onClick={() => setDeletingId(tx.id)}
                      className="p-1.5 rounded-md text-[#8FA998] hover:text-[#A63D40] hover:bg-[#F7F3EA] transition-colors"
                      title="Delete"
                    >
                      <Trash2 size={20} />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* edit modal */}
      {editingId !== null && (
        <div className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-[#EAE3D3] w-full max-w-md p-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg text-[#2B2B28]">Edit transaction</h3>
              <button onClick={cancelEdit} className="text-[#8FA998] hover:text-[#2B2B28]">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={saveEdit} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-[#2B2B28] mb-1.5 block">Description</label>
                <input
                  required
                  value={form.description}
                  onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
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
                      <option key={c.id} value={c.id}>{c.name}</option>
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
                  onClick={cancelEdit}
                  className="flex-1 text-sm font-medium py-2.5 rounded-md border border-[#EAE3D3] text-[#2B2B28] hover:bg-[#F7F3EA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 text-sm font-medium py-2.5 rounded-md bg-[#1F3A2E] text-white hover:bg-[#2C4E3D]"
                >
                  <Check size={16} /> Save changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Transactions