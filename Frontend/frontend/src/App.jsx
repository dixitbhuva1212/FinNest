import { useState, useEffect } from 'react'
import axios from 'axios'
import Sidebar from './components/Sidebar'
import Navbar from './components/Navbar'
import Dashboard from './pages/Dashboard'
import Transactions from './pages/Transactions'
import Categories from './pages/Categories'
import Budgets from './pages/Budgets'
import Login from './pages/Login'
import Profile from './pages/Profile'

const titles = {
  dashboard: 'Dashboard',
  transactions: 'Transactions',
  categories: 'Categories',
  budgets: 'Budgets',
  login: 'Log In',
  profile: 'Profile',
}

function App() {
  const [isAuthed, setIsAuthed] = useState(false)
  const [checkingAuth, setCheckingAuth] = useState(true)
  const [active, setActive] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authMode, setAuthMode] = useState('login')
  const [user, setUser] = useState(null) // { id, name, email } or null

  // runs once when the app first loads — restores login state + user info after a refresh
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      setActive('login')
      setCheckingAuth(false)
      return
    }

    axios
      .get(`${import.meta.env.VITE_BACKEND_URL}/api/user/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      .then((res) => {
        setUser(res.data.user)
        setIsAuthed(true)
      })
      .catch(() => {
        localStorage.removeItem('token') // token was invalid/expired
        setActive('login')
      })
      .finally(() => setCheckingAuth(false))
  }, [])

  // navbar/sidebar both call this to change what shows in <main>
  const handleNavigate = (page, mode) => {
    if (page === 'login') setAuthMode(mode || 'login')
    setActive(page)
  }

  const handleLoginSuccess = (loggedInUser) => {
    setUser(loggedInUser)
    setIsAuthed(true)
    setActive('dashboard')
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setUser(null)
    setIsAuthed(false)
    setActive('login')
  }

  const pages = {
    dashboard: Dashboard,
    transactions: Transactions,
    categories: Categories,
    budgets: Budgets,
    profile: Profile,
    login: () => <Login onSuccess={handleLoginSuccess} initialMode={authMode} />,
  }

  const Page = pages[active] || Dashboard

  if (checkingAuth) {
    return <div className="min-h-screen bg-[#F7F3EA]" />
  }

  return (
    <div className="flex min-h-screen bg-[#F7F3EA]">
      <Sidebar
        active={active}
        onNavigate={handleNavigate}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="flex-1 min-w-0">
        <Navbar
          title={titles[active]}
          onMenuClick={() => setSidebarOpen(true)}
          isAuthed={isAuthed}
          onNavigate={handleNavigate}
          onLogout={handleLogout}
          user={user}
        />
        <main className="p-4 md:p-8">
          <Page user={user} setUser={setUser} />
        </main>
      </div>
    </div>
  )
}

export default App