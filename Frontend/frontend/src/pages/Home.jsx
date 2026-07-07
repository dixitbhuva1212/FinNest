const fmt = (n) =>
  n.toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })

// small card used 3 times below — kept in this same file so there's only one file to manage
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
      {sub && <p className="text-xs text-[#8FA998] mt-1">{sub}</p>}
    </div>
  )
}

const categories = [
  { name: 'Groceries', spent: 5240, budget: 8000, color: '#C9A227' },
  { name: 'Rent', spent: 15000, budget: 15000, color: '#1F3A2E' },
  { name: 'Transport', spent: 2150, budget: 3000, color: '#8FA998' },
  { name: 'Dining Out', spent: 4680, budget: 4000, color: '#A63D40' },
]

const recent = [
  { desc: 'Freelance web project payout', cat: 'Income', date: '02 Jul', amount: 18000, income: true },
  { desc: 'Monthly flat rent', cat: 'Rent', date: '01 Jul', amount: 15000, income: false },
  { desc: "Domino's dinner order", cat: 'Dining Out', date: '30 Jun', amount: 640, income: false },
  { desc: 'Electricity bill - June', cat: 'Utilities', date: '29 Jun', amount: 1450, income: false },
]

const Home = () => {
   const income = 30000
   const expense = 12000

  return (
    <div className="space-y-6">
      {/* top summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Total Balance" value={fmt(income - expense)} sub="as of today" tone="ink" />
        <StatCard label="Income" value={fmt(income)} sub="this period" tone="gold" />
        <StatCard label="Expenses" value={fmt(expense)} sub="this period" tone="rust" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* spending by category */}
        <div className="lg:col-span-3 bg-white border border-[#EAE3D3] rounded-lg p-5">
          <h3 className="text-lg font-semibold text-[#2B2B28] mb-4">Spending by Category</h3>
          <div className="space-y-4">
            {categories.map((c) => {
              const pct = Math.min(100, Math.round((c.spent / c.budget) * 100))
              const over = c.spent > c.budget
              return (
                <div key={c.name}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-[#2B2B28] font-medium">{c.name}</span>
                    <span className="text-[#8FA998]">{fmt(c.spent)} / {fmt(c.budget)}</span>
                  </div>
                  <div className="h-2 w-full bg-[#EAE3D3] rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${pct}%`, backgroundColor: over ? '#8d4043' : c.color }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* recent entries */}
        <div className="lg:col-span-2 bg-white border border-[#EAE3D3] rounded-lg p-5">
          <h3 className="text-lg font-semibold text-[#2B2B28] mb-4">Recent Entries</h3>
          <div>
            {recent.map((tx, i) => (
              <div key={i} className="flex items-center py-3 border-b border-[#EAE3D3] last:border-0">
                <div className="w-14 shrink-0 text-xs text-[#8FA998]">{tx.date}</div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#2B2B28] truncate">{tx.desc}</p>
                  <span className="text-[11px] uppercase text-[#8FA998]">{tx.cat}</span>
                </div>
                <div className="flex-1 border-b border-dotted border-[#C9C2AC] mx-2 -translate-y-1" />
                <div className={`shrink-0 text-sm font-semibold ${tx.income ? 'text-[#1F3A2E]' : 'text-[#A63D40]'}`}>
                  {tx.income ? '+' : '-'}{fmt(tx.amount)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Home