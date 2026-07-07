import { useEffect, useState } from 'react'
import axios from 'axios'
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  AreaChart, Area,
} from 'recharts'

const API_BASE = `${import.meta.env.VITE_BACKEND_URL}/api`

const authHeaders = () => ({
  headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
})

const CHART_COLORS = ['#1F3A2E', '#C9A227', '#8FA998', '#A63D40', '#2C4E3D', '#7A6C4F']

const Dashboard = () => {
  const [transactions, setTransactions] = useState([])
  const [categories, setCategories] = useState([]) // [{ id, name, budget }]
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const rupess = (n) =>
    Number(n).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

  useEffect(() => {
    const loadData = async () => {
      try {
        const [txRes, catRes] = await Promise.all([
          axios.get(`${API_BASE}/transaction`, authHeaders()),
          axios.get(`${API_BASE}/category`, authHeaders()),
        ])
        setTransactions(txRes.data)
        setCategories(catRes.data)
      } catch (err) {
        setError(err.response?.data?.error || 'Could not load dashboard data.')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const StatCard = ({ label, value, sub, tone }) => {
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
        {sub && <p className="text-l text-[#8FA998] mt-1">{sub}</p>}
      </div>
    )
  }

  if (loading) {
    return <p className="text-sm text-[#8FA998] py-8 text-center">Loading dashboard...</p>
  }

  // --- derive everything from raw transactions, same shape Transactions.jsx uses ---
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  const expense = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0)

  // spend-by-category, driven off real categories + real transaction totals
  const categorySpend = categories
    .map((c) => {
      const spent = transactions
        .filter((t) => t.category === c.name && t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0)
      return { name: c.name, spent, budget: c.budget || 1 }
    })
    .filter((c) => c.spent > 0) // no point showing empty slices in a pie chart

  // last 6 months of income vs expense, oldest -> newest
  const monthlyTrend = (() => {
    const now = new Date()
    const buckets = []
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
      buckets.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: d.toLocaleDateString('en-IN', { month: 'short' }),
        income: 0,
        expense: 0,
      })
    }
    const byKey = Object.fromEntries(buckets.map((b) => [b.key, b]))
    transactions.forEach((t) => {
      const d = new Date(t.occurred_on)
      const key = `${d.getFullYear()}-${d.getMonth()}`
      const bucket = byKey[key]
      if (!bucket) return // outside the last 6 months
      if (t.type === 'income') bucket.income += Number(t.amount)
      else bucket.expense += Number(t.amount)
    })
    return buckets
  })()

  // running balance over time — every transaction's cumulative effect, oldest -> newest
  const balanceTrend = (() => {
    const sorted = [...transactions].sort((a, b) => new Date(a.occurred_on) - new Date(b.occurred_on))
    let running = 0
    return sorted.map((t) => {
      running += t.type === 'income' ? Number(t.amount) : -Number(t.amount)
      return {
        date: new Date(t.occurred_on).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
        balance: running,
      }
    })
  })()

  // most recent 4 entries, newest first
  const recent = [...transactions]
    .sort((a, b) => new Date(b.occurred_on) - new Date(a.occurred_on))
    .slice(0, 4)

  return (
    <div className="space-y-6">
      {error && (
        <div className="bg-[#A63D40]/10 border border-[#A63D40]/20 text-[#A63D40] text-sm rounded-lg px-4 py-3">
          {error}
        </div>
      )}

      {/* top summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Balance" value={rupess(income - expense)} sub="as of today" tone="ink" />
        <StatCard label="Income" value={rupess(income)} sub="this period" tone="gold" />
        <StatCard label="Expenses" value={rupess(expense)} sub="this period" tone="rust" />
      </div>

      {/* balance over time */}
      <div className="bg-white border border-[#EAE3D3] rounded-lg p-5">
        <h3 className="text-lg font-semibold text-[#2B2B28] mb-4">Balance Over Time</h3>
        {balanceTrend.length === 0 ? (
          <p className="text-sm text-[#8FA998]">No transactions yet.</p>
        ) : (
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={balanceTrend}>
              <defs>
                <linearGradient id="balanceFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1F3A2E" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#1F3A2E" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE3D3" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#8FA998', fontSize: 12 }} axisLine={{ stroke: '#EAE3D3' }} tickLine={false} />
              <YAxis
                tick={{ fill: '#8FA998', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v) => `₹${Math.abs(v) >= 1000 ? `${v / 1000}k` : v}`}
              />
              <Tooltip
                formatter={(value) => rupess(value)}
                contentStyle={{ borderRadius: 8, border: '1px solid #EAE3D3', fontSize: 13 }}
              />
              <Area
                type="monotone"
                dataKey="balance"
                stroke="#1F3A2E"
                strokeWidth={2}
                fill="url(#balanceFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* income vs expense trend */}
        <div className="lg:col-span-3 bg-white border border-[#EAE3D3] rounded-lg p-5">
          <h3 className="text-lg font-semibold text-[#2B2B28] mb-4">Income vs Expenses (6 months)</h3>
          {transactions.length === 0 ? (
            <p className="text-sm text-[#8FA998]">No transactions yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={monthlyTrend} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#EAE3D3" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#8FA998', fontSize: 12 }} axisLine={{ stroke: '#EAE3D3' }} tickLine={false} />
                <YAxis
                  tick={{ fill: '#8FA998', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v >= 1000 ? `${v / 1000}k` : v}`}
                />
                <Tooltip
                  formatter={(value) => rupess(value)}
                  contentStyle={{ borderRadius: 8, border: '1px solid #EAE3D3', fontSize: 13 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="income" name="Income" fill="#C9A227" radius={[4, 4, 0, 0]} />
                <Bar dataKey="expense" name="Expense" fill="#A63D40" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* spending by category donut */}
        <div className="lg:col-span-2 bg-white border border-[#EAE3D3] rounded-lg p-5">
          <h3 className="text-lg font-semibold text-[#2B2B28] mb-4">Spending by Category</h3>
          {categorySpend.length === 0 ? (
            <p className="text-sm text-[#8FA998]">No category spending yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie
                  data={categorySpend}
                  dataKey="spent"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {categorySpend.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => rupess(value)} contentStyle={{ borderRadius: 8, border: '1px solid #EAE3D3', fontSize: 13 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* category budget bars + recent entries */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-3 bg-white border border-[#EAE3D3] rounded-lg p-5">
          <h3 className="text-lg font-semibold text-[#2B2B28] mb-4">Budget Usage</h3>
          {categories.length === 0 ? (
            <p className="text-sm text-[#8FA998]">No categories yet.</p>
          ) : (
            <div className="space-y-4">
              {categories.map((c, i) => {
                const spent = transactions
                  .filter((t) => t.category === c.name && t.type === 'expense')
                  .reduce((sum, t) => sum + Number(t.amount), 0)
                const budget = c.budget || 1
                const pct = Math.min(100, Math.round((spent / budget) * 100))
                const over = spent > budget
                const color = CHART_COLORS[i % CHART_COLORS.length]
                return (
                  <div key={c.id ?? c.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="font-medium text-[#2B2B28]">{c.name}</span>
                      <span className="text-[#8FA998]">{rupess(spent)} / {rupess(c.budget)}</span>
                    </div>
                    <div className="h-2 w-full bg-[#EAE3D3] rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{ width: `${pct}%`, backgroundColor: over ? '#A63D40' : color }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-white border border-[#EAE3D3] rounded-lg p-5">
          <h3 className="text-lg font-semibold text-[#2B2B28] mb-4">Recent Entries</h3>
          {recent.length === 0 ? (
            <p className="text-sm text-[#8FA998]">No transactions yet.</p>
          ) : (
            <div className="space-y-4">
              {recent.map((r) => (
                <div key={r.id} className="flex justify-between items-center">
                  <div>
                    <p className="text-sm text-[#2B2B28] font-medium">{r.description}</p>
                    <p className="text-xs text-[#8FA998]">
                      {r.category || 'Uncategorized'} • {new Date(r.occurred_on).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                    </p>
                  </div>
                  <p className={`text-sm font-semibold ${r.type === 'income' ? 'text-[#C9A227]' : 'text-[#A63D40]'}`}>
                    {r.type === 'income' ? '+' : '-'}{rupess(r.amount)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard