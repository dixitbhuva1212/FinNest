import { useState } from 'react'
import { LayoutDashboard, ArrowLeftRight, Tags, PiggyBank, BookOpen, X ,User as UserIcon } from 'lucide-react'
import logo from "../assets/logo.png";

const links = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'transactions', label: 'Transactions', icon: ArrowLeftRight },
  { key: 'categories', label: 'Categories', icon: Tags },
  { key: 'budgets', label: 'Budgets', icon: PiggyBank },
  {key:'profile',label:'Profile', icon:UserIcon},
]

const Sidebar = ({ active, onNavigate, open, onClose }) => {
  const [internalActive, setInternalActive] = useState('dashboard')
  const current = active ?? internalActive

  const handleClick = (key) => {
    onNavigate ? onNavigate(key) : setInternalActive(key)
    onClose?.()
  }

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-30 md:hidden" onClick={onClose} />
      )}

      <aside
       className={`fixed md:static top-0 left-0 h-screen w-64 bg-[#1F3A1E] text-[#F7F3EA] z-40 flex flex-col
        transition-transform duration-200 ${open ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
     

        <div className="flex items-center justify-between px-6 py-6 border-b border-white/10">
          <div className="flex items-center gap-2">
            <img src={logo} alt="FinNest Logo" className="h-22 w-auto" />
          </div>
          <button className="md:hidden text-white/70" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1">
          {links.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              onClick={() => handleClick(key)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-md font-medium text-sm transition-colors
                ${current === key
                  ? 'bg-[#F7F3EA] text-[#1F3A2E]'
                  : 'text-white/75 hover:bg-white/5 hover:text-white'}`}
            >
              <Icon size={18} />
              {label}
            </button>
          ))}
        </nav>

        <div className="px-6 py-5 border-t border-white/10 text-xs text-white/50 font-mono">
          FinNest 
        </div>
      </aside>
    </>
  )
}

export default Sidebar